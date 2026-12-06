/* Obliga a iniciar sesión con una cuenta aprobada antes de entrar al sitio. */
(async function(){
  if(location.pathname.endsWith('/cuenta.html')||location.pathname.endsWith('cuenta.html'))return;
  if(!window.SiteDB?.ready){location.replace('cuenta.html?next='+encodeURIComponent(location.pathname+location.search+location.hash));return;}
  const state=await SiteDB.approved();
  if(state.error)location.replace('cuenta.html?next='+encodeURIComponent(location.pathname+location.search+location.hash));
})();
