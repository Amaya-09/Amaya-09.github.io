-- Ejecuta este archivo completo en Supabase > SQL Editor.
-- Las cuentas nuevas quedan pendientes hasta que un administrador las apruebe.

create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text not null unique check (username ~ '^[a-zA-Z0-9_]{3,20}$'),
  role text not null default 'user' check (role in ('user','admin')),
  approved boolean not null default false,
  suspended boolean not null default false,
  created_at timestamptz not null default now()
);
create unique index if not exists profiles_username_casefold_idx on public.profiles(lower(username));

create table if not exists public.game_scores (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.profiles(id) on delete cascade,
  game_key text not null check (game_key in ('memory','catch','ttt')),
  score integer not null check (score between 0 and 100000),
  created_at timestamptz not null default now()
);
create index if not exists game_scores_leaderboard_idx
  on public.game_scores(game_key, score, created_at);
create unique index if not exists game_scores_one_best_per_user_idx on public.game_scores(user_id,game_key);

create table if not exists public.conversations (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now()
);
create table if not exists public.conversation_members (
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  primary key (conversation_id,user_id)
);
create table if not exists public.messages (
  id bigint generated always as identity primary key,
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  sender_id uuid not null references public.profiles(id) on delete cascade,
  body text not null check (char_length(body) between 1 and 1000),
  created_at timestamptz not null default now()
);
create index if not exists messages_conversation_idx on public.messages(conversation_id,created_at);

create table if not exists public.message_reports (
  id bigint generated always as identity primary key,
  message_id bigint not null references public.messages(id) on delete cascade,
  reporter_id uuid not null references public.profiles(id) on delete cascade,
  reason text not null check (char_length(reason) between 3 and 500),
  created_at timestamptz not null default now(),
  unique(message_id,reporter_id)
);
create table if not exists public.user_blocks (
  blocker_id uuid not null references public.profiles(id) on delete cascade,
  blocked_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key(blocker_id,blocked_id), check(blocker_id<>blocked_id)
);

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = '' as $$
declare chosen text;
begin
  chosen := coalesce(new.raw_user_meta_data ->> 'username', 'usuario');
  insert into public.profiles(id,username)
  values(new.id, chosen);
  return new;
end;
$$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
for each row execute procedure public.handle_new_user();

create or replace function public.is_approved()
returns boolean language sql stable security definer set search_path = '' as $$
  select exists(select 1 from public.profiles p where p.id = auth.uid() and p.approved and not p.suspended)
