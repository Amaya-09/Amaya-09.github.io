(function(){
  const $=id=>document.getElementById(id), form=$('authForm'), status=$('accountStatus'), usernameField=$('usernameField'), submit=$('authSubmit');
  const next=new URLSearchParams(location.search).get('next');
  function continueToSite(){if(!next)return;try{const destination=new URL(next,location.origin);if(destination.origin===location.origin)location.replace(destination.href)}catch(e){}}
  let registering=false;
  function say(message,error){status.textContent=message;status.classList.toggle('is-error',!!error)}
  function setMode(register){registering=register;usernameField.hidden=!register;submit.textContent=register?'Crear cuenta':'Entrar';$('showLogin').classList.toggle('active',!register);$('showRegister').classList.toggle('active',register);$('password').autocomplete=register?'new-password':'current-password'}
  $('showLogin').addEventListener('click',()=>setMode(false));$('showRegister').addEventListener('click',()=>setMode(true));
  $('logoutBtn').addEventListener('click',async()=>{await SiteDB.client.auth.signOut();location.reload()});
  form.addEventListener('submit',async e=>{
    e.preventDefault();if(!SiteDB.ready){say('Falta conectar Supabase. Configura la URL y la publishable key en supabase-config.js.',true);return}
    submit.disabled=true;
    try{
      const email=$('email').value.trim(),password=$('password').value;
      if(registering){
        const username=$('username').value.trim();
        if(!/^[a-zA-Z0-9_]{3,20}$/.test(username))throw new Error('El alias debe tener de 3 a 20 letras, números o guion bajo.');
        const {data,error}=await SiteDB.client.auth.signUp({email,password,options:{data:{username}}});if(error)throw error;
        say(data.session?'Cuenta creada. Quedó pendiente de aprobación.':'Te enviamos un correo para confirmar la cuenta. Después quedará pendiente de aprobación.');
      }else{
        const {error}=await SiteDB.client.auth.signInWithPassword({email,password});if(error)throw error;
        const state=await SiteDB.profile();
        if(state.profile?.suspended)throw new Error('La cuenta está suspendida.');
        if(state.profile?.approved){say('Sesión iniciada. ¡Bienvenido, @'+state.profile.username+'!');$('logoutBtn').hidden=false;continueToSite();}
        else say('Sesión iniciada. Tu cuenta espera aprobación del administrador.');
      }
    }catch(err){say(err.message||'No se pudo completar la solicitud.',true)}finally{submit.disabled=false}
  });
  (async()=>{if(!SiteDB.ready){say('Para activar registro e inicio de sesión, primero hay que conectar el proyecto de Supabase.',true);return}
    const s=await SiteDB.profile();if(s.user){$('logoutBtn').hidden=false;if(s.profile?.approved){say('Sesión iniciada como @'+s.profile.username+'.');continueToSite();}else say(s.profile?.suspended?'Cuenta suspendida.':'Tu cuenta espera aprobación del administrador.');}else say('Puedes iniciar sesión o crear una cuenta.');})();
})();
