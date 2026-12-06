/* =========================================================
   JUEGOS — Memorama, Tres en raya y Atrapa corazones.
   Cada juego es independiente. Para cambiar las cartas del memorama,
   edita MEM_EMOJIS; para cambiar la duración del juego de atrapar,
   edita CATCH_DURATION.
   ========================================================= */
const gameTabs = Array.from(document.querySelectorAll('.game-tabs [data-game]'));
const boardStatus = document.getElementById('leaderboardStatus');
const boardEl = document.getElementById('globalLeaderboard');
const boardSelect = document.getElementById('leaderboardGame');
async function saveScore(game, score){
  if(!window.SiteDB?.ready) return;
  const state=await SiteDB.approved();
  if(state.error){ if(boardStatus) boardStatus.textContent='Inicia sesión con una cuenta aprobada para guardar puntuaciones.'; return; }
  const {error}=await SiteDB.client.rpc('record_game_score',{game,result:score});
  if(error){if(boardStatus)boardStatus.textContent='No se pudo guardar el resultado: '+error.message;return;}
  if(boardStatus)boardStatus.textContent='Puntuación guardada para @'+state.profile.username+'.';
  loadLeaderboard();
}
async function loadLeaderboard(){
  if(!boardEl||!boardSelect||!window.SiteDB?.ready)return;
  const game=boardSelect.value;const state=await SiteDB.approved();
  if(state.error){boardStatus.textContent='Inicia sesión con una cuenta aprobada para ver el marcador global.';boardEl.replaceChildren();return;}
  const order=game==='memory';
  const {data,error}=await SiteDB.client.from('game_scores').select('score,user_id,profiles(username)').eq('game_key',game).order('score',{ascending:order}).limit(10);
  boardEl.replaceChildren();if(error){boardStatus.textContent='No se pudo cargar el marcador.';return;}
  const rows=(data||[]).map(r=>({name:r.profiles?.username||'usuario',score:r.score}));
  rows.forEach((r,i)=>{const li=document.createElement('li');li.textContent=(i+1)+'. @'+r.name+' — '+r.score+(game==='memory'?' movimientos':game==='ttt'?' victorias':' puntos');boardEl.appendChild(li)});
  if(!rows.length)boardStatus.textContent='Todavía no hay puntuaciones para este juego.';
}
if(boardSelect)boardSelect.addEventListener('change',loadLeaderboard);
loadLeaderboard();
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
   Las cartas usan TODAS las fotos de PHOTOS: una pareja por cada foto (con 9 fotos, 9 parejas).
   Si alguna foto no existe todavía, esa pareja usa un emoji de MEM_EMOJIS.
   Cuando sacas una pareja, la foto aparece en grande MEM_ZOOM_MS milisegundos. */
(function(){
  const PAIRS = Math.max(2, PHOTOS.length);     // una pareja por foto: si agregas fotos en recuerdos.js, el juego crece solo
  const MEM_ZOOM_MS = 2000;       // cuánto dura la foto en grande (2000 = 2 segundos)
  const MEM_EMOJIS = ['💖','🌹','🍫','🎬','🌙','🍓','🎁','🦋','🌷','✨','🍰','🎶'];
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
  const BEST_KEY = 'memorama-mejor-' + PAIRS;     // el récord es por cantidad de parejas
  try{ best = parseInt(localStorage.getItem(BEST_KEY), 10) || null; }catch(e){}
  const countEl = document.getElementById('memPairCount');
  if(countEl) countEl.textContent = PAIRS;
  bestEl.textContent = best || '—';

  /* Una pareja por foto: las que ya cargaron + emojis para completar si falta alguna */
  function buildDeck(){
    const deck = shuffleArr(PHOTOS.filter(p => p.src)).slice(0, PAIRS)
      .map(p => ({ id:p.file, src:p.src, month:p.month, caption:p.caption }));
    const emojis = shuffleArr(MEM_EMOJIS.slice());
    while(deck.length < PAIRS){ const e = emojis.pop(); deck.push({ id:e, emoji:e }); }
    return deck;
  }
  /* Columnas del tablero según la cantidad de cartas (con 18 cartas: 6 en PC y 3 en celular) */
  const wideMq = window.matchMedia('(min-width:600px)');
  function setMemColumns(){
    const total = PAIRS * 2;
    const options = wideMq.matches ? [6,5,4,3] : [3,4,2];
    const cols = options.find(n => total % n === 0) || options[0];
    grid.style.gridTemplateColumns = 'repeat(' + cols + ',minmax(0,1fr))';
    grid.style.maxWidth = (wideMq.matches ? cols*84 : 340) + 'px';
  }
  if(wideMq.addEventListener) wideMq.addEventListener('change', setMemColumns);
  else if(wideMq.addListener) wideMq.addListener(setMemColumns);

  function newGame(){
    setMemColumns();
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
          try{ localStorage.setItem(BEST_KEY, String(best)); }catch(e){}
          txt += ' ¡Nuevo récord!';
        }
        msgEl.textContent = txt;
        saveScore('memory',moves);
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
        if(res.sym===H) saveScore('ttt',1);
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
    if(!manual) saveScore('catch',score);
    msgEl.textContent = txt;
    startBtn.textContent = 'Jugar otra vez';
    overlay.classList.remove('hidden');
  }
  startBtn.addEventListener('click', start);
  document.addEventListener('game:switch', ()=> end(true));
  document.addEventListener('visibilitychange', ()=>{ if(document.hidden) end(true); });
})();


/* Esta página carga las fotos del memorama apenas se abre (el tablero se arma con las que ya llegaron). */
PHOTOS.forEach(item => loadPhoto(item, ()=>{}));