$$;
create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = '' as $$
  select exists(select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin' and p.approved and not p.suspended)
$$;

create or replace function public.start_conversation(target_username text)
returns uuid language plpgsql security definer set search_path = '' as $$
declare target_id uuid; new_id uuid;
begin
  if not public.is_approved() then raise exception 'Cuenta pendiente o suspendida'; end if;
  select id into target_id from public.profiles
    where lower(username)=lower(trim(target_username)) and approved and not suspended
      and not exists(select 1 from public.user_blocks b where (b.blocker_id=auth.uid() and b.blocked_id=profiles.id) or (b.blocker_id=profiles.id and b.blocked_id=auth.uid()));
  if target_id is null or target_id=auth.uid() then raise exception 'Usuario no disponible'; end if;
  select c.id into new_id from public.conversations c
    where (select count(*) from public.conversation_members m where m.conversation_id=c.id)=2
      and exists(select 1 from public.conversation_members m where m.conversation_id=c.id and m.user_id=auth.uid())
      and exists(select 1 from public.conversation_members m where m.conversation_id=c.id and m.user_id=target_id)
  limit 1;
  if new_id is null then
    insert into public.conversations default values returning id into new_id;
    insert into public.conversation_members values(new_id,auth.uid()),(new_id,target_id);
  end if;
  return new_id;
end;
$$;
create or replace function public.block_user(target_username text)
returns void language plpgsql security definer set search_path = '' as $$
declare target_id uuid;
begin
  if not public.is_approved() then raise exception 'Se requiere una cuenta aprobada'; end if;
  select id into target_id from public.profiles where lower(username)=lower(trim(target_username)) and approved and not suspended;
  if target_id is null or target_id=auth.uid() then raise exception 'Usuario no disponible'; end if;
  insert into public.user_blocks(blocker_id,blocked_id) values(auth.uid(),target_id) on conflict do nothing;
end;
$$;
create or replace function public.conversation_is_open(target_conversation uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select public.is_approved()
    and exists(select 1 from public.conversation_members m where m.conversation_id=target_conversation and m.user_id=auth.uid())
    and not exists(select 1 from public.user_blocks b join public.conversation_members m on m.conversation_id=target_conversation and m.user_id=b.blocked_id where b.blocker_id=auth.uid())
    and not exists(select 1 from public.user_blocks b join public.conversation_members m on m.conversation_id=target_conversation and m.user_id=b.blocker_id where b.blocked_id=auth.uid());
$$;

create or replace function public.admin_review_user(target_id uuid, allow_access boolean, suspend_account boolean default false)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_admin() then raise exception 'No autorizado'; end if;
  update public.profiles set approved=allow_access, suspended=suspend_account
    where id=target_id and role <> 'admin';
end;
$$;
create or replace function public.admin_delete_message(target_message_id bigint)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_admin() then raise exception 'No autorizado'; end if;
  delete from public.messages where id=target_message_id and exists(
    select 1 from public.message_reports r where r.message_id=target_message_id);
end;
$$;
create or replace function public.record_game_score(game text, result integer)
returns void language plpgsql security definer set search_path = '' as $$
declare previous public.game_scores%rowtype;
begin
  if not public.is_approved() then raise exception 'Se requiere una cuenta aprobada'; end if;
  if game not in ('memory','catch','ttt') then raise exception 'Juego no válido'; end if;
  if (game='memory' and result not between 2 and 1000)
     or (game='catch' and result not between 0 and 100)
     or (game='ttt' and result<>1) then raise exception 'Resultado no válido'; end if;
  select * into previous from public.game_scores where user_id=auth.uid() and game_key=game for update;
  if found then
    if previous.created_at > now()-interval '2 seconds' then raise exception 'Espera un momento antes de guardar otra puntuación'; end if;
    update public.game_scores set score=case
      when game='memory' then least(previous.score,result)
      when game='ttt' then previous.score+1
      else greatest(previous.score,result) end, created_at=now()
      where id=previous.id;
  else
    insert into public.game_scores(user_id,game_key,score) values(auth.uid(),game,result);
  end if;
end;
$$;

alter table public.profiles enable row level security;
alter table public.game_scores enable row level security;
alter table public.conversations enable row level security;
alter table public.conversation_members enable row level security;
alter table public.messages enable row level security;
alter table public.message_reports enable row level security;
alter table public.user_blocks enable row level security;

revoke all on public.profiles, public.game_scores, public.conversations,
  public.conversation_members, public.messages, public.message_reports, public.user_blocks from anon;
grant select on public.profiles to authenticated;
grant select on public.game_scores to authenticated;
grant select on public.conversations, public.conversation_members, public.messages to authenticated;
grant insert on public.messages, public.message_reports to authenticated;
grant select on public.message_reports to authenticated;
grant usage,select on sequence public.messages_id_seq,
  public.message_reports_id_seq to authenticated;

drop policy if exists profiles_read on public.profiles;
create policy profiles_read on public.profiles for select to authenticated
  using (id=auth.uid() or public.is_admin() or (public.is_approved() and approved and not suspended));
drop policy if exists scores_read on public.game_scores;
create policy scores_read on public.game_scores for select to authenticated using(public.is_approved());
drop policy if exists conversations_read on public.conversations;
create policy conversations_read on public.conversations for select to authenticated
  using(public.conversation_is_open(id));
drop policy if exists members_read on public.conversation_members;
create policy members_read on public.conversation_members for select to authenticated
  using(public.conversation_is_open(conversation_id));
drop policy if exists messages_read on public.messages;
create policy messages_read on public.messages for select to authenticated
  using(public.conversation_is_open(conversation_id)
    or (public.is_admin() and exists(select 1 from public.message_reports r where r.message_id=messages.id)));
drop policy if exists messages_insert on public.messages;
create policy messages_insert on public.messages for insert to authenticated
  with check(sender_id=auth.uid() and public.conversation_is_open(conversation_id));
drop policy if exists reports_insert on public.message_reports;
create policy reports_insert on public.message_reports for insert to authenticated
  with check(reporter_id=auth.uid() and public.is_approved() and exists(
    select 1 from public.messages m join public.conversation_members cm using(conversation_id)
    where m.id=message_id and cm.user_id=auth.uid()));
drop policy if exists reports_read on public.message_reports;
create policy reports_read on public.message_reports for select to authenticated using(public.is_admin());

grant execute on function public.start_conversation(text) to authenticated;
grant execute on function public.block_user(text) to authenticated;
grant execute on function public.admin_review_user(uuid,boolean,boolean) to authenticated;
grant execute on function public.admin_delete_message(bigint) to authenticated;
grant execute on function public.record_game_score(text,integer) to authenticated;

do $$ begin
  if not exists(select 1 from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename='messages') then
    alter publication supabase_realtime add table public.messages;
  end if;
end $$;

-- Después de crear una cuenta con tu correo, ejecuta esta consulta y cambia el correo:
-- update public.profiles p set role='admin', approved=true
-- from auth.users u where p.id=u.id and lower(u.email)=lower('TU_CORREO');
