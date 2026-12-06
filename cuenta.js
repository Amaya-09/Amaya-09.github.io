(function(){
  const $ = id => document.getElementById(id);
  const form = $('authForm'), status = $('accountStatus'), submit = $('authSubmit');
  const authControls = $('authControls'), sessionPanel = $('sessionPanel');
  const next = new URLSearchParams(location.search).get('next');
  let registering = false;

  function say(message, error=false){ status.textContent=message; status.classList.toggle('is-error',error); }
  function continueToSite(){
    if(!next) return;
    try{ const destination=new URL(next,location.origin); if(destination.origin===location.origin) location.replace(destination.href); }catch(e){}
  }
  function setMode(register){
    registering=register;
    $('emailField').hidden=!register;
    $('email').disabled=!register;
    $('email').required=register;
    submit.textContent=register?'Crear cuenta':'Iniciar sesión';
    $('showLogin').classList.toggle('active',!register);
    $('showRegister').classList.toggle('active',register);
    $('showLogin').setAttribute('aria-selected',String(!register));
    $('showRegister').setAttribute('aria-selected',String(register));
    $('password').autocomplete=register?'new-password':'current-password';
    say(register?'Usa un nick único, tu correo y una contraseña.':'Entra con tu nick y contraseña.');
  }
  function showSession(profile){
    authControls.hidden=true;
    sessionPanel.hidden=false;
    $('logoutBtn').hidden=false;
    const name=profile?.username || 'tu cuenta';
    $('sessionGreeting').textContent='Hola, @'+name;
    const admin=profile?.role==='admin' && profile.approved && !profile.suspended;
    $('adminDashboardLink').hidden=!admin;
    if(profile?.suspended){$('sessionRole').textContent='Cuenta suspendida. Contacta al administrador.';say('Esta cuenta está suspendida.',true);}
    else if(admin){$('sessionRole').textContent='Administrador';say('Sesión iniciada. Ya puedes administrar el sitio.');}
    else if(profile?.approved){$('sessionRole').textContent='Cuenta aprobada';say('Sesión iniciada correctamente.');}
    else{$('sessionRole').textContent='Cuenta pendiente de aprobación';say('Tu cuenta está creada. El administrador debe aprobarla antes de entrar.');}
  }

  $('showLogin').addEventListener('click',()=>setMode(false));
  $('showRegister').addEventListener('click',()=>setMode(true));
  $('logoutBtn').addEventListener('click',async()=>{await SiteDB.client.auth.signOut();location.reload();});
  form.addEventListener('submit',async event=>{
    event.preventDefault();
    if(!SiteDB.ready){say('Falta conectar Supabase. Revisa la configuración del proyecto.',true);return;}
    submit.disabled=true;
    try{
      const username=$('username').value.trim(), password=$('password').value;
      if(!/^[a-zA-Z0-9_]{3,20}$/.test(username)) throw new Error('El nick debe tener de 3 a 20 letras, números o guion bajo.');
      if(registering){
        const {data:available,error:checkError}=await SiteDB.client.rpc('is_username_available',{p_username:username});
        if(checkError) throw new Error('No se pudo comprobar si el nick está libre. Revisa la configuración de Supabase.');
        if(!available) throw new Error('Ese nick ya está en uso. Prueba con otro.');
        const email=$('email').value.trim();
        const {data,error}=await SiteDB.client.auth.signUp({email,password,options:{data:{username}}});
        if(error) throw error;
        if(data.session){const state=await SiteDB.profile();showSession(state.profile);}
        else say('Cuenta creada. Revisa si Supabase pide confirmar el correo antes de iniciar sesión.');
      }else{
        const {data,error}=await SiteDB.client.functions.invoke('login-by-username',{body:{username,password}});
        if(error) throw new Error('No se pudo conectar al inicio por nick. Revisa la función login-by-username en Supabase.');
        if(!data?.ok||!data.session) throw new Error(data?.message||'El nick o la contraseña no son correctos.');
        const {error:sessionError}=await SiteDB.client.auth.setSession({access_token:data.session.access_token,refresh_token:data.session.refresh_token});
        if(sessionError) throw sessionError;
        const state=await SiteDB.profile();
        showSession(state.profile);
        if(state.profile?.approved&&!state.profile?.suspended) continueToSite();
      }
    }catch(error){
      const message=error.message||'No se pudo completar la solicitud.';
      if(/duplicate key|unique constraint|profiles_username_casefold_idx|profiles_username_key/i.test(message)) say('Ese nick ya está en uso. Prueba con otro.',true);
      else say(message,true);
    }finally{submit.disabled=false;}
  });

  setMode(false);
  (async()=>{
    if(!SiteDB.ready){authControls.hidden=false;say('Para activar las cuentas, primero conecta el proyecto de Supabase.',true);return;}
    try{
      const state=await SiteDB.profile();
      if(state.user){showSession(state.profile);if(state.profile?.approved&&!state.profile?.suspended)continueToSite();}
      else{authControls.hidden=false;say('Entra con tu nick y contraseña.');}
    }catch(error){authControls.hidden=false;say('No se pudo comprobar tu sesión. Recarga la página e inténtalo de nuevo.',true);}
  })();
})();
