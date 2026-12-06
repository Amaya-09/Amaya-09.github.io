(function(){
  const $=id=>document.getElementById(id), form=$('authForm'), status=$('accountStatus'), usernameField=$('usernameField'), emailField=$('emailField'), submit=$('authSubmit');
  const next=new URLSearchParams(location.search).get('next');
  function continueToSite(){if(!next)return;try{const destination=new URL(next,location.origin);if(destination.origin===location.origin)location.replace(destination.href)}catch(e){}}
  let registering=false;
  function say(message,error){status.textContent=message;status.classList.toggle('is-error',!!error)}
  function setMode(register){
    registering=register;usernameField.hidden=false;emailField.hidden=!register;
    $('email').disabled=!register;$('email').required=register;
    submit.textContent=register?'Crear cuenta':'Entrar';
    $('showLogin').classList.toggle('active',!register);$('showRegister').classList.toggle('active',register);
    $('password').autocomplete=register?'new-password':'current-password';
    $('username').autocomplete=register?'username':'username';
    say(register?'Regístrate con un nick único, correo y contraseña.':'Inicia sesión con tu nick y contraseña.');
  }
  $('showLogin').addEventListener('click',()=>setMode(false));$('showRegister').addEventListener('click',()=>setMode(true));
  $('logoutBtn').addEventListener('click',async()=>{await SiteDB.client.auth.signOut();location.reload()});
  form.addEventListener('submit',async e=>{
    e.preventDefault();if(!SiteDB.ready){say('Falta conectar Supabase. Revisa supabase-config.js.',true);return}
    submit.disabled=true;
    try{
      const username=$('username').value.trim(),password=$('password').value;
      if(!/^[a-zA-Z0-9_]{3,20}$/.test(username))throw new Error('El nick debe tener de 3 a 20 letras, números o guion bajo.');
      if(registering){
        const {data:available,error:checkError}=await SiteDB.client.rpc('is_username_available',{p_username:username});
        if(checkError)throw new Error('Falta instalar la comprobación de nick único en Supabase.');
        if(!available)throw new Error('Ese nick ya está en uso. Prueba con otro.');
        const email=$('email').value.trim();
        const {data,error}=await SiteDB.client.auth.signUp({email,password,options:{data:{username}}});if(error)throw error;
        if(data.session){$('logoutBtn').hidden=false;say('Cuenta creada. Espera la aprobación del administrador.');}
        else say('Cuenta creada. Desactiva Confirm email en Supabase para que no pida código; luego el administrador deberá aprobarla.',true);
      }else{
        const {data,error}=await SiteDB.client.functions.invoke('login-by-username',{body:{username,password}});
        if(error)throw new Error('No se pudo conectar con el inicio por nick. Revisa que login-by-username esté publicada en Supabase.');
        if(!data?.ok||!data.session)throw new Error(data?.message||'El nick o la contraseña no son correctos.');
        const {error:sessionError}=await SiteDB.client.auth.setSession({access_token:data.session.access_token,refresh_token:data.session.refresh_token});
        if(sessionError)throw sessionError;
        const state=await SiteDB.profile();
        $('logoutBtn').hidden=false;
        if(state.profile?.suspended)throw new Error('La cuenta está suspendida.');
        if(state.profile?.approved){say('Sesión iniciada. ¡Bienvenido, @'+state.profile.username+'!');continueToSite();}
        else say('Sesión iniciada. Tu cuenta espera aprobación del administrador.');
      }
    }catch(err){
      const message=err.message||'No se pudo completar la solicitud.';
      if(/duplicate key|unique constraint|profiles_username_casefold_idx|profiles_username_key/i.test(message))say('Ese nick ya está en uso. Prueba con otro.',true);
      else say(message,true);
    }finally{submit.disabled=false}
  });
  setMode(false);
  (async()=>{if(!SiteDB.ready){say('Para activar registro e inicio de sesión, primero hay que conectar el proyecto de Supabase.',true);return}
    const s=await SiteDB.profile();if(s.user){$('logoutBtn').hidden=false;if(s.profile?.approved){say('Sesión iniciada como @'+s.profile.username+'.');continueToSite();}else say(s.profile?.suspended?'Cuenta suspendida.':'Tu cuenta espera aprobación del administrador.');}else say('Inicia sesión con tu nick y contraseña.');})();
})();
