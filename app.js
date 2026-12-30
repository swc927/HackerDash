// app.js - HackerDash by SWC
// Purely visual simulation. No real hacking instructions are provided.
// Author: SWC demo

const terminal = document.getElementById('terminal');
const connectionsEl = document.getElementById('connections');
const alertsEl = document.getElementById('alerts');
const targetsEl = document.getElementById('targets');
const barsEl = document.getElementById('bars');
const statsEl = document.getElementById('stats');
const btnPause = document.getElementById('btnPause');
const btnClear = document.getElementById('btnClear');
const speedRange = document.getElementById('speed');

let running = true;
let speed = 60;
let lineCount = 0;

// random helpers
function rnd(n){return Math.floor(Math.random()*n)}
function hex(len=8){let s='';const chars='0123456789abcdef';for(let i=0;i<len;i++)s+=chars[Math.floor(Math.random()*chars.length)];return s}
function ip(){return rnd(223)+1+'.'+rnd(255)+'.'+rnd(255)+'.'+rnd(255)}
function now(){return new Date().toLocaleTimeString()}

// populate side lists
function seedLists(){
  for(let i=0;i<6;i++){
    const li = document.createElement('li');
    li.textContent = ip() + ' : ' + (rnd(2)?'EST':'ACT') + ' : ' + hex(6);
    connectionsEl.appendChild(li);
  }
  for(let i=0;i<5;i++){
    const d = document.createElement('div');
    d.className='alert '+(i%3===0?'red':i%3===1?'yellow':'blue');
    d.textContent = (i%3===0?'CRITICAL':'Notice') + ' - ' + hex(10).toUpperCase();
    alertsEl.appendChild(d);
  }
  for(let i=0;i<5;i++){
    const t = document.createElement('div');
    t.className='t';
    t.textContent = 'target/' + hex(4) + ' @ ' + ip();
    targetsEl.appendChild(t);
  }
}
seedLists();

// resource bars - fill full space dynamically
const resourceNames = [
  'CPU', 'Memory', 'Network', 'GPU', 'IO', 'Cache', 'Threads',
  'Processes', 'Sensors', 'Cluster Load', 'AI Core', 'Encryption',
  'Streams', 'Ports', 'Virtualisation', 'Storage', 'Bus', 'Kernel',
  'I/O Buffer', 'Quantum Node'
];

const resources = resourceNames.map(name => ({
  name,
  val: rnd(50) + 20
}));

function renderBars(){
  barsEl.innerHTML='';
  resources.forEach(r=>{
    const wrap=document.createElement('div');
    const label=document.createElement('div');label.className='stat';label.textContent=r.name + ' ' + r.val + '%';
    const bar=document.createElement('div');bar.className='bar';
    const inner=document.createElement('i');
    inner.style.width = r.val + '%';
    bar.appendChild(inner);
    wrap.appendChild(label);wrap.appendChild(bar);
    barsEl.appendChild(wrap);
  });
  statsEl.innerHTML = '<div>Active Threads: '+(100+rnd(900))+'</div><div>Open Sockets: '+(50+rnd(200))+'</div><div>Uptime: '+Math.floor(performance.now()/1000)+'s</div>';
}
renderBars();

// throughput chart (simple moving line)
const throughput = document.getElementById('throughput');
const tctx = throughput.getContext('2d');
let tdata = new Array(60).fill(20);
function drawThroughput(){
  tctx.clearRect(0,0,throughput.width,throughput.height);
  const w = throughput.width, h = throughput.height;
  tctx.beginPath();
  tctx.moveTo(0,h - tdata[0]);
  for(let i=1;i<tdata.length;i++){
    tctx.lineTo((i/(tdata.length-1))*w, h - tdata[i]);
  }
  tctx.lineWidth=2;
  const g = tctx.createLinearGradient(0,0,w,0);
  g.addColorStop(0,'#7df9ff'); g.addColorStop(1,'#9b59ff');
  tctx.strokeStyle=g;
  tctx.stroke();
}

// add a line to terminal
function addLine(text, klass='line'){
  const div=document.createElement('div');
  div.className = klass;
  div.textContent = '['+now()+'] ' + text;
  terminal.appendChild(div);
  terminal.scrollTop = terminal.scrollHeight;
  lineCount++;
  if(lineCount>800){ // keep terminal bounded for performance
    terminal.removeChild(terminal.firstChild);
    lineCount--;
  }
}

