// Personalize: change messages below or edit the HTML directly
const recipient = document.getElementById('recipient');
const intro = document.getElementById('intro');
const askBtn = document.getElementById('askBtn');
const modal = document.getElementById('modal');
const yesBtn = document.getElementById('yesBtn');
const noBtn = document.getElementById('noBtn');
const modalText = document.getElementById('modal-text');
const heartsContainer = document.getElementById('hearts');

askBtn.addEventListener('click', ()=>{
  openModal();
});

noBtn.addEventListener('click', ()=>{
  // show a sad face briefly
  modalText.textContent = "😢";
  modalText.classList.add('sad');
  setTimeout(()=>{
    modalText.classList.remove('sad');
    closeModal();
  }, 1400);
});

yesBtn.addEventListener('click', ()=>{
  modalText.textContent = "Yes! 💖 I love you!";
  playMelody();
  spawnHearts(20);
  // reveal optional photo if present
  const photoWrap = document.getElementById('photoWrap');
  if(photoWrap){ photoWrap.setAttribute('aria-hidden','false'); }
  setTimeout(()=>{
    closeModal();
    // make the ask button a little changed after yes
    askBtn.textContent = 'She said YES ❤️';
    askBtn.disabled = true;
  }, 1600);
});

function openModal(){
  modal.setAttribute('aria-hidden','false');
}
function closeModal(){
  modal.setAttribute('aria-hidden','true');
}

function spawnHearts(count=12){
  for(let i=0;i<count;i++){
    const el = document.createElement('div');
    el.className = 'heart';
    el.textContent = '❤️';
    const size = Math.random()*28 + 14;
    el.style.fontSize = size + 'px';
    el.style.left = (Math.random()*100) + 'vw';
    el.style.bottom = '-10vh';
    el.style.animationDuration = (4 + Math.random()*4) + 's';
    el.style.transform = `translateY(0) rotate(${Math.random()*360}deg)`;
    heartsContainer.appendChild(el);
    // remove after animation
    setTimeout(()=> el.remove(), 8000);
  }
}

// Confetti (canvas-based) — lightweight implementation
const confettiCanvas = document.getElementById('confetti');
let confettiCtx = null;
let confettiParticles = [];
let confettiRunning = false;

function initConfetti(){
  if(!confettiCanvas) return;
  confettiCtx = confettiCanvas.getContext('2d');
  fitConfetti();
  window.addEventListener('resize', fitConfetti);
}

function fitConfetti(){
  if(!confettiCanvas) return;
  confettiCanvas.width = window.innerWidth;
  confettiCanvas.height = window.innerHeight;
}

function spawnConfetti(count=100){
  if(!confettiCanvas) return;
  if(!confettiCtx) initConfetti();
  const colors = ['#ff4974','#ff9bb7','#ffd166','#ff7aa9','#ffd9e7','#ffb3c7'];
  for(let i=0;i<count;i++){
    confettiParticles.push({
      x: Math.random()*confettiCanvas.width,
      y: -10,
      vx: (Math.random()-0.5)*6,
      vy: Math.random()*3 + 3,
      size: Math.random()*8 + 6,
      rot: Math.random()*360,
      vr: (Math.random()-0.5)*10,
      color: colors[Math.floor(Math.random()*colors.length)],
      ttl: 300 + Math.random()*300
    });
  }
  if(!confettiRunning) startConfettiLoop();
}

function startConfettiLoop(){
  confettiRunning = true;
  let last = performance.now();
  function loop(now){
    const dt = now - last;
    last = now;
    updateConfetti(dt);
    drawConfetti();
    if(confettiParticles.length > 0) requestAnimationFrame(loop);
    else { confettiRunning = false; clearCanvas(); }
  }
  requestAnimationFrame(loop);
}

function updateConfetti(dt){
  for(let i = confettiParticles.length -1; i >=0; i--){
    const p = confettiParticles[i];
    p.vy += 0.06 * (dt/16);
    p.x += p.vx * (dt/16);
    p.y += p.vy * (dt/16);
    p.rot += p.vr * (dt/16);
    p.ttl -= dt;
    if(p.y > confettiCanvas.height + 40 || p.ttl <= 0) confettiParticles.splice(i,1);
  }
}

function drawConfetti(){
  if(!confettiCtx) return;
  confettiCtx.clearRect(0,0,confettiCanvas.width, confettiCanvas.height);
  confettiParticles.forEach(p=>{
    confettiCtx.save();
    confettiCtx.translate(p.x, p.y);
    confettiCtx.rotate(p.rot * Math.PI / 180);
    confettiCtx.fillStyle = p.color;
    confettiCtx.fillRect(-p.size/2, -p.size/2, p.size, p.size*0.6);
    confettiCtx.restore();
  });
}

function clearCanvas(){
  if(!confettiCtx) return;
  confettiCtx.clearRect(0,0,confettiCanvas.width, confettiCanvas.height);
}

function showCelebration(msg='Yay!'){
  const celebration = document.getElementById('celebration');
  const celebrationText = document.getElementById('celebration-text');
  if(celebrationText) celebrationText.textContent = msg;
  if(celebration){
    celebration.setAttribute('aria-hidden','false');
    setTimeout(()=> celebration.setAttribute('aria-hidden','true'), 2200);
  }
}

// Simple melody using WebAudio API (tiny, no external file)
function playMelody(){
  try{
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const notes = [330,392,494,660]; // simple arpeggio
    let t = ctx.currentTime;
    notes.forEach((n,i)=>{
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type='sine';
      o.frequency.value = n;
      g.gain.value = 0.0001;
      o.connect(g);
      g.connect(ctx.destination);
      o.start(t + i*0.12);
      g.gain.exponentialRampToValueAtTime(0.2, t + i*0.12 + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + i*0.12 + 0.32);
      o.stop(t + i*0.12 + 0.34);
    });
  }catch(e){console.warn('sound not available',e)}
}
