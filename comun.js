/* =========================================================
   COMUN — código que usan TODAS las páginas (inicio, juegos y
   cuestionario): estrellas de fondo, menú de navegación, modo
   claro/oscuro y la carga de fotos.
   ========================================================= */

/* ---------- Estrellas de fondo ---------- */
const starsContainer = document.getElementById('stars');
const STAR_COUNT = window.innerWidth < 700 ? 36 : 140; // menos estrellas en celular para que vaya más fluido
for(let i=0;i<STAR_COUNT;i++){
  const s = document.createElement('div');
  s.className = 'star';
  s.style.left = Math.random()*100+'%';
  s.style.top = Math.random()*100+'%';
  s.style.animationDelay = (Math.random()*4)+'s';
  s.style.animationDuration = (3+Math.random()*3)+'s';
  starsContainer.appendChild(s);
}
for(let i=0;i<4;i++){
  const sh = document.createElement('div');
  sh.className = 'shoot';
  sh.style.left = (20+Math.random()*60)+'%';
  sh.style.top = (5+Math.random()*30)+'%';
  sh.style.animationDelay = (i*4.5)+'s';
  starsContainer.appendChild(sh);
}


/* Busca la foto aunque la extensión no coincida: si en PHOTOS dice
   foto8.jpg pero subiste foto8.jpeg (o .png / .webp), igual la encuentra. */
function photoCandidates(file){
  const base = file.replace(/\.[^.]+$/, '');
  const list = [file, base+'.jpg', base+'.jpeg', base+'.png', base+'.webp'];
  return list.filter((v,i)=> list.indexOf(v) === i);
}
function loadPhoto(item, onOk){
  const cands = photoCandidates(item.file);
  let i = 0;
  (function tryNext(){
    if(i >= cands.length) return;          // ninguna existe: se queda el placeholder
    const idx = i;
    const img = new Image();
    img.decoding = 'async';
    img.alt = 'Samuel y Hannah — ' + item.month;
    img.onload  = () => { item.src = 'fotos/' + cands[idx]; onOk(img); document.dispatchEvent(new Event('photo:loaded')); };
    img.onerror = () => { i++; tryNext(); };
    img.src = 'fotos/' + cands[idx];
  })();
}


/* =========================================================
   NAVEGACIÓN — menú de hamburguesa en celular, sombra al bajar
   y resaltado de la sección que se está viendo.
   ========================================================= */
const navEl = document.getElementById('nav');
const navBurger = document.getElementById('navBurger');
const navLinksEl = document.getElementById('navLinks');
const navAnchors = Array.from(navLinksEl.querySelectorAll('a'));

function closeNav(){
  navEl.classList.remove('open');
  navBurger.setAttribute('aria-expanded','false');
}
navBurger.addEventListener('click', ()=>{
  const open = navEl.classList.toggle('open');
  navBurger.setAttribute('aria-expanded', open ? 'true' : 'false');
});
navLinksEl.addEventListener('click', e=>{ if(e.target.closest('a')) closeNav(); });
document.addEventListener('click', e=>{ if(!navEl.contains(e.target)) closeNav(); });
window.addEventListener('scroll', ()=>{
  navEl.classList.toggle('scrolled', window.scrollY > 10);
}, {passive:true});

if('IntersectionObserver' in window){
  const navObserver = new IntersectionObserver(entries=>{
    entries.forEach(en=>{
      if(en.isIntersecting){
        navAnchors.forEach(a=> a.classList.toggle('active', a.dataset.sec === en.target.id));
      }
    });
  }, { rootMargin:'-45% 0px -50% 0px' });
  navAnchors.forEach(a=>{
    const sec = document.getElementById(a.dataset.sec);
    if(sec) navObserver.observe(sec);
  });
}


/* =========================================================
   MODO CLARO / OSCURO — el botón del nav (sol / luna) cambia el
   tema de la página y se recuerda en este navegador. Por defecto
   la página arranca en oscuro. (El atributo data-theme del <html>
   lo pone un mini script en el <head> para que no parpadee.)
   ========================================================= */
const themeToggles = document.querySelectorAll('.theme-toggle');
const themeMeta = document.querySelector('meta[name="theme-color"]');
function currentTheme(){
  return document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
}
function saveTheme(t){
  try{ localStorage.setItem('tema', t); }catch(e){}
  /* copia en cookie por si el navegador (p. ej. el de WhatsApp/Instagram) no guarda localStorage */
  try{ document.cookie = 'tema=' + t + ';max-age=31536000;path=/;SameSite=Lax'; }catch(e){}
}
function applyTheme(t, save){
  document.documentElement.setAttribute('data-theme', t);
  if(save) saveTheme(t);
  if(themeMeta) themeMeta.setAttribute('content', t === 'light' ? '#fff5f3' : '#0a0410');
  themeToggles.forEach(b => b.setAttribute('aria-label', t === 'light' ? 'Cambiar a modo oscuro' : 'Cambiar a modo claro'));
}
themeToggles.forEach(b => b.addEventListener('click', ()=> applyTheme(currentTheme() === 'light' ? 'dark' : 'light', true)));
applyTheme(currentTheme(), false);

/* El botón global permite salir desde cualquier sección. La sesión se guarda
   solo en esta pestaña y desaparece al cerrarla. */
const globalLogoutBtn = document.getElementById('globalLogoutBtn');
if(globalLogoutBtn){
  globalLogoutBtn.addEventListener('click',async()=>{
    globalLogoutBtn.disabled=true;
    try{
      const {error}=await SiteDB.client.auth.signOut();
      if(error) throw error;
      location.replace('cuenta.html');
    }
    catch(error){ globalLogoutBtn.disabled=false; console.error('No se pudo cerrar la sesión.',error); }
  });
  if(window.SiteDB?.ready){
    SiteDB.client.auth.onAuthStateChange((_event,session)=>{ globalLogoutBtn.hidden=!session; });
    SiteDB.profile().then(state=>{ globalLogoutBtn.hidden=!state.user; }).catch(()=>{ globalLogoutBtn.hidden=true; });
  }
}

/* =========================================================
   Al volver a la página principal desde Juegos o Cuestionario,
   se avisa a index.html para que NO vuelva a pedir la puerta de
   preguntas (solo se pide al entrar de nuevo a la página).
   ========================================================= */
document.addEventListener('click', e=>{
  const a = e.target.closest && e.target.closest('a[href]');
  if(a && /^index\.html(#.*)?$/.test(a.getAttribute('href'))){
    try{ sessionStorage.setItem('volver-inicio','1'); }catch(err){}
  }
});