// simulated streams
const patterns = [
  ()=> 'AUTH attempt ' + hex(12) + ' -> ' + ip(),
  ()=> 'CRACK status ' + (rnd(1000000)) + ' guesses/s',
  ()=> 'OPEN SOCKET ' + ip() + ':'+ (1024+rnd(54000)),
  ()=> 'WARN: buffer overflow at ' + hex(6),
  ()=> 'INFO: module loaded ' + hex(8),
  ()=> 'TRACE: ' + hex(24),
  ()=> 'ALERT: firewall rule ' + hex(6),
  ()=> 'PASSWORD: ' + hex(10) + ' *masked*',
  ()=> 'ACCESS GRANTED token ' + hex(20),
  ()=> 'ACCESS DENIED token ' + hex(16)
];

// main loop
function tick(){
  if(!running || document.hidden) return;
  // push multiple lines each tick according to speed
  const count = Math.max(1, Math.floor(200/speed));
  for(let i=0;i<count;i++){
    const p = patterns[rnd(patterns.length)]();
    // occasionally add colourful warnings
    if(p.startsWith('WARN') || p.startsWith('ALERT') || p.startsWith('CRACK')){
      addLine(p, 'line warning');
    } else if(p.startsWith('ACCESS GRANTED')){
      addLine(p, 'line warn3');
    } else if(p.startsWith('ACCESS DENIED')){
      addLine(p, 'line warn2');
    } else {
      const cls = ['','warn2','warn3'][rnd(3)];
      addLine(p, 'line ' + cls);
    }
  }

  // update resources randomly
  resources.forEach(r=>{
    r.val += rnd(11)-5;
    if(r.val<2) r.val=2;
    if(r.val>98) r.val=98;
  });
  renderBars();

  // throughput data push
  tdata.shift();
  tdata.push(20 + rnd(80));
  drawThroughput();

  // flash alerts occasionally
  if(rnd(100) > 96){
    const a=document.createElement('div');
    a.className='alert red'; a.textContent='INTRUSION DETECTED ' + hex(6).toUpperCase();
    alertsEl.prepend(a);
    setTimeout(()=>{ a.remove(); }, 8000);
  }
}

// typing demo - simulated password cracking typing
function simulateTyping(text, el, speedMs=40, cb){
  el.textContent = '';
  let i=0;
  function step(){
    if(i<text.length){
      el.textContent += text[i++];
      setTimeout(step, speedMs);
    } else if(cb) cb();
  }
  step();
}

// interactive buttons
btnPause.addEventListener('click', ()=>{
  running = !running;
  btnPause.textContent = running ? 'Pause' : 'Resume';
});
btnClear.addEventListener('click', ()=>{
  terminal.innerHTML=''; lineCount=0;
});

// speed range
speedRange.addEventListener('input', e=>{
  speed = parseInt(e.target.value,10);
});

// launch main interval
let loop = setInterval(tick, 200);

// add a centre "never ending code" stream using setInterval to append hex floods
setInterval(()=>{
  if(!running || document.hidden) return;
  const flood = 'CODE: ' + Array.from({length: rnd(6)+6}).map(()=>hex(8)).join(' ');
  addLine(flood);
}, 850);

// initial flourish
addLine('Initialising modules...', '');
addLine('Loading visualiser...', '');
addLine('Attaching to simulation bus...', '');
addLine('Welcome to HackerDash by SWC - Simulation only. No real instructions provided.', 'line warn3');

// ensure accessibility: create a hidden 'typing demo' entry appended now and then
setInterval(()=>{
  if(!running || document.hidden) return;
  const demo = document.createElement('div');
  demo.className='line';
  const password = 'password123'; // intentionally trivial and non-sensitive content
  demo.textContent = '['+now()+'] TYPING: ';
  terminal.appendChild(demo);
  simulateTyping('SimulatedCrack:'+hex(6), demo, 40, ()=>{ /* noop */ });
  terminal.scrollTop = terminal.scrollHeight;
}, 4200);

// small onboarding guide in terminal
addLine('Tip: Use Pause to freeze streams. Adjust Speed to control generation rate.', 'line');
