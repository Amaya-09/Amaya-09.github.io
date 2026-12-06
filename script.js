/* =========================================================
   PUERTA DE PREGUNTAS — se debe pasar antes de ver el corazón.
   EDITA este arreglo con las preguntas y respuestas reales de
   ustedes. Cada pregunta puede tener varias respuestas válidas
   (por si la escribe distinto). No distingue mayúsculas ni tildes.
   ========================================================= */
const GATE_QUESTIONS = [
  { q: '¿Qué día empezamos a salir?', answers: ['4 de marzo', '4 marzo', '04/03', '4/3', 'marzo 4'] },
  { q: '¿Cómo te digo de cariño?', answers: ['Amor', 'Mi bb','Mi reina','Mi chocolatico','Mi chikibaby','Mi princesa','Mi vida',] },
  { q: '¿A donde fue nuestra primer salida juntoso? ', answers: ['A cine','Al cine', 'A ver Minecraft', 'Al Centro Comercial Aventura', 'Al cine a ver Minecraft', 'Al cine del Centro Comercial Aventura', 'A ver la película de Minecraft', 'A ver Minecraft al Centro Comercial Aventura', 'Al cine de Aventura', 'A ver Minecraft al cine', 'Al Centro Comercial Aventura a ver una película', 'A ver la película de Minecraft en Aventura', 'Al cine de Aventura a ver la película de Minecraft', 'Cine', 'Minecraft', 'Aventura', 'Al cine de aventura', 'A ver minecraft en el cine', 'Al cc aventura', 'A ver la peli de minecraft', 'Ver minecraft', 'A la peli de minecraft', 'Cine aventura', 'A ver la peli de minecraft al cine', 'Al cine a ver la peli', 'En el cine de aventura', 'A ver minecraft al cc aventura', 'A la pelicula de minecraft', 'Ir al cine', 'Ir a ver minecraft', 'A ver la peli', 'Al cine del cc aventura', 'Ver la peli de minecraft', 'En aventura', 'Al cine con minecraft', 'A la peli de minecraft en aventura', 'Ver minecraft en el cine', 'Al cc aventura a ver minecraft', 'A ver la peli en aventura', 'Cine a ver minecraft', 'A ver la peli al cine de aventura', 'Al cine a ver la peli de minecraft', 'En el centro comercial aventura', 'A ver la peli de minecraft al cc aventura', 'A ver minecraft al cine de aventura', 'Al cine en aventura', 'A ver la peli de minecraft en el cine', 'Ir al cine de aventura', 'Ir a ver la peli de minecraft', 'A ver la pelicula', 'Al centro comercial aventura a ver minecraft', 'Cine de aventura', 'Peli de minecraft', 'Pelicula de minecraft', 'A ver la pelicula al cine', 'Al cine a ver la pelicula', 'A ver minecraft en aventura', 'En el cine de centro comercial aventura', 'A ver la peli de minecraft en el centro comercial aventura', 'Cine en aventura', 'A ver la pelicula de minecraft al cine'] },

  /* ---- EDITA estas 6: pon aquí tu pregunta y, en "answers", todas
     las formas en que ella podría escribir la respuesta correcta ---- */
  { q: '(ENCUENTRA LAS PALABRAS CLAVE DE AQUI EN ADELANATE) ONE MONTH', answers: ['Nervios'] },
  { q: 'TWO MONTHS', answers: ['Seguridad'] },
  { q: 'THREE MONTHS', answers: ['Refugio'] },
  { q: 'FOUR MONTHS', answers: ['Apoyo'] },
  { q: 'FIVE MONTHS', answers: ['Esfuerzo'] },
  { q: 'SIX MONTHS', answers: ['Construir'] },
];

/* =========================================================
   ACCESO DE ADMINISTRADOR — edita el usuario y la contraseña.
   Con esto se puede entrar sin responder las preguntas y usar
   los accesos rápidos del panel de admin (ver más abajo).
   OJO: esto es solo una traba simple en el navegador, cualquiera
   que abra el archivo script.js puede llegar a verla — no la uses
   para nada que necesite seguridad real, es solo para vos.
   ========================================================= */
const ADMIN_USER = 'Amaya';
const ADMIN_PASS = 'Samuel';

/* Nombre de tu novia — si lo escribe en el campo "Eres tú, mi amor?"
   se saltan las preguntas y puede volver a ver la página las veces que
   quiera, pero NO obtiene el panel de administrador: solo se le muestra
   el corazoncito escondido del pie de página para repetir la animación
   de los 6 meses. EDITA este nombre si quieres cambiarlo. */
const GUEST_NAME = 'Hannah';

/* A partir de qué pregunta aparece el botón pequeño "Saltar pregunta".
   3 = aparece después de pasar la tercera pregunta (en la 4ª en adelante).
   Cámbialo a otro número si quieres que aparezca antes o después. */
const GATE_SKIP_FROM = 3;

