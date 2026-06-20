/* ===================================================================== */
/* ROUTER PRINCIPAL ENTRE PANTALLAS                                       */
/* ===================================================================== */
const PAGE_LABELS = {
  login: 'Iniciar sesión',
  home: 'Inicio',
  'tech-detail': 'Perfil del técnico',
  tracking: 'Seguimiento del servicio',
  profile: 'Perfil'
};

// páginas donde se muestra la tab bar inferior
const PAGES_WITH_TABBAR = ['home', 'tracking', 'profile'];

let currentPage = 'login';
let currentSub = 0; // sub-estado dentro de "tracking"
const totalSub = 3;
let rating = 0;
let etaMin = 25;

function goTo(page){
  currentPage = page;

  document.querySelectorAll('.page').forEach(p=>{
    p.classList.toggle('active', p.dataset.page === page);
  });

  const tabbar = document.getElementById('tabbar');
  const showTabbar = PAGES_WITH_TABBAR.includes(page);
  tabbar.style.display = showTabbar ? 'flex' : 'none';

  // mover el tabbar al final de la página activa (vive una sola vez en el DOM)
  const activePageEl = document.querySelector('.page.active');
  if(showTabbar && activePageEl){
    activePageEl.appendChild(tabbar);
  }

  document.querySelectorAll('.tab').forEach(t=>{
    t.classList.toggle('active', t.dataset.tab === page);
  });

  document.getElementById('hintLabel').textContent = PAGE_LABELS[page] || page;

  // si entramos a tracking, asegurarse de mostrar el sub-estado actual
  if(page === 'tracking'){
    renderSub();
  }

  // scroll al tope
  const body = activePageEl ? activePageEl.querySelector('.body-area') : null;
  if(body) body.scrollTop = 0;
}

/* ===================================================================== */
/* LOGIN                                                                  */
/* ===================================================================== */
function login(){
  goTo('home');
}

function logout(){
  goTo('login');
}

/* ===================================================================== */
/* SOLICITAR SERVICIO → pasa a tracking en el estado "confirmado"        */
/* ===================================================================== */
function requestService(){
  currentSub = 0;
  goTo('tracking');
}

function cancelService(){
  if(confirm('¿Seguro que querés cancelar el servicio con Lucas Herrera?')){
    goTo('home');
  }
}

/* ===================================================================== */
/* TRACKING — sub-estados (confirmado / en camino / completado)          */
/* ===================================================================== */
function goSub(step){
  currentSub = Math.max(0, Math.min(totalSub - 1, step));
  renderSub();
}

function renderSub(){
  document.querySelectorAll('.subview').forEach(v=>{
    v.classList.toggle('active', Number(v.dataset.sub) === currentSub);
  });

  const dots = document.querySelectorAll('#stepperDots .dot');
  const bars = document.querySelectorAll('#stepperDots .bar i');
  dots.forEach((d,i)=>{
    d.classList.remove('done','active');
    if(i < currentSub) d.classList.add('done');
    if(i === currentSub) d.classList.add('active');
  });
  bars.forEach((b,i)=>{ b.style.width = (i < currentSub) ? '100%' : '0%'; });

  document.querySelectorAll('.step-labels span').forEach(s=>{
    s.classList.toggle('current', Number(s.dataset.label) === currentSub);
  });
}

// permitir tocar los puntos del header para saltar de sub-estado
document.addEventListener('DOMContentLoaded', ()=>{
  document.querySelectorAll('#stepperDots .dot').forEach(d=>{
    d.addEventListener('click', ()=> goSub(Number(d.dataset.step)));
  });

  // estrellas de calificación
  document.querySelectorAll('#starRating span').forEach(star=>{
    star.addEventListener('click', ()=>{
      rating = Number(star.dataset.v);
      document.querySelectorAll('#starRating span').forEach(s=>{
        s.style.color = Number(s.dataset.v) <= rating ? '#ffb013' : '#d9deea';
      });
    });
  });

  // arrancar en login
  goTo('login');
});

function toggleCheck(label){
  label.querySelector('.checkbox').classList.toggle('checked');
}

function sendRating(){
  const btn = document.getElementById('submitBtn');
  btn.textContent = '¡Gracias por tu calificación!';
  btn.classList.add('sent');
}

/* simular el ETA bajando mientras estamos en el sub-estado "en camino" */
setInterval(()=>{
  if(currentPage === 'tracking' && currentSub === 1 && etaMin > 1){
    etaMin -= 1;
    const el = document.getElementById('etaValue');
    if(el) el.textContent = etaMin + ' min';
  }
}, 4000);