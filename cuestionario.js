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
