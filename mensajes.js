(function(){
  const $=id=>document.getElementById(id), status=$('messageStatus');let me=null,current=null,channel=null,activeUsername=null;
  function say(t,error){status.textContent=t;status.classList.toggle('is-error',!!error)}
  function esc(s){const d=document.createElement('div');d.textContent=s;return d.innerHTML}
  async function init(){
    if(!SiteDB.ready){say('Falta conectar Supabase desde supabase-config.js.',true);return}
    const state=await SiteDB.approved();if(state.error){say(state.error.message,true);return}me=state.user;
    await loadConversations();
  }
  async function loadConversations(){
    const {data:links,error}=await SiteDB.client.from('conversation_members').select('conversation_id').eq('user_id',me.id);
    if(error){say(error.message,true);return}const ids=(links||[]).map(x=>x.conversation_id);$('conversationList').replaceChildren();
    for(const id of ids){const {data:msgs}=await SiteDB.client.from('messages').select('body,created_at,sender_id').eq('conversation_id',id).order('created_at',{ascending:false}).limit(1);const {data:members}=await SiteDB.client.from('conversation_members').select('user_id').eq('conversation_id',id);const partner=(members||[]).find(m=>m.user_id!==me.id);let name='Conversación';if(partner){const {data:p}=await SiteDB.client.from('profiles').select('username').eq('id',partner.user_id).maybeSingle();name=p?'@'+p.username:'Usuario';}
      const b=document.createElement('button');b.className='conversation-item';b.textContent=name+(msgs?.[0]?' · '+msgs[0].body.slice(0,25):'');b.addEventListener('click',()=>openChat(id,name,name.replace(/^@/,'')));$('conversationList').appendChild(b);}
  }
  async function openChat(id,name,username){current=id;activeUsername=username||name.replace(/^@/,'');$('chatTitle').textContent=name;$('blockUser').hidden=false;$('messageText').disabled=false;$('messageForm').querySelector('button').disabled=false;$('chatLog').replaceChildren();if(channel)await SiteDB.client.removeChannel(channel);
    const {data,error}=await SiteDB.client.from('messages').select('id,sender_id,body,created_at').eq('conversation_id',id).order('created_at',{ascending:true}).limit(100);if(error){say(error.message,true);return}(data||[]).forEach(renderMessage);
    channel=SiteDB.client.channel('dm-'+id).on('postgres_changes',{event:'INSERT',schema:'public',table:'messages',filter:'conversation_id=eq.'+id},payload=>renderMessage(payload.new)).subscribe();say('Conversación abierta.');}
  function renderMessage(m){if(document.querySelector('[data-message="'+m.id+'"]'))return;const row=document.createElement('div');row.className='chat-message'+(m.sender_id===me.id?' mine':'');row.dataset.message=m.id;const body=document.createElement('p');body.textContent=m.body;const meta=document.createElement('small');meta.textContent=new Date(m.created_at).toLocaleString();const report=document.createElement('button');report.type='button';report.className='report-link';report.textContent='Reportar';report.hidden=m.sender_id===me.id;report.addEventListener('click',async()=>{const reason=prompt('¿Qué problema tiene este mensaje?');if(!reason)return;const {error}=await SiteDB.client.from('message_reports').insert({message_id:m.id,reporter_id:me.id,reason:reason.slice(0,500)});say(error?error.message:'Reporte enviado al administrador.',!!error)});row.append(body,meta,report);$('chatLog').appendChild(row);$('chatLog').scrollTop=$('chatLog').scrollHeight;}
  $('startChat').addEventListener('click',async()=>{const username=$('findUser').value.trim();if(!username)return;const {data,error}=await SiteDB.client.rpc('start_conversation',{target_username:username});if(error){say(error.message,true);return}await loadConversations();await openChat(data,'@'+username)});
  $('blockUser').addEventListener('click',async()=>{if(!activeUsername||!confirm('Al bloquear a esta persona, no podrán enviarse mensajes entre ustedes. ¿Continuar?'))return;const {error}=await SiteDB.client.rpc('block_user',{target_username:activeUsername});if(error){say(error.message,true);return}if(channel)await SiteDB.client.removeChannel(channel);current=null;$('chatTitle').textContent='Persona bloqueada';$('chatLog').replaceChildren();$('blockUser').hidden=true;$('messageForm').querySelector('button').disabled=true;$('messageText').disabled=true;say('Bloqueo activado.');await loadConversations()});
  $('messageForm').addEventListener('submit',async e=>{e.preventDefault();if(!current){say('Abre una conversación primero.',true);return}const body=$('messageText').value.trim();if(!body)return;const {error}=await SiteDB.client.from('messages').insert({conversation_id:current,sender_id:me.id,body});if(error){say(error.message,true);return}$('messageText').value='';});
  init();
})();
