/* Cliente compartido. Requiere supabase-config.js y supabase-js v2. */
(function(){
  const cfg=window.SUPABASE_CONFIG||{};
  const ready=!!(cfg.url&&cfg.publishableKey&&window.supabase&&window.supabase.createClient);
  try{
    const projectRef=new URL(cfg.url).hostname.split('.')[0];
    localStorage.removeItem('sb-'+projectRef+'-auth-token');
  }catch(e){}
  const client=ready?window.supabase.createClient(cfg.url,cfg.publishableKey,{
    auth:{storage:window.sessionStorage,persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}
  }):null;
  async function profile(){
    if(!client)return {error:new Error('Falta configurar Supabase.')};
    const {data:{user},error:authError}=await client.auth.getUser();
    if(authError||!user)return {user:null,profile:null};
    const {data,error}=await client.from('profiles').select('id,username,role,approved,suspended').eq('id',user.id).maybeSingle();
    return {user,profile:data,error};
  }
  async function approved(){
    const state=await profile();
    if(state.error)return state;
    if(!state.user)return {...state,error:new Error('Inicia sesión para continuar.')};
    if(!state.profile||!state.profile.approved||state.profile.suspended)return {...state,error:new Error(state.profile?.suspended?'La cuenta está suspendida.':'Tu cuenta espera aprobación del administrador.')};
    return state;
  }
  window.SiteDB={ready,client,profile,approved};
})();