function normalize(str){
  return str.toString().trim().toLowerCase()
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

let gateIndex = 0;
const gateEl = document.getElementById('gate');
const gateWelcomeEl = document.getElementById('gateWelcome');
const gateQuizEl = document.getElementById('gateQuiz');
const gateQEl = document.getElementById('gateQ');
const gateInput = document.getElementById('gateInput');
const gateMsg = document.getElementById('gateMsg');
const gateProgress = document.getElementById('gateProgress');
const gateSkipBtn = document.getElementById('gateSkipBtn');

/* En celular NO se enfoca el campo solo: si se enfocara, el teclado se abriría
   enseguida y taparía el botón de "Saltar pregunta". En PC sí se enfoca. */
const CAN_AUTOFOCUS = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

function startGateQuiz(){
  gateEl.classList.add('quiz');            // en celular sube la tarjeta para que el teclado no tape los botones
  gateWelcomeEl.style.display = 'none';
  gateQuizEl.style.display = 'flex';
  gateQuizEl.style.flexDirection = 'column';
  gateIndex = 0;
  showGateQuestion();
}
document.getElementById('gateWelcomeBtn').addEventListener('click', startGateQuiz);

function showGateQuestion(){
  gateQEl.textContent = GATE_QUESTIONS[gateIndex].q;
  gateProgress.textContent = `Pregunta ${gateIndex + 1} de ${GATE_QUESTIONS.length}`;
  gateInput.value = '';
  gateMsg.textContent = '';
  gateSkipBtn.classList.toggle('show', gateIndex >= GATE_SKIP_FROM); // botón "Saltar" desde la 4ª pregunta
  if(CAN_AUTOFOCUS) gateInput.focus();
}

/* Pasa a la siguiente pregunta (o abre la página si era la última) */
function nextGateQuestion(){
  gateIndex++;
  if(gateIndex >= GATE_QUESTIONS.length){
    passGate();
  }else{
    showGateQuestion();
  }
}

function checkGate(){
  const val = normalize(gateInput.value);
  const ok = GATE_QUESTIONS[gateIndex].answers.some(a => normalize(a) === val);
  if(ok){
    nextGateQuestion();
  }else{
    /* Si se equivoca, se queda en la MISMA pregunta (ya no vuelve al inicio) */
    gateInput.classList.add('shake');
    gateMsg.textContent = 'No es correcto... inténtalo de nuevo.';
    setTimeout(()=>{
      gateInput.classList.remove('shake');
      if(CAN_AUTOFOCUS){ gateInput.focus(); gateInput.select(); }
    }, 500);
  }
}

function passGate(){
  document.body.style.overflow = '';
  gateEl.classList.add('gate-hidden');
  setTimeout(()=>{ gateEl.style.display = 'none'; }, 700);
}

document.getElementById('gateBtn').addEventListener('click', checkGate);
gateSkipBtn.addEventListener('click', nextGateQuestion);
gateInput.addEventListener('input', ()=>{ gateMsg.textContent = ''; });
gateInput.addEventListener('keydown', e => { if(e.key === 'Enter') checkGate(); });

/* La página siempre arranca desde cero: ya no se recuerda si la puerta
   fue superada antes, así que cada vez que se entra, se recarga, o se
   sale y se vuelve a entrar, aparece la pantalla de bienvenida de nuevo. */
document.body.style.overflow = 'hidden';
gateEl.style.display = 'flex';
gateEl.classList.remove('gate-hidden');
gateIndex = 0;
gateWelcomeEl.style.display = 'flex';
gateQuizEl.style.display = 'none';
gateSkipBtn.classList.remove('show');
gateEl.classList.remove('quiz');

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

/* =========================================================
   CORAZÓN DE PUNTOS — versión ligera.
   En vez de mover atributos SVG (costoso), cada punto es un
   div posicionado con transform, que el navegador puede animar
   usando la GPU sin recalcular el layout en cada cuadro.
   ========================================================= */
const dotGroup = document.getElementById('dotGroup');
const heartWrap = document.querySelector('.heart-wrap');
const N_DOTS = 90;
const HEART_SPEED = 0.35; // radianes por segundo

function heartPoint(t){
  const x = 16*Math.pow(Math.sin(t),3);
  const y = -(13*Math.cos(t) - 5*Math.cos(2*t) - 2*Math.cos(3*t) - Math.cos(4*t));
  return {x,y};
}
let minX=Infinity,maxX=-Infinity,minY=Infinity,maxY=-Infinity;
for(let i=0;i<360;i++){
  const p = heartPoint(i/360*Math.PI*2);
  minX=Math.min(minX,p.x); maxX=Math.max(maxX,p.x);
  minY=Math.min(minY,p.y); maxY=Math.max(maxY,p.y);
}
const boxW = maxX-minX, boxH = maxY-minY;

/* Un solo canvas dibuja todos los puntos (en vez de 90 elementos HTML). */
const heartCanvas = document.createElement('canvas');
heartCanvas.setAttribute('aria-hidden','true');
dotGroup.appendChild(heartCanvas);
const hCtx = heartCanvas.getContext('2d');
let scaleH = 1, hSize = 300, hDpr = 1;
function computeScale(){
  hSize = heartWrap.clientWidth || 300;
  hDpr = Math.min(window.devicePixelRatio || 1, 2);
  heartCanvas.width = Math.round(hSize*hDpr);
  heartCanvas.height = Math.round(hSize*hDpr);
  scaleH = (hSize*0.8) / Math.max(boxW,boxH);
}
computeScale();
window.addEventListener('resize', computeScale);

/* Dibujo del punto (brillo + perlita) hecho una sola vez y reutilizado */
const dotSprite = document.createElement('canvas');
dotSprite.width = dotSprite.height = 64;
(function(){
  const c = dotSprite.getContext('2d');
  let g = c.createRadialGradient(32,32,6,32,32,32);
  g.addColorStop(0,'rgba(255,90,120,0.55)');
  g.addColorStop(1,'rgba(255,90,120,0)');
  c.fillStyle = g; c.beginPath(); c.arc(32,32,32,0,Math.PI*2); c.fill();
  g = c.createRadialGradient(27,27,1,32,32,12);
  g.addColorStop(0,'#ffffff'); g.addColorStop(0.45,'#ff3b5c'); g.addColorStop(1,'#8f0b2b');
  c.fillStyle = g; c.beginPath(); c.arc(32,32,12,0,Math.PI*2); c.fill();
})();

const dots = [];
for(let i=0;i<N_DOTS;i++){
  dots.push({ t0:(i/N_DOTS)*Math.PI*2, size:(3.2+Math.random()*2.6)*2.67, delay:i*0.012 });
}

let heartRaf = null, heartLast = null, heartTime = 0, heartInView = true;
function animateHeart(ts){
  if(heartLast === null) heartLast = ts;
  heartTime += (ts-heartLast)/1000;
  heartLast = ts;
  hCtx.setTransform(hDpr,0,0,hDpr,0,0);
  hCtx.clearRect(0,0,hSize,hSize);
  const cx = hSize/2, cy = hSize/2;
  for(let i=0;i<dots.length;i++){
    const d = dots[i];
    const a = Math.min(1, Math.max(0, (heartTime - d.delay)/0.6));   // aparecen de a poquito
    if(a <= 0) continue;
    const p = heartPoint(d.t0 + heartTime*HEART_SPEED);
    hCtx.globalAlpha = a;
    hCtx.drawImage(dotSprite, cx + p.x*scaleH - d.size/2, cy + p.y*scaleH - d.size/2, d.size, d.size);
  }
  hCtx.globalAlpha = 1;
  heartRaf = requestAnimationFrame(animateHeart);
}
/* El corazón solo se anima cuando se puede ver: no mientras la puerta de
   preguntas lo tapa, ni con la pestaña oculta, ni cuando ya bajaste de la portada. */
function updateHeartRun(){
  const shouldRun = heartInView && !document.hidden && gateEl.style.display === 'none';
  if(shouldRun && !heartRaf){ heartRaf = requestAnimationFrame(animateHeart); }
  else if(!shouldRun && heartRaf){ cancelAnimationFrame(heartRaf); heartRaf = null; heartLast = null; }
}
if('IntersectionObserver' in window){
  new IntersectionObserver(es=>{ heartInView = es[0].isIntersecting; updateHeartRun(); }).observe(document.getElementById('inicio'));
}
document.addEventListener('visibilitychange', updateHeartRun);

/* ---------- Contador en vivo ---------- */
const START = new Date(2026,2,4,21,0,0); // 4 marzo 2026, 9:00pm (mes 2 = marzo, indexado en 0)
function pad(n){ return String(n).padStart(2,'0'); }

/* Calcula meses de CALENDARIO reales (no un promedio de días), para que
   el día del "cumplemes" siempre marque 0 días, no 1 de más. */
function calendarBreakdown(start, now){
  let months = (now.getFullYear() - start.getFullYear()) * 12 + (now.getMonth() - start.getMonth());
  let anchor = new Date(start);
  anchor.setMonth(anchor.getMonth() + months);
  if(anchor > now){
    months--;
    anchor = new Date(start);
    anchor.setMonth(anchor.getMonth() + months);
  }
  if(months < 0) months = 0;
  const remainingMs = Math.max(0, now - anchor);
  const remDays = Math.floor(remainingMs / 86400000);
  const hours = Math.floor((remainingMs % 86400000) / 3600000);
  const mins = Math.floor((remainingMs % 3600000) / 60000);
  const secs = Math.floor((remainingMs % 60000) / 1000);
  return { months, remDays, hours, mins, secs };
}

function tick(){
  const now = new Date();
  const { months, remDays, hours, mins, secs } = calendarBreakdown(START, now);
  document.getElementById('c-months').textContent = pad(months);
  document.getElementById('c-days').textContent = pad(remDays);
  document.getElementById('c-hours').textContent = pad(hours);
  document.getElementById('c-mins').textContent = pad(mins);
  document.getElementById('c-secs').textContent = pad(secs);
  checkSixMonths(now);
  checkMilestones(now);
  updateHeartRun();
}

/* =========================================================
   ANIMACION "FELICES 6 MESES" — se dispara automáticamente
   apenas se cumplan 6 meses calendario exactos desde START.
   Solo se muestra una vez por navegador (usa localStorage).
   ========================================================= */
const SIX_MONTHS_DATE = new Date(START);
SIX_MONTHS_DATE.setMonth(SIX_MONTHS_DATE.getMonth() + 6);

const sixMonthsEl = document.getElementById('sixMonths');
let sixMonthsShown = false;
try{ sixMonthsShown = localStorage.getItem('seis-meses-mostrado') === '1'; }catch(e){}

/* ---------- Fuegos artificiales (canvas) ---------- */
const fwCanvas = document.getElementById('fireworksCanvas');
const fwCtx = fwCanvas.getContext('2d');
const FW_COLORS = ['#ff4d73','#ff8aa3','#f4c9a0','#fff2f4','#c9a8ff'];
let fwParticles = [];
let fwSpawnTimer = null;
let fwRafId = null;

function fwResize(){
  fwCanvas.width = window.innerWidth;
  fwCanvas.height = window.innerHeight;
}
window.addEventListener('resize', fwResize);

function fwLaunchBurst(){
  const x = fwCanvas.width * (0.18 + Math.random()*0.64);
  const y = fwCanvas.height * (0.16 + Math.random()*0.4);
  const color = FW_COLORS[Math.floor(Math.random()*FW_COLORS.length)];
  const count = 34 + Math.floor(Math.random()*14);
  for(let i=0;i<count;i++){
    const angle = (Math.PI*2) * (i/count) + Math.random()*0.3;
    const speed = 1.6 + Math.random()*2.6;
    fwParticles.push({
      x, y,
      vx: Math.cos(angle)*speed,
      vy: Math.sin(angle)*speed,
      alpha: 1,
      color,
      size: 1.6 + Math.random()*1.6
    });
  }
}

function fwLoop(){
  fwCtx.clearRect(0,0,fwCanvas.width,fwCanvas.height);
  for(let i=fwParticles.length-1;i>=0;i--){
    const p = fwParticles[i];
    p.x += p.vx;
    p.y += p.vy;
    p.vy += 0.045; // gravedad suave
    p.vx *= 0.985;
    p.alpha -= 0.014;
    if(p.alpha <= 0){ fwParticles.splice(i,1); continue; }
    fwCtx.globalAlpha = Math.max(p.alpha,0);
    fwCtx.fillStyle = p.color;
    fwCtx.shadowColor = p.color;
    fwCtx.shadowBlur = 8;
    fwCtx.beginPath();
    fwCtx.arc(p.x, p.y, p.size, 0, Math.PI*2);
    fwCtx.fill();
  }
  fwCtx.globalAlpha = 1;
  fwCtx.shadowBlur = 0;
  fwRafId = requestAnimationFrame(fwLoop);
}

function startFireworks(){
  fwResize();
  fwParticles = [];
  fwLaunchBurst();
  fwSpawnTimer = setInterval(fwLaunchBurst, 550);
  if(!fwRafId) fwLoop();
}
function stopFireworks(){
  clearInterval(fwSpawnTimer);
  fwSpawnTimer = null;
  cancelAnimationFrame(fwRafId);
  fwRafId = null;
  fwParticles = [];
  fwCtx.clearRect(0,0,fwCanvas.width,fwCanvas.height);
}

/* ---------- Corazoncitos que salen cuando la parejita se encuentra ---------- */
const coupleHeartsEl = document.getElementById('coupleHearts');
let coupleHeartsTimer = null;
function spawnCoupleHearts(){
  if(!coupleHeartsEl) return;
  coupleHeartsEl.innerHTML = '';
  coupleHeartsTimer = setTimeout(()=>{
    for(let i=0;i<10;i++){
      const h = document.createElement('span');
      h.className = 'mini-heart';
      h.textContent = '♥';
      h.style.setProperty('--dx', (Math.random()*70-35).toFixed(0)+'px');
      h.style.animationDelay = (Math.random()*0.5)+'s';
      h.style.fontSize = (0.75+Math.random()*0.8)+'rem';
      coupleHeartsEl.appendChild(h);
    }
  }, 2650); // justo despues del besito
}

const SIX_ANIMATION_DURATION = 7600; // ms que dura toda la secuencia en pantalla
let sixHideTimer = null;

function playSixMonthsAnimation(){
  clearTimeout(sixHideTimer);
  clearTimeout(coupleHeartsTimer);
  // "reflow" para que las animaciones CSS (caminata, texto) se reinicien
  // desde cero cada vez que se llama esta función, no solo la primera vez
  sixMonthsEl.classList.remove('show');
  void sixMonthsEl.offsetWidth;
  sixMonthsEl.classList.add('show');

  startFireworks();
  spawnCoupleHearts();

  sixHideTimer = setTimeout(()=>{
    sixMonthsEl.classList.remove('show');
    stopFireworks();
  }, SIX_ANIMATION_DURATION);
}

function checkSixMonths(now){
  if(sixMonthsShown) return;
  if(now >= SIX_MONTHS_DATE){
    sixMonthsShown = true;
    try{ localStorage.setItem('seis-meses-mostrado', '1'); }catch(e){}
    playSixMonthsAnimation();
  }
}
sixMonthsEl.addEventListener('click', ()=> sixMonthsEl.classList.remove('show'));

/* =========================================================
   HITOS — animaciones para 7, 8, 9, 10, 11 meses y 1 año.
   Los 6 meses ya tienen su propia animación arriba (la parejita)
   y no están en esta lista.

   EDITA el arreglo MILESTONES para cambiar el texto de cada hito
   ("line1" = palabra chica arriba, "line2" = palabra grande en
   cursiva) o el tipo de partículas ("theme"): 'hearts' (corazones
   cayendo), 'balloons' (globos subiendo), 'stars' (estrellitas
   titilando), 'petals' (pétalos cayendo), 'bubbles' (burbujas) o
   'fireworks-gold' (fuegos artificiales dorados, para el año).
   ========================================================= */
const MILESTONES = [
  { key:'seven',  months:7,  line1:'Siete meses',  line2:'gracias',     theme:'hearts'          },
  { key:'eight',  months:8,  line1:'Ocho meses',   line2:'creciendo',   theme:'balloons'        },
  { key:'nine',   months:9,  line1:'Nueve meses',  line2:'juntos',      theme:'stars'           },
  { key:'ten',    months:10, line1:'Diez meses',   line2:'por ti',      theme:'petals'          },
  { key:'eleven', months:11, line1:'Once meses',   line2:'casi un año', theme:'bubbles'         },
  { key:'year',   months:12, line1:'Un año',       line2:'te amo',      theme:'fireworks-gold'  },
];
MILESTONES.forEach(m=>{
  m.date = new Date(START);
  m.date.setMonth(m.date.getMonth() + m.months);
  try{ m.shown = localStorage.getItem('hito-'+m.key+'-mostrado') === '1'; }
  catch(e){ m.shown = false; }
});

/* ---------- Motor de partículas (una sola pantalla, varios efectos) ---------- */
const milestoneEl = document.getElementById('milestoneOverlay');
const mCanvas = document.getElementById('milestoneCanvas');
const mCtx = mCanvas.getContext('2d');
const mLine1 = document.getElementById('milestoneLine1');
const mLine2 = document.getElementById('milestoneLine2');
let mParticles = [];
let mRafId = null;
let mSpawnTimer = null;
let mHideTimer = null;
const GOLD_COLORS = ['#f4c9a0','#fff2d8','#ffdf91','#ff8aa3'];

function mResize(){ mCanvas.width = window.innerWidth; mCanvas.height = window.innerHeight; }
mResize();
window.addEventListener('resize', mResize);

function drawHeartShape(ctx, size){
  const s = size/16;
  ctx.beginPath();
  ctx.moveTo(0, 4*s);
  ctx.bezierCurveTo(0,-2*s, -8*s,-2*s, -8*s,4*s);
  ctx.bezierCurveTo(-8*s,9*s, 0,12*s, 0,16*s);
  ctx.bezierCurveTo(0,12*s, 8*s,9*s, 8*s,4*s);
  ctx.bezierCurveTo(8*s,-2*s, 0,-2*s, 0,4*s);
  ctx.fill();
}

function spawnHeartP(){
  mParticles.push({ type:'heart',
    x:Math.random()*mCanvas.width, y:-24,
    vy:1+Math.random()*1.6, vx:(Math.random()-0.5)*0.6,
    rot:Math.random()*Math.PI*2, vrot:(Math.random()-0.5)*0.04,
    size:10+Math.random()*14,
    color:FW_COLORS[Math.floor(Math.random()*FW_COLORS.length)], alpha:1 });
}
function spawnBalloonP(){
  mParticles.push({ type:'balloon',
    x:Math.random()*mCanvas.width, y:mCanvas.height+30,
    vy:-(0.8+Math.random()*1.2), sway:Math.random()*Math.PI*2,
    size:16+Math.random()*10,
    color:FW_COLORS[Math.floor(Math.random()*FW_COLORS.length)], alpha:1 });
}
function spawnStarP(){
  mParticles.push({ type:'star',
    x:Math.random()*mCanvas.width, y:Math.random()*mCanvas.height*0.85,
    tw:Math.random()*Math.PI*2, size:1+Math.random()*2.4, life:0 });
}
function spawnPetalP(){
  mParticles.push({ type:'petal',
    x:Math.random()*mCanvas.width, y:-24,
    vy:0.6+Math.random()*1, sway:Math.random()*Math.PI*2, swaySpeed:0.02+Math.random()*0.02,
    rot:Math.random()*Math.PI*2, vrot:(Math.random()-0.5)*0.05,
    size:8+Math.random()*8, alpha:1 });
}
function spawnBubbleP(){
  mParticles.push({ type:'bubble',
    x:Math.random()*mCanvas.width, y:mCanvas.height+20,
    vy:-(0.6+Math.random()*1), sway:Math.random()*Math.PI*2,
    size:6+Math.random()*14, alpha:0.75 });
}
function spawnFireworkBurstP(colors){
  const x = mCanvas.width*(0.18+Math.random()*0.64);
  const y = mCanvas.height*(0.16+Math.random()*0.4);
  const color = colors[Math.floor(Math.random()*colors.length)];
  const count = 34+Math.floor(Math.random()*14);
  for(let i=0;i<count;i++){
    const angle = (Math.PI*2)*(i/count) + Math.random()*0.3;
    const speed = 1.6+Math.random()*2.6;
    mParticles.push({ type:'spark', x, y,
      vx:Math.cos(angle)*speed, vy:Math.sin(angle)*speed,
      alpha:1, color, size:1.6+Math.random()*1.6 });
  }
}

const MILESTONE_THEMES = {
  hearts:         { spawn:spawnHeartP,   interval:90,  initial:8 },
  balloons:       { spawn:spawnBalloonP, interval:260, initial:6 },
  stars:          { spawn:spawnStarP,    interval:55,  initial:26 },
  petals:         { spawn:spawnPetalP,   interval:110, initial:8 },
  bubbles:        { spawn:spawnBubbleP,  interval:170, initial:8 },
  'fireworks-gold': { spawn:()=>spawnFireworkBurstP(GOLD_COLORS), interval:550, initial:1 },
};

function mLoop(){
  mCtx.clearRect(0,0,mCanvas.width,mCanvas.height);
  for(let i=mParticles.length-1;i>=0;i--){
    const p = mParticles[i];
    if(p.type==='heart'){
      p.y+=p.vy; p.x+=p.vx; p.rot+=p.vrot;
      if(p.y>mCanvas.height+30){ mParticles.splice(i,1); continue; }
      mCtx.save(); mCtx.translate(p.x,p.y); mCtx.rotate(p.rot);
      mCtx.globalAlpha=p.alpha; mCtx.fillStyle=p.color;
      mCtx.shadowColor=p.color; mCtx.shadowBlur=10;
      drawHeartShape(mCtx,p.size);
      mCtx.restore();
    }else if(p.type==='balloon'){
      p.sway+=0.03; p.y+=p.vy; p.x+=Math.sin(p.sway)*0.6;
      if(p.y<-40){ mParticles.splice(i,1); continue; }
      mCtx.save();
      mCtx.globalAlpha=p.alpha; mCtx.fillStyle=p.color;
      mCtx.shadowColor=p.color; mCtx.shadowBlur=12;
      mCtx.beginPath(); mCtx.ellipse(p.x,p.y,p.size*0.72,p.size,0,0,Math.PI*2); mCtx.fill();
      mCtx.strokeStyle='rgba(255,255,255,0.35)'; mCtx.lineWidth=1;
      mCtx.beginPath(); mCtx.moveTo(p.x,p.y+p.size); mCtx.lineTo(p.x,p.y+p.size+22); mCtx.stroke();
      mCtx.restore();
    }else if(p.type==='star'){
      p.tw+=0.06; p.life++;
      const a = 0.3+0.7*Math.abs(Math.sin(p.tw));
      mCtx.globalAlpha=a; mCtx.fillStyle='#fff2d8';
      mCtx.shadowColor='#f4c9a0'; mCtx.shadowBlur=8;
      mCtx.beginPath(); mCtx.arc(p.x,p.y,p.size,0,Math.PI*2); mCtx.fill();
      if(p.life>260){ mParticles.splice(i,1); continue; }
    }else if(p.type==='petal'){
      p.sway+=p.swaySpeed; p.y+=p.vy; p.x+=Math.sin(p.sway)*0.9; p.rot+=p.vrot;
      if(p.y>mCanvas.height+30){ mParticles.splice(i,1); continue; }
      mCtx.save(); mCtx.translate(p.x,p.y); mCtx.rotate(p.rot);
      mCtx.globalAlpha=p.alpha; mCtx.fillStyle='#ff9fae';
      mCtx.shadowColor='#ff9fae'; mCtx.shadowBlur=6;
      mCtx.beginPath(); mCtx.ellipse(0,0,p.size*0.55,p.size,0,0,Math.PI*2); mCtx.fill();
      mCtx.restore();
    }else if(p.type==='bubble'){
      p.sway+=0.025; p.y+=p.vy; p.x+=Math.sin(p.sway)*0.5;
      if(p.y<-30){ mParticles.splice(i,1); continue; }
      mCtx.save();
      mCtx.globalAlpha=p.alpha;
      mCtx.strokeStyle='rgba(255,255,255,0.55)'; mCtx.lineWidth=1.2;
      mCtx.beginPath(); mCtx.arc(p.x,p.y,p.size,0,Math.PI*2); mCtx.stroke();
      mCtx.fillStyle='rgba(255,255,255,0.08)'; mCtx.fill();
      mCtx.restore();
    }else if(p.type==='spark'){
      p.x+=p.vx; p.y+=p.vy; p.vy+=0.045; p.vx*=0.985; p.alpha-=0.014;
      if(p.alpha<=0){ mParticles.splice(i,1); continue; }
      mCtx.globalAlpha=Math.max(p.alpha,0); mCtx.fillStyle=p.color;
      mCtx.shadowColor=p.color; mCtx.shadowBlur=8;
      mCtx.beginPath(); mCtx.arc(p.x,p.y,p.size,0,Math.PI*2); mCtx.fill();
    }
  }
  mCtx.globalAlpha=1; mCtx.shadowBlur=0;
  mRafId = requestAnimationFrame(mLoop);
}

function startMilestoneParticles(theme){
  mResize();
  mParticles = [];
  const cfg = MILESTONE_THEMES[theme];
  if(!cfg) return;
  for(let i=0;i<cfg.initial;i++) cfg.spawn();
  mSpawnTimer = setInterval(cfg.spawn, cfg.interval);
  if(!mRafId) mLoop();
}
function stopMilestoneParticles(){
  clearInterval(mSpawnTimer); mSpawnTimer=null;
  cancelAnimationFrame(mRafId); mRafId=null;
  mParticles=[];
  mCtx.clearRect(0,0,mCanvas.width,mCanvas.height);
}

const MILESTONE_DURATION = 6400; // ms que dura cada animación de hito en pantalla

function playMilestone(m){
  clearTimeout(mHideTimer);
  milestoneEl.classList.remove('show');
  void milestoneEl.offsetWidth; // reflow para reiniciar la animación del texto
  mLine1.textContent = m.line1;
  mLine2.textContent = m.line2;
  milestoneEl.classList.add('show');
  startMilestoneParticles(m.theme);
  mHideTimer = setTimeout(()=>{
    milestoneEl.classList.remove('show');
    stopMilestoneParticles();
  }, MILESTONE_DURATION);
}
milestoneEl.addEventListener('click', ()=>{
  clearTimeout(mHideTimer);
  milestoneEl.classList.remove('show');
  stopMilestoneParticles();
});

/* Revisa cada segundo (desde tick()) si ya se cumplió algún hito nuevo,
   y lo dispara automáticamente una sola vez por navegador. */
function checkMilestones(now){
  MILESTONES.forEach(m=>{
    if(m.shown) return;
    if(now >= m.date){
      m.shown = true;
      try{ localStorage.setItem('hito-'+m.key+'-mostrado', '1'); }catch(e){}
      playMilestone(m);
    }
  });
}

/* =========================================================
   LISTA DE ANIMACIONES — modal para elegir a mano cuál hito ver.
   adminMode = true  -> se ven y se pueden abrir TODOS los hitos
                        (incluso los que todavía no llegan), para
                        que puedas revisar cómo quedan.
   adminMode = false -> (botón del corazón del pie de página) solo
                        se pueden abrir los hitos ya cumplidos o
                        que ya se mostraron alguna vez; los demás
                        aparecen bloqueados.
   ========================================================= */
const animListModal = document.getElementById('animListModal');
const animListItems = document.getElementById('animListItems');

function addAnimListButton(label, unlocked, onPlay){
  const btn = document.createElement('button');
  btn.className = 'admin-panel-btn anim-list-btn';
  btn.textContent = unlocked ? label : (label + ' 🔒');
  if(unlocked){
    btn.addEventListener('click', ()=>{
      animListModal.classList.remove('show');
      onPlay();
    });
  }else{
    btn.disabled = true;
    btn.classList.add('anim-list-locked');
  }
  animListItems.appendChild(btn);
}

function openAnimList(adminMode){
  animListItems.innerHTML = '';
  const now = new Date();

  addAnimListButton('Felices 6 meses',
    adminMode || now >= SIX_MONTHS_DATE || sixMonthsShown,
    playSixMonthsAnimation);

  MILESTONES.forEach(m=>{
    addAnimListButton(m.line1,
      adminMode || now >= m.date || m.shown,
      ()=> playMilestone(m));
  });

  animListModal.classList.add('show');
}
document.getElementById('animListClose').addEventListener('click', ()=>{
  animListModal.classList.remove('show');
});

/* Botón discreto para previsualizar la animación cuando quieras, sin que
   afecte el disparo automático del día real (no toca localStorage).
   Abre la lista en modo restringido: solo hitos ya cumplidos o vistos. */
const previewBtn = document.getElementById('previewSixBtn');
if(previewBtn){
  previewBtn.addEventListener('click', ()=> openAnimList(false));
}

tick();
setInterval(tick,1000);

/* =========================================================
   GALERIA — una tarjeta por mes, con descripción y fecha.
   EDITA el arreglo PHOTOS: cambia "caption" por el recuerdo real
   de cada mes. El archivo de imagen se busca en la carpeta /fotos
   con el nombre indicado en "file".
   ========================================================= */
const PHOTOS = [
  { file:'foto1.jpeg', month:'Marzo 2026',    caption:'El día que todo comenzó.',
    note:'Todavía me acuerdo de los nervios de los primeros días y de esa sensación inolvidable de que algo muy especial estaba empezando. Gracias por abrirle la puerta a esta historia y por hacer que desde el primer momento todo se sintiera tan hermoso y bonito.' },
  { file:'foto2.jpeg', month:'Abril 2026',    caption:'La primera vez que dormiste en mí',
    note:'Abril nos regaló algo que no se olvida: la primera vez que te quedaste dormida entre mis brazos. Sentir tu respiración tranquila mientras te abrazaba me hizo entender que tu paz también es la mía. Ese mes aprendí lo que se siente ser tu lugar seguro.' },
  { file:'foto3.jpeg', month:'Mayo 2026',     caption:'Nuestra salida a comer',
    note:'A los tres meses ya no hacían falta muchas palabras para entendernos. Un abrazo tuyo se convirtió en mi refugio perfecto y una mirada bastaba para saber lo que el otro pensaba. Gracias por ser esa tranquilidad y alegría que llena mis días.' },
  { file:'foto4.jpeg', month:'Junio 2026',    caption:'El día que fuimos al cine ese mes',
    note:'Llegar al cuarto mes me demostró que somos un gran equipo. Entre la rutina, los días ocupados y las pequeñas cosas del día a día, entender que nos apoyamos mutuamente hizo que lo nuestro se volviera aún más fuerte.' },
  { file:'foto5.jpeg', month:'Julio 2026',    caption:'En el tesoro',
    note:'Llegar a este quinto mes me ha demostrado que lo bonito de nuestra relación no solo se da por suerte, sino por el esfuerzo y las ganas que ambos le ponemos día a día. Gracias por cuidar lo nuestro, por estar presente y por demostrarme que con ganas y trabajo en equipo podemos lograrlo todo.' },
  { file:'foto6.jpeg', month:'Agosto 2026',   caption:'Seis meses, un solo corazón.',
    note:'Y llegamos a agosto: seis meses de nosotros. Seis meses de aprender a querernos mejor cada día, de reír, de crecer juntos y de construir algo que se siente cada vez más de los dos. Feliz seis meses, mi amor — esto apenas empieza.' },
  { file:'foto7.jpg', month:'Septiembre 2026', caption:'Siete meses juntos.',
    note:'Siete meses, increible como puede pasar el tiempo de rapido, este tiempo ha sido demasiado valioso a pesar de todas las cosas, las tristezas, los llantos, los enojos, las ironias y los momentos de orgullo, y sabes porque? porque encima de todo eso ha estado el amor, gracias a eso Hemos podido seguir adelnate y espero que ese amor siempre prevalezca.' },
  { file:'foto8.jpg', month:'Octubre 2026', caption:'Ocho meses juntos.',
    note:'Que alegre y que increible es este camino que hemos recorrido juntos, cada día nos sorprende con pequeñas cosas que hacen que nuestro amor crezca aún más. Se que no todo ha sido color de rosas, pero este camino a tu lado ha sido como caminar sobre una.' },
  { file:'foto9.jpg', month:'Noviembre 2026', caption:'Nueve meses juntos.',
    note:'Ya 9 meses es increible como pasa el tiempo, y pensar que hace un año estabamos pasando nuestra primera navidad sin ser nada.' },
];

const galleryGrid = document.getElementById('gallery-grid');
const heartIcon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M12 21s-7.5-4.9-10-9.3C.4 8.4 2 4.5 6 4.5c2.2 0 3.7 1.3 6 4 2.3-2.7 3.8-4 6-4 4 0 5.6 3.9 4 7.2C19.5 16.1 12 21 12 21z"/></svg>';

/* ---------- LIGHTBOX: recuadro con la foto completa ---------- */
const lightbox = document.getElementById('lightbox');
const lbImg = document.getElementById('lbImg');
const lbMonth = document.getElementById('lbMonth');
const lbCaption = document.getElementById('lbCaption');
const lbClose = document.getElementById('lbClose');
const lbNoteBtn = document.getElementById('lbNoteBtn');
const lbNote = document.getElementById('lbNote');

function openLightbox(item){
  lbImg.src = item.src || `fotos/${item.file}`;
  lbImg.alt = 'Samuel y Hannah — ' + item.month;
  lbMonth.textContent = item.month;
  lbCaption.textContent = item.caption;
  lbNote.textContent = item.note || '';
  lbNote.classList.remove('open');
  lbNoteBtn.textContent = '💌 Una cartica';
  lightbox.classList.add('show');
  document.body.style.overflow = 'hidden';
}
lbNoteBtn.addEventListener('click', ()=>{
  const open = lbNote.classList.toggle('open');
  lbNoteBtn.textContent = open ? 'Cerrar cartica' : '💌 Una cartica';
});
function closeLightbox(){
  lightbox.classList.remove('show');
  document.body.style.overflow = '';
}
lbClose.addEventListener('click', closeLightbox);
lightbox.addEventListener('click', (e)=>{
  if(e.target === lightbox) closeLightbox(); // click fuera del recuadro también cierra
});
document.addEventListener('keydown', (e)=>{
  if(e.key === 'Escape') closeLightbox();
});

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

/* ---------- Tarjetas de la galería (una por mes) ---------- */
const frames = [];
PHOTOS.forEach(item=>{
  const card = document.createElement('div');
  card.className = 'frame';
  card.tabIndex = 0;
  card.setAttribute('role','button');
  card.setAttribute('aria-label', 'Abrir recuerdo de ' + item.month);

  const photoBox = document.createElement('div');
  photoBox.className = 'photo';
  photoBox.innerHTML = `<div class="ph">${heartIcon}</div>`;
  item._load = () => loadPhoto(item, img => { photoBox.innerHTML = ''; photoBox.appendChild(img); });

  const month = document.createElement('div');
  month.className = 'month';
  month.textContent = item.month;

  const caption = document.createElement('div');
  caption.className = 'caption';
  caption.textContent = item.caption;

  card.appendChild(photoBox);
  card.appendChild(month);
  card.appendChild(caption);
  card.addEventListener('click', ()=> openLightbox(item));
  card.addEventListener('keydown', e=>{
    if(e.key === 'Enter' || e.key === ' '){ e.preventDefault(); openLightbox(item); }
  });
  galleryGrid.appendChild(card);
  frames.push(card);
});

/* Las fotos pesan bastante: no se descargan al abrir la página, sino cuando
   te acercas a la sección "Momentos" (así el celular carga mucho más rápido). */
let photosStarted = false;
function startPhotoLoading(){
  if(photosStarted) return;
  photosStarted = true;
  PHOTOS.forEach(it => it._load());
}
if('IntersectionObserver' in window){
  const photoObs = new IntersectionObserver(es=>{
    if(es.some(e=>e.isIntersecting)){ startPhotoLoading(); photoObs.disconnect(); }
  }, { rootMargin:'350px 0px' });
  photoObs.observe(document.getElementById('momentos'));
}else{
  startPhotoLoading();
}

/* =========================================================
   CARRUSEL / TODAS — la sección "Momentos" se puede ver como
   carrusel (se desliza con el dedo, flechas o puntitos) o como
   cuadrícula con todas las fotos. La última vista elegida se
   recuerda en este navegador.
   ========================================================= */
const momentosSec = document.getElementById('momentos');
const viewCarouselBtn = document.getElementById('viewCarousel');
const viewGridBtn = document.getElementById('viewGrid');
const carPrev = document.getElementById('carPrev');
const carNext = document.getElementById('carNext');
const carDots = document.getElementById('carDots');
let galleryView = 'carousel';
try{ if(localStorage.getItem('vista-momentos') === 'grid') galleryView = 'grid'; }catch(e){}
let activeIdx = 0;
const dotEls = [];

PHOTOS.forEach((item, i)=>{
  const d = document.createElement('button');
  d.className = 'car-dot';
  d.setAttribute('aria-label', 'Ir a ' + item.month);
  d.addEventListener('click', ()=> scrollToSlide(i, true));
  carDots.appendChild(d);
  dotEls.push(d);
});

function slideLeft(i){
  const f = frames[i];
  return f.offsetLeft - (galleryGrid.clientWidth - f.offsetWidth)/2;
}
function scrollToSlide(i, smooth){
  i = Math.max(0, Math.min(frames.length-1, i));
  galleryGrid.scrollTo({ left: slideLeft(i), behavior: smooth ? 'smooth' : 'auto' });
}
function updateActive(){
  if(galleryView !== 'carousel') return;
  const center = galleryGrid.scrollLeft + galleryGrid.clientWidth/2;
  let best = 0, bestDist = Infinity;
  frames.forEach((f, i)=>{
    const dist = Math.abs(f.offsetLeft + f.offsetWidth/2 - center);
    if(dist < bestDist){ bestDist = dist; best = i; }
  });
  activeIdx = best;
  frames.forEach((f, i)=> f.classList.toggle('is-active', i === best));
  dotEls.forEach((d, i)=> d.classList.toggle('active', i === best));
  carPrev.disabled = best === 0;
  carNext.disabled = best === frames.length-1;
}
let scrollRaf = null;
galleryGrid.addEventListener('scroll', ()=>{
  if(scrollRaf) return;
  scrollRaf = requestAnimationFrame(()=>{ scrollRaf = null; updateActive(); });
}, {passive:true});
window.addEventListener('resize', ()=>{
  if(galleryView === 'carousel'){ scrollToSlide(activeIdx, false); updateActive(); }
});
carPrev.addEventListener('click', ()=> scrollToSlide(activeIdx - 1, true));
carNext.addEventListener('click', ()=> scrollToSlide(activeIdx + 1, true));

function setGalleryView(v){
  galleryView = v;
  const isCar = v === 'carousel';
  galleryGrid.classList.toggle('view-carousel', isCar);
  galleryGrid.classList.toggle('view-grid', !isCar);
  momentosSec.classList.toggle('mode-grid', !isCar);
  viewCarouselBtn.classList.toggle('active', isCar);
  viewGridBtn.classList.toggle('active', !isCar);
  viewCarouselBtn.setAttribute('aria-selected', isCar);
  viewGridBtn.setAttribute('aria-selected', !isCar);
  frames.forEach(f=> f.classList.remove('is-active'));
  try{ localStorage.setItem('vista-momentos', v); }catch(e){}
  if(isCar){
    requestAnimationFrame(()=>{ scrollToSlide(activeIdx, false); updateActive(); });
  }
}
viewCarouselBtn.addEventListener('click', ()=> setGalleryView('carousel'));
viewGridBtn.addEventListener('click', ()=> setGalleryView('grid'));
setGalleryView(galleryView);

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

/* =========================================================
   JUEGOS — Memorama, Tres en raya y Atrapa corazones.
   Cada juego es independiente. Para cambiar las cartas del memorama,
   edita MEM_EMOJIS; para cambiar la duración del juego de atrapar,
   edita CATCH_DURATION.
   ========================================================= */
const gameTabs = Array.from(document.querySelectorAll('.game-tabs [data-game]'));
gameTabs.forEach(btn=>{
  btn.addEventListener('click', ()=>{
    const name = btn.dataset.game;
    gameTabs.forEach(b=>{
      const on = b === btn;
      b.classList.toggle('active', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    document.querySelectorAll('.game-panel').forEach(p=>{ p.hidden = p.id !== 'game-' + name; });
    document.dispatchEvent(new CustomEvent('game:switch'));   // frena el juego de atrapar si estaba corriendo
  });
});
function shuffleArr(a){
  for(let i=a.length-1;i>0;i--){
    const j = Math.floor(Math.random()*(i+1));
    [a[i],a[j]] = [a[j],a[i]];
  }
  return a;
}

/* ---------- 1) MEMORAMA (con tus fotos) ----------
   Las cartas usan las fotos de PHOTOS (8 al azar en cada partida).
   Si alguna foto no existe todavía, esa pareja usa un emoji de MEM_EMOJIS.
   Cuando sacas una pareja, la foto aparece en grande MEM_ZOOM_MS milisegundos. */
(function(){
  const PAIRS = 8;
  const MEM_ZOOM_MS = 2000;       // cuánto dura la foto en grande (2000 = 2 segundos)
  const MEM_EMOJIS = ['💖','🌹','🍫','🎬','🌙','🍓','🎁','🦋'];
  const grid = document.getElementById('memGrid');
  const movesEl = document.getElementById('memMoves');
  const pairsEl = document.getElementById('memPairs');
  const bestEl = document.getElementById('memBest');
  const msgEl = document.getElementById('memMsg');
  const zoomEl = document.getElementById('memZoom');
  const zoomPhoto = document.getElementById('memZoomPhoto');
  const zoomMonth = document.getElementById('memZoomMonth');
  const zoomCaption = document.getElementById('memZoomCaption');
  let first = null, lock = false, moves = 0, found = 0, best = null;
  let items = {}, zoomTimer = null, showTimer = null, rebuildTimer = null;
  try{ best = parseInt(localStorage.getItem('memorama-mejor'), 10) || null; }catch(e){}
  bestEl.textContent = best || '—';

  /* 8 parejas: fotos que ya cargaron + emojis para completar si faltan */
  function buildDeck(){
    const deck = shuffleArr(PHOTOS.filter(p => p.src)).slice(0, PAIRS)
      .map(p => ({ id:p.file, src:p.src, month:p.month, caption:p.caption }));
    const emojis = shuffleArr(MEM_EMOJIS.slice());
    while(deck.length < PAIRS){ const e = emojis.pop(); deck.push({ id:e, emoji:e }); }
    return deck;
  }
  function newGame(){
    hideZoom(true);
    first = null; lock = false; moves = 0; found = 0;
    movesEl.textContent = '0';
    pairsEl.textContent = '0/' + PAIRS;
    msgEl.textContent = '';
    grid.innerHTML = '';
    items = {};
    const deck = buildDeck();
    deck.forEach(it => items[it.id] = it);
    shuffleArr(deck.concat(deck)).forEach(it=>{
      const c = document.createElement('button');
      c.type = 'button';
      c.className = 'mem-card';
      c.dataset.v = it.id;
      c.setAttribute('aria-label', 'Carta boca abajo');
      const back = it.src
        ? '<img src="' + it.src + '" alt="" draggable="false" decoding="async">'
        : it.emoji;
      c.innerHTML = '<span class="mem-face mem-front">♥</span><span class="mem-face mem-back">' + back + '</span>';
      c.addEventListener('click', ()=> flip(c));
      grid.appendChild(c);
    });
  }

  /* Foto en grande tras sacar una pareja */
  function showZoom(it){
    zoomPhoto.innerHTML = it.src
      ? '<img src="' + it.src + '" alt="">'
      : '<div class="memzoom-emoji">' + it.emoji + '</div>';
    zoomMonth.textContent = it.month || '';
    zoomCaption.textContent = it.caption || '';
    zoomEl.classList.add('show');
    zoomEl.setAttribute('aria-hidden', 'false');
    clearTimeout(zoomTimer);
    zoomTimer = setTimeout(()=> hideZoom(false), MEM_ZOOM_MS);
  }
  function hideZoom(silent){
    clearTimeout(zoomTimer); clearTimeout(showTimer);
    if(zoomEl.classList.contains('show')){
      zoomEl.classList.remove('show');
      zoomEl.setAttribute('aria-hidden', 'true');
    }
    if(!silent) lock = false;
  }
  zoomEl.addEventListener('click', ()=> hideZoom(false));          // tocar la foto la cierra antes
  document.addEventListener('game:switch', ()=> hideZoom(false));

  function flip(c){
    if(lock || c.classList.contains('flipped') || c.classList.contains('matched')) return;
    c.classList.add('flipped');
    if(!first){ first = c; return; }
    moves++;
    movesEl.textContent = moves;
    if(first.dataset.v === c.dataset.v){
      const a = first; first = null;
      a.classList.add('matched'); c.classList.add('matched');
      found++;
      pairsEl.textContent = found + '/' + PAIRS;
      lock = true;                                                  // bloqueado mientras se ve la foto grande
      if(found === PAIRS){
        let txt = '¡Lo lograste en ' + moves + ' movimientos! 💖';
        if(!best || moves < best){
          best = moves; bestEl.textContent = best;
          try{ localStorage.setItem('memorama-mejor', String(best)); }catch(e){}
          txt += ' ¡Nuevo récord!';
        }
        msgEl.textContent = txt;
      }
      showTimer = setTimeout(()=> showZoom(items[c.dataset.v]), 450);   // deja ver el giro de la carta primero
    }else{
      lock = true;
      const a = first; first = null;
      setTimeout(()=>{ a.classList.remove('flipped'); c.classList.remove('flipped'); lock = false; }, 800);
    }
  }
  document.getElementById('memReset').addEventListener('click', newGame);

  /* Las fotos se descargan de a poco: si aún no empiezas a jugar, se rearma el tablero con las nuevas */
  document.addEventListener('photo:loaded', ()=>{
    clearTimeout(rebuildTimer);
    rebuildTimer = setTimeout(()=>{ if(moves === 0 && !first && !lock) newGame(); }, 400);
  });
  /* Asegura que las fotos estén cargando cuando te acercas a Juegos (aunque saltes desde el menú) */
  if('IntersectionObserver' in window){
    const gObs = new IntersectionObserver(es=>{
      if(es.some(e=>e.isIntersecting)){ startPhotoLoading(); gObs.disconnect(); }
    }, { rootMargin:'350px 0px' });
    gObs.observe(document.getElementById('juegos'));
  }
  newGame();
})();

/* ---------- 2) TRES EN RAYA ---------- */
(function(){
  const LINES = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
  const cells = Array.from(document.querySelectorAll('.ttt-cell'));
  const msgEl = document.getElementById('tttMsg');
  const scoreH = document.getElementById('tttScoreH');
  const scoreD = document.getElementById('tttScoreD');
  const scoreS = document.getElementById('tttScoreS');
  const labelH = document.getElementById('tttLabelH');
  const labelS = document.getElementById('tttLabelS');
  const modeBtns = Array.from(document.querySelectorAll('[data-ttt-mode]'));
  const H = '♥', S = '★';
  let mode = 'cpu', board, turn, starter = H, over, cpuTimer = null;
  const scores = { [H]:0, d:0, [S]:0 };

  function names(){ return mode === 'cpu' ? { [H]:'Tú', [S]:'La compu' } : { [H]:'Samuel', [S]:'Hannah' }; }
  function renderScores(){
    const n = names();
    labelH.textContent = H + ' ' + n[H];
    labelS.textContent = S + ' ' + (mode === 'cpu' ? 'Compu' : n[S]);
    scoreH.textContent = scores[H]; scoreD.textContent = scores.d; scoreS.textContent = scores[S];
  }
  function winnerOf(b){
    for(const l of LINES){
      const [x,y,z] = l;
      if(b[x] && b[x] === b[y] && b[x] === b[z]) return { sym:b[x], line:l };
    }
    return b.every(Boolean) ? { sym:null } : null;
  }
  function paint(){
    cells.forEach((c,i)=>{
      c.textContent = board[i] || '';
      c.classList.toggle('is-heart', board[i] === H);
      c.classList.toggle('is-star', board[i] === S);
      c.classList.remove('win');
      c.disabled = over || !!board[i];
    });
  }
  function say(){
    const n = names();
    msgEl.textContent = over ? msgEl.textContent : 'Turno de ' + turn + ' ' + n[turn];
  }
  function newRound(){
    clearTimeout(cpuTimer);
    board = Array(9).fill(null);
    over = false;
    turn = starter;
    starter = starter === H ? S : H;     // en cada partida empieza el otro
    paint(); say();
    if(mode === 'cpu' && turn === S) cpuTimer = setTimeout(cpuMove, 550);
  }
  function place(i){
    board[i] = turn;
    const res = winnerOf(board);
    if(res){
      over = true;
      paint();
      if(res.sym){
        scores[res.sym]++;
        res.line.forEach(k=> cells[k].classList.add('win'));
        const n = names();
        msgEl.textContent = (mode === 'cpu' && res.sym === H) ? '¡Ganaste! 💖' :
                            (mode === 'cpu' ? 'Esta vez ganó la compu 🤖' : '¡Ganó ' + n[res.sym] + '! 💖');
      }else{
        scores.d++;
        msgEl.textContent = '¡Empate!';
      }
      renderScores();
      return;
    }
    turn = turn === H ? S : H;
    paint(); say();
    if(mode === 'cpu' && turn === S) cpuTimer = setTimeout(cpuMove, 550);
  }
  function lineMove(sym){
    for(const l of LINES){
      const v = l.map(k=>board[k]);
      if(v.filter(x=>x===sym).length === 2 && v.includes(null)) return l[v.indexOf(null)];
    }
    return -1;
  }
  function cpuMove(){
    if(over) return;
    let m = -1;
    if(Math.random() < 0.8) m = lineMove(S);                       // gana si puede
    if(m < 0 && Math.random() < 0.7) m = lineMove(H);              // bloquea (a veces se le pasa)
    if(m < 0 && !board[4] && Math.random() < 0.7) m = 4;
    if(m < 0){
      const free = board.map((v,i)=> v ? null : i).filter(i=>i !== null);
      m = free[Math.floor(Math.random()*free.length)];
    }
    place(m);
  }
  cells.forEach((c,i)=> c.addEventListener('click', ()=>{
    if(over || board[i] || (mode === 'cpu' && turn === S)) return;
    place(i);
  }));
  modeBtns.forEach(b=> b.addEventListener('click', ()=>{
    mode = b.dataset.tttMode;
    modeBtns.forEach(x=> x.classList.toggle('active', x === b));
    scores[H] = scores.d = scores[S] = 0;
    starter = H;
    renderScores(); newRound();
  }));
  document.getElementById('tttNew').addEventListener('click', newRound);
  document.getElementById('tttResetScore').addEventListener('click', ()=>{
    scores[H] = scores.d = scores[S] = 0; renderScores();
  });
  renderScores(); newRound();
})();

/* ---------- 3) ATRAPA CORAZONES ---------- */
(function(){
  const CATCH_DURATION = 20;   // segundos que dura cada partida
  const arena = document.getElementById('catchArena');
  const overlay = document.getElementById('catchOverlay');
  const startBtn = document.getElementById('catchStart');
  const msgEl = document.getElementById('catchMsg');
  const timeEl = document.getElementById('catchTime');
  const scoreEl = document.getElementById('catchScore');
  const bestEl = document.getElementById('catchBest');
  let running = false, score = 0, timeLeft = CATCH_DURATION, spawnTimer = null, clockTimer = null, best = 0;
  try{ best = parseInt(localStorage.getItem('atrapa-mejor'), 10) || 0; }catch(e){}
  bestEl.textContent = best;

  function spawn(){
    if(!running) return;
    const bad = Math.random() < 0.18;
    const size = 54;
    const h = document.createElement('button');
    h.type = 'button';
    h.className = 'catch-heart' + (bad ? ' bad' : '');
    h.textContent = bad ? '💔' : '♥';
    h.setAttribute('aria-label', bad ? 'Corazón roto' : 'Corazón');
    h.style.left = Math.random()*Math.max(0, arena.clientWidth - size) + 'px';
    h.style.top  = Math.random()*Math.max(0, arena.clientHeight - size) + 'px';
    function remove(){ h.classList.add('gone'); setTimeout(()=> h.remove(), 220); }
    h.addEventListener('click', ()=>{
      if(!running || h.dataset.hit) return;
      h.dataset.hit = '1';
      score = Math.max(0, score + (bad ? -2 : 1));
      scoreEl.textContent = score;
      remove();
    });
    arena.appendChild(h);
    setTimeout(remove, 1100 - (CATCH_DURATION - timeLeft)*15);   // cada vez dura menos
    spawnTimer = setTimeout(spawn, Math.max(300, 640 - (CATCH_DURATION - timeLeft)*14));
  }
  function start(){
    running = true; score = 0; timeLeft = CATCH_DURATION;
    scoreEl.textContent = '0'; timeEl.textContent = timeLeft;
    overlay.classList.add('hidden');
    arena.scrollIntoView({ block:'center', behavior:'smooth' });   // deja el área de juego completa en pantalla
    spawn();
    clockTimer = setInterval(()=>{
      timeLeft--;
      timeEl.textContent = timeLeft;
      if(timeLeft <= 0) end(false);
    }, 1000);
  }
  function end(manual){
    if(!running) return;
    running = false;
    clearTimeout(spawnTimer); clearInterval(clockTimer);
    arena.querySelectorAll('.catch-heart').forEach(x=> x.remove());
    let txt = manual ? 'Juego detenido' : '¡Tiempo! Atrapaste ' + score + ' 💖';
    if(!manual && score > best){
      best = score; bestEl.textContent = best;
      try{ localStorage.setItem('atrapa-mejor', String(best)); }catch(e){}
      txt += ' · ¡Nuevo récord!';
    }
    msgEl.textContent = txt;
    startBtn.textContent = 'Jugar otra vez';
    overlay.classList.remove('hidden');
  }
  startBtn.addEventListener('click', start);
  document.addEventListener('game:switch', ()=> end(true));
  document.addEventListener('visibilitychange', ()=>{ if(document.hidden) end(true); });
})();

/* =========================================================
   GUARDAR RESPUESTAS — usa localStorage del navegador, así que
   queda guardado en este dispositivo/navegador para la próxima
   vez que se abra la página.
   ========================================================= */
const ids = ['q1','q2','q3','q4'];

function loadAnswers(){
  try{
    const raw = localStorage.getItem('hannah-respuestas');
    if(raw){
      const data = JSON.parse(raw);
      ids.forEach(id=>{ if(data[id]) document.getElementById(id).value = data[id]; });
      if(data.q1 || data.q2 || data.q3 || data.q4) renderStory(data);
    }
  }catch(e){ /* no hay respuestas guardadas todavía */ }
}
function renderStory(data){
  const box = document.getElementById('storyBox');
  box.innerHTML =
    'Hannah recuerda que <b>' + escapeHtml(data.q1 || '—') + '</b> es su momento favorito hasta ahora. ' +
    'Dice que lo que más ama de estar con Samuel es <b>' + escapeHtml(data.q2 || '—') + '</b>. ' +
    'Si tuviera que resumir estos 6 meses en una sola palabra, sería <b>“' + escapeHtml(data.q3 || '—') + '”</b>. ' +
    'Y de lo que viene, espera <b>' + escapeHtml(data.q4 || '—') + '</b>.';
  document.getElementById('historia').classList.add('show');
}
function escapeHtml(str){
  const d = document.createElement('div');
  d.textContent = str;
  return d.innerHTML;
}
/* ---------- VOLVER A INICIO (solo reabre la puerta) ---------- */
document.getElementById('restartGateBtn').addEventListener('click', ()=>{
  try{ localStorage.removeItem('puerta-superada'); }catch(e){}
  gateEl.style.display = 'flex';
  gateEl.classList.remove('gate-hidden');
  document.body.style.overflow = 'hidden';
  gateIndex = 0;
  gateWelcomeEl.style.display = 'flex';
  gateQuizEl.style.display = 'none';
  gateSkipBtn.classList.remove('show');
  gateEl.classList.remove('quiz');
  window.scrollTo({top:0, behavior:'auto'});
});

/* ---------- REINICIAR TODO ---------- */
document.getElementById('resetBtn').addEventListener('click', ()=>{
  const seguro = confirm('¿Reiniciar todo? Esto borrará la puerta superada, las respuestas guardadas y la animación de meses en este navegador.');
  if(!seguro) return;
  try{
    localStorage.removeItem('puerta-superada');
    localStorage.removeItem('hannah-respuestas');
    localStorage.removeItem('seis-meses-mostrado');
    MILESTONES.forEach(m=> localStorage.removeItem('hito-'+m.key+'-mostrado'));
  }catch(e){}
  location.reload();
});

document.getElementById ('saveBtn').addEventListener('click', ()=>{
  const data = {};
  ids.forEach(id=>{ data[id] = document.getElementById(id).value.trim(); });
  try{
    localStorage.setItem('hannah-respuestas', JSON.stringify(data));
    const note = document.getElementById('savedNote');
    note.classList.add('show');
    setTimeout(()=>note.classList.remove('show'), 2200);
    renderStory(data);
    document.getElementById('historia').scrollIntoView({behavior:'smooth'});
  }catch(e){
    alert('No se pudo guardar en este navegador. Prueba abriendo el archivo directamente en Chrome o Safari en vez de dentro de otra app.');
  }
});
loadAnswers();

/* =========================================================
   PANEL DE ADMINISTRADOR
   - Botón escondido (arriba a la izquierda, casi invisible).
   - Al hacer click pide usuario/contraseña (ver ADMIN_USER y
     ADMIN_PASS arriba del todo del archivo).
   - Si entra bien: salta la puerta de preguntas (sin marcarla
     como "superada" para siempre — es solo para esta sesión,
     así que a Hannah le sigue apareciendo la puerta normal) y
     abre un panelcito con accesos rápidos.
   ========================================================= */
const adminTrigger  = document.getElementById('adminTrigger');
const adminLoginEl  = document.getElementById('adminLogin');
const adminUserIn   = document.getElementById('adminUser');
const adminPassIn   = document.getElementById('adminPass');
const adminMsg      = document.getElementById('adminMsg');
const adminPanel    = document.getElementById('adminPanel');
const guestNameIn   = document.getElementById('guestName');
const guestMsg      = document.getElementById('guestMsg');

function openAdminLogin(){
  adminLoginEl.classList.add('show');
  adminUserIn.value = '';
  adminPassIn.value = '';
  adminMsg.textContent = '';
  guestNameIn.value = '';
  guestMsg.textContent = '';
  adminUserIn.focus();
}
function closeAdminLogin(){ adminLoginEl.classList.remove('show'); }

function tryAdminLogin(){
  if(adminUserIn.value === ADMIN_USER && adminPassIn.value === ADMIN_PASS){
    closeAdminLogin();
    adminPanel.classList.add('show');
    if(previewBtn) previewBtn.style.display = 'inline-block'; // solo visible en modo admin
    // Salta la puerta visualmente nada más (solo para esta sesión de admin);
    // al recargar o cerrar sesión de admin, todo vuelve a empezar desde cero.
    document.body.style.overflow = '';
    gateEl.classList.add('gate-hidden');
    setTimeout(()=>{ gateEl.style.display = 'none'; }, 700);
  }else{
    adminMsg.textContent = 'Usuario o contraseña incorrectos.';
    adminPassIn.value = '';
  }
}

/* Modo invitada: solo salta las preguntas y muestra el corazón del
   footer para repetir la animación — sin panel de administrador. */
function tryGuestEntry(){
  if(normalize(guestNameIn.value) === normalize(GUEST_NAME)){
    closeAdminLogin();
    if(previewBtn) previewBtn.style.display = 'inline-block'; // puede repetir la animación de los 6 meses
    document.body.style.overflow = '';
    gateEl.classList.add('gate-hidden');
    setTimeout(()=>{ gateEl.style.display = 'none'; }, 700);
  }else{
    guestMsg.textContent = 'Ese no es tu nombre... inténtalo de nuevo.';
    guestNameIn.value = '';
  }
}

adminTrigger.addEventListener('click', openAdminLogin);
document.getElementById('adminCancelBtn').addEventListener('click', closeAdminLogin);
document.getElementById('adminLoginBtn').addEventListener('click', tryAdminLogin);
document.getElementById('guestEnterBtn').addEventListener('click', tryGuestEntry);
adminPassIn.addEventListener('keydown', e=>{ if(e.key === 'Enter') tryAdminLogin(); });
adminUserIn.addEventListener('keydown', e=>{ if(e.key === 'Enter') adminPassIn.focus(); });
guestNameIn.addEventListener('keydown', e=>{ if(e.key === 'Enter') tryGuestEntry(); });

/* Accesos rápidos del panel — reutilizan las mismas funciones/botones
   que ya existen en la página, para no duplicar lógica. */
document.getElementById('adminSkipGate').addEventListener('click', ()=>{
  document.body.style.overflow = '';
  gateEl.classList.add('gate-hidden');
  setTimeout(()=>{ gateEl.style.display = 'none'; }, 700);
});
document.getElementById('adminViewAnims').addEventListener('click', ()=> openAnimList(true));
document.getElementById('adminRestartGate').addEventListener('click', ()=>{
  document.getElementById('restartGateBtn').click();
});
document.getElementById('adminResetAll').addEventListener('click', ()=>{
  document.getElementById('resetBtn').click();
});
document.getElementById('adminLogout').addEventListener('click', ()=>{
  adminPanel.classList.remove('show');
  if(previewBtn) previewBtn.style.display = 'none'; // se esconde de nuevo al cerrar sesión
  document.getElementById('restartGateBtn').click(); // al dejar de ser admin, vuelve todo al inicio
});