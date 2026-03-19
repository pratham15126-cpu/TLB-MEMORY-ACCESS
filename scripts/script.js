/* ═══════════════════════════════════════════════════════════
   JAVASCRIPT ENGINE
═══════════════════════════════════════════════════════════ */

/* ────────────────────────────────────────
   CURSOR TRAIL
──────────────────────────────────────── */
const cursor = document.getElementById('cursor');
const cursorRing = document.getElementById('cursor-ring');
let mx=0,my=0,rx=0,ry=0,trailTimer=0;

document.addEventListener('mousemove',e=>{
  mx=e.clientX; my=e.clientY;
  cursor.style.left=mx+'px'; cursor.style.top=my+'px';

  // Trail dots
  clearTimeout(trailTimer);
  const dot=document.createElement('div');
  dot.className='trail-dot';
  dot.style.cssText=`left:${mx}px;top:${my}px;width:4px;height:4px;background:rgba(129,140,248,0.5);box-shadow:0 0 8px rgba(129,140,248,.4)`;
  document.body.appendChild(dot);
  setTimeout(()=>dot.remove(),600);
});

// Ring follows with lag
function animRing(){
  rx+=(mx-rx)*.1; ry+=(my-ry)*.1;
  cursorRing.style.left=rx+'px'; cursorRing.style.top=ry+'px';
  requestAnimationFrame(animRing);
}
animRing();

// Hover effect
document.querySelectorAll('button,a,.tilt-card').forEach(el=>{
  el.addEventListener('mouseenter',()=>cursor.classList.add('cursor-hover'));
  el.addEventListener('mouseleave',()=>cursor.classList.remove('cursor-hover'));
});

/* ────────────────────────────────────────
   HERO NEURAL NETWORK
──────────────────────────────────────── */
(function(){
  const c=document.getElementById('hero-canvas');
  const ctx=c.getContext('2d');
  let W,H,nodes=[],mouseX=W/2,mouseY=H/2;

  const COLS=['#22d3ee','#818cf8','#34d399','#fbbf24','#f97316'];

  function resize(){
    W=c.width=window.innerWidth;
    H=c.height=window.innerHeight;
    initNodes();
  }
  function initNodes(){
    nodes=[];
    const n=Math.floor(W*H/8000);
    for(let i=0;i<n;i++) nodes.push({
      x:Math.random()*W, y:Math.random()*H,
      vx:(Math.random()-.5)*.4, vy:(Math.random()-.5)*.4,
      r:Math.random()*2+1,
      color:COLS[Math.floor(Math.random()*COLS.length)],
      pulse:Math.random()*Math.PI*2,
      pulseSpeed:.02+Math.random()*.02
    });
  }
  function draw(t){
    ctx.clearRect(0,0,W,H);
    nodes.forEach(n=>{
      n.x+=n.vx; n.y+=n.vy; n.pulse+=n.pulseSpeed;
      if(n.x<0)n.x=W; if(n.x>W)n.x=0;
      if(n.y<0)n.y=H; if(n.y>H)n.y=0;
      // Mouse repulsion
      const dx=n.x-mouseX,dy=n.y-mouseY,d=Math.sqrt(dx*dx+dy*dy);
      if(d<100){const f=(100-d)/100*0.8;n.vx+=dx/d*f*0.3;n.vy+=dy/d*f*0.3;}
      n.vx*=.995; n.vy*=.995;
    });
    // Draw connections
    for(let i=0;i<nodes.length;i++){
      for(let j=i+1;j<nodes.length;j++){
        const dx=nodes[i].x-nodes[j].x,dy=nodes[i].y-nodes[j].y;
        const d=Math.sqrt(dx*dx+dy*dy);
        if(d<140){
          const a=(1-d/140)*.3;
          ctx.beginPath();
          ctx.moveTo(nodes[i].x,nodes[i].y);
          ctx.lineTo(nodes[j].x,nodes[j].y);
          ctx.strokeStyle=`rgba(129,140,248,${a})`;
          ctx.lineWidth=.8;
          ctx.stroke();
        }
      }
    }
    // Draw nodes
    nodes.forEach(n=>{
      const o=.4+Math.sin(n.pulse)*.3;
      ctx.beginPath();
      ctx.arc(n.x,n.y,n.r,0,Math.PI*2);
      ctx.fillStyle=n.color.replace(')',`,${o})`).replace('rgb','rgba').replace('#','rgba(').replace(/(rgba\([^)]+\))/,'$1');
      // simpler approach:
      ctx.fillStyle=hexToRgba(n.color,o);
      ctx.shadowBlur=8; ctx.shadowColor=n.color;
      ctx.fill();
      ctx.shadowBlur=0;
    });
    requestAnimationFrame(draw);
  }
  function hexToRgba(hex,a){
    const r=parseInt(hex.slice(1,3),16),g=parseInt(hex.slice(3,5),16),b=parseInt(hex.slice(5,7),16);
    return `rgba(${r},${g},${b},${a})`;
  }
  window.addEventListener('resize',resize);
  document.addEventListener('mousemove',e=>{mouseX=e.clientX;mouseY=e.clientY});
  resize(); draw(0);

  // Parallax tilt on hero content
  const heroContent=document.getElementById('hero-content');
  document.addEventListener('mousemove',e=>{
    const cx=window.innerWidth/2,cy=window.innerHeight/2;
    const rx=(e.clientY-cy)/cy*6, ry=(e.clientX-cx)/cx*-6;
    heroContent.style.transform=`rotateX(${rx}deg) rotateY(${ry}deg)`;
  });
})();

/* ────────────────────────────────────────
   INTERSECTION OBSERVER — scroll reveals
──────────────────────────────────────── */
const revealItems=document.querySelectorAll('[data-reveal]');
const io=new IntersectionObserver((entries)=>{
  entries.forEach(e=>{
    if(e.isIntersecting) e.target.classList.add('show');
  });
},{threshold:.15});
revealItems.forEach(el=>io.observe(el));

// Section-level reveals
const s1io=new IntersectionObserver(entries=>{
  entries.forEach(e=>{
    if(e.isIntersecting){
      document.getElementById('cpu-alone-card')?.classList.add('show');
      document.getElementById('cost-list')?.classList.add('show');
    }
  });
},{threshold:.2});
s1io.observe(document.getElementById('s1'));

const s2io=new IntersectionObserver(entries=>{
  entries.forEach(e=>{
    if(e.isIntersecting){
      document.getElementById('tlb-appear-card')?.classList.add('show');
      document.getElementById('flow-demo-arrow')?.classList.add('show');
    }
  });
},{threshold:.2});
s2io.observe(document.getElementById('s2'));

const s3io=new IntersectionObserver(entries=>{
  entries.forEach(e=>{
    if(e.isIntersecting){
      // Panels are always visible (no opacity:0 transition), just start canvas animations
      startRealityCanvases();
    }
  });
},{threshold:.1});
s3io.observe(document.getElementById('s3'));

const s4io=new IntersectionObserver(entries=>{
  entries.forEach(e=>{
    if(e.isIntersecting){
      document.querySelectorAll('.perf-bar-item').forEach((b,i)=>{
        setTimeout(()=>{ b.classList.add('show'); },i*150);
      });
      // Show contrib chart
      const cc=document.getElementById('s4-contrib-chart');
      if(cc) { setTimeout(()=>{ cc.style.opacity='1'; },400); }
      // Trigger globalRecalc to populate bar widths and labels dynamically
      setTimeout(()=>{
        if(typeof globalRecalc === 'function') globalRecalc();
        document.getElementById('formula-reveal')&&(document.getElementById('formula-reveal').style.opacity='1');
      },300);
    }
  });
},{threshold:.2});
s4io.observe(document.getElementById('s4'));

/* ────────────────────────────────────────
   REALITY CANVASES (Section 3)
──────────────────────────────────────── */
function startRealityCanvases(){
  setupRealityCanvas('reality-canvas-hit',true);
  setupRealityCanvas('reality-canvas-miss',false);
}

function setupRealityCanvas(id,isHit){
  const el=document.getElementById(id);
  if(!el||el._started)return;
  el._started=true;
  const ctx=el.getContext('2d');
  let W,H;
  function resize(){W=el.width=el.offsetWidth;H=el.height=el.offsetHeight;}
  resize();

  const nodes=isHit?
    [{x:.15,y:.5,icon:'🖥️',label:'CPU',color:'#22d3ee'},{x:.5,y:.5,icon:'⚡',label:'TLB',color:'#fbbf24'},{x:.85,y:.5,icon:'💾',label:'MEM',color:'#34d399'}]:
    [{x:.1,y:.5,icon:'🖥️',label:'CPU',color:'#22d3ee'},{x:.37,y:.5,icon:'⚡',label:'TLB',color:'#fbbf24'},{x:.65,y:.5,icon:'📋',label:'PT',color:'#f97316'},{x:.92,y:.5,icon:'💾',label:'MEM',color:'#34d399'}];

  const pColor=isHit?'#10b981':'#ef4444';
  const pSpeed=isHit?.018:.009;
  const particles=[];
  let animT=0;

  function spawnParticle(){
    if(nodes.length<2)return;
    for(let i=0;i<nodes.length-1;i++){
      particles.push({seg:i,t:0,speed:pSpeed+(Math.random()-.5)*.004});
    }
  }
  setInterval(spawnParticle, isHit?400:700);
  spawnParticle();

  function drawNode(n){
    const x=n.x*W,y=n.y*H,r=28;
    ctx.beginPath();
    ctx.arc(x,y,r,0,Math.PI*2);
    const grad=ctx.createRadialGradient(x,y,0,x,y,r);
    grad.addColorStop(0,n.color+'22');
    grad.addColorStop(1,n.color+'08');
    ctx.fillStyle=grad;
    ctx.fill();
    ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);
    ctx.strokeStyle=n.color+'55';ctx.lineWidth=1.5;ctx.stroke();
    ctx.font='18px serif';ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.fillText(n.icon,x,y-2);
    ctx.font='bold 9px "JetBrains Mono",monospace';
    ctx.fillStyle=n.color;
    ctx.fillText(n.label,x,y+20);
  }

  function drawLine(a,b,alpha){
    ctx.beginPath();ctx.moveTo(a.x*W,a.y*H);ctx.lineTo(b.x*W,b.y*H);
    ctx.strokeStyle=`rgba(255,255,255,${alpha*.08})`;ctx.lineWidth=1.5;ctx.stroke();
  }

  function drawParticle(p){
    if(p.seg>=nodes.length-1)return;
    const a=nodes[p.seg],b=nodes[p.seg+1];
    const x=a.x*W+(b.x-a.x)*W*p.t;
    const y=a.y*H+(b.y-a.y)*H*p.t;
    const trail=6;
    for(let i=trail;i>=0;i--){
      const pt_=p.t-(i*.008);
      if(pt_<0)continue;
      const tx2=a.x*W+(b.x-a.x)*W*pt_;
      const ty2=a.y*H+(b.y-a.y)*H*pt_;
      const ta=(1-i/trail)*.8;
      ctx.beginPath();ctx.arc(tx2,ty2,3-i*.3,0,Math.PI*2);
      ctx.fillStyle=pColor.replace(')',`,${ta})`).replace('#','rgba(').replace(/(rgba\([^)]+\))/,'$1');
      ctx.fillStyle=hexRgba(pColor,ta);
      ctx.shadowBlur=8;ctx.shadowColor=pColor;ctx.fill();ctx.shadowBlur=0;
    }
  }

  function hexRgba(h,a){
    const r2=parseInt(h.slice(1,3),16),g2=parseInt(h.slice(3,5),16),b2=parseInt(h.slice(5,7),16);
    return `rgba(${r2},${g2},${b2},${a})`;
  }

  function frame(){
    ctx.clearRect(0,0,W,H);
    for(let i=0;i<nodes.length-1;i++) drawLine(nodes[i],nodes[i+1],1);
    particles.forEach((p,i)=>{
      p.t+=p.speed;
      if(p.t>1){
        if(p.seg<nodes.length-2){p.seg++;p.t=0;}
        else particles.splice(i,1);
      }
    });
    particles.forEach(p=>drawParticle(p));
    nodes.forEach(n=>drawNode(n));
    requestAnimationFrame(frame);
  }
  frame();
  // Note: hit-time-display / miss-time-display removed from HTML — no update needed
}

/* ═══════════════════════════════════════════════════════════
   SVG PATH-BASED PARTICLE SYSTEM
   Replaces canvas-based sim pipeline with animated SVG paths
═══════════════════════════════════════════════════════════ */


/* ═══════════════════════════════════════════════════════════
   SVG PATH-BASED PARTICLE SYSTEM
   Replaces canvas-based sim pipeline with animated SVG paths
═══════════════════════════════════════════════════════════ */

/* ── Path definitions (SVG coordinate space 780×220) ──
   CPU center: (80,110)  TLB center: (280,110)
   PT center: (475,160)  MEM center: (700,110)
*/
const SVG_PATHS = {
  'cpu-tlb': { d:'M 80,110 C 140,110 180,110 250,110', color:'#22d3ee', len:0 },
  'tlb-mem': { d:'M 310,110 C 390,110 450,75 530,72 C 610,69 640,72 670,110', color:'#10b981', len:0 },
  'tlb-pt':  { d:'M 280,140 C 290,165 340,165 415,165', color:'#ef4444', len:0 },
  'pt-mem':  { d:'M 535,160 C 570,155 595,140 630,125 C 655,115 665,110 670,110', color:'#f97316', len:0 },
};

// Pre-compute path lengths for accurate point-along-path
(function precomputeLengths(){
  const svg = document.getElementById('sim-svg');
  if(!svg) return;
  // Build a temp path for each, measure, discard
  Object.entries(SVG_PATHS).forEach(([key,p])=>{
    const el = document.createElementNS('http://www.w3.org/2000/svg','path');
    el.setAttribute('d', p.d);
    svg.appendChild(el);
    p.len = el.getTotalLength();
    svg.removeChild(el);
  });
})();

/* Active state */
let simActive = new Set();
/* SVG Particle system */
let svgParticles = [];
let svgRafId = null;
let svgActivePaths = new Set();

function getSvgPath(key){ return document.querySelector(`#path-${key.replace('-','-')}-glow`) ||
  document.querySelector(`[id="path-${key}-glow"]`); }

/* Activate / deactivate a path (glow + dash) */
function activateSvgPath(key, on){
  const glowEl = document.getElementById(`path-${key}-glow`);
  const dashEl = document.getElementById(`dash-${key}`);
  if(on){
    svgActivePaths.add(key);
    if(glowEl){
      glowEl.style.transition = 'opacity 0.3s';
      glowEl.style.opacity = '0.35';
    }
    if(dashEl) dashEl.classList.add('active');
  } else {
    svgActivePaths.delete(key);
    if(glowEl){
      glowEl.style.transition = 'opacity 0.6s';
      glowEl.style.opacity = '0';
    }
    if(dashEl) dashEl.classList.remove('active');
  }
}

/* Activate node glow */
function activateSvgNode(id, on){
  const ring = document.getElementById(`ring-${id}`);
  const bg   = document.getElementById(`bg-${id}`);
  const nodeColors = {cpu:'#22d3ee',tlb:'#fbbf24',pt:'#f97316',mem:'#34d399'};
  const col = nodeColors[id];
  if(ring){
    ring.style.stroke = col;
    ring.style.transition = on ? 'opacity 0.2s' : 'opacity 0.6s';
    ring.classList.toggle('active', on);
  }
  if(bg){
    bg.style.transition = on ? 'all 0.25s' : 'all 0.6s';
    bg.setAttribute('fill', on ? `${col}22` : `${col}08`);
    bg.setAttribute('stroke', col);
    bg.setAttribute('stroke-opacity', on ? '1' : '0.3');
    bg.style.filter = on ? `drop-shadow(0 0 10px ${col})` : '';
  }
}

/* Flash a node briefly */
function pulseNode(id){
  activateSvgNode(id, true);
  setTimeout(()=>activateSvgNode(id, false), 600);
}

/* Reset all paths and nodes */
function resetSvgPipeline(){
  ['cpu','tlb','pt','mem'].forEach(id=>activateSvgNode(id,false));
  ['cpu-tlb','tlb-mem','tlb-pt','pt-mem'].forEach(k=>activateSvgPath(k,false));
  const badge = document.getElementById('decision-badge');
  if(badge) badge.style.opacity='0';
  const overlay = document.getElementById('emat-svg-overlay');
  if(overlay) overlay.style.opacity='0';
  const strip = document.getElementById('emat-formula-strip');
  if(strip) strip.style.display='none';
  ['emat-hit-label','emat-miss-label','emat-total-label'].forEach(id=>{
    const el=document.getElementById(id); if(el) el.style.opacity='0';
  });
  document.getElementById('label-hit-time').classList.remove('show');
  document.getElementById('label-miss-time').classList.remove('show');
  // Clear all particles
  svgParticles = [];
  const layer = document.getElementById('sim-particle-layer');
  if(layer) layer.innerHTML='';
}

/* Spawn SVG particles along a named path */
function spawnSimParticle(pathKey, count=3, burstDelay=120){
  const pathDef = SVG_PATHS[pathKey];
  if(!pathDef) return;
  const color = pathDef.color;

  for(let i=0; i<count; i++){
    setTimeout(()=>{
      const pId = 'p_'+(Math.random()*1e9|0);
      // Create SVG group: glow + core circle
      const layer = document.getElementById('sim-particle-layer');
      const g = document.createElementNS('http://www.w3.org/2000/svg','g');
      g.id = pId;
      // Outer glow circle
      const glow = document.createElementNS('http://www.w3.org/2000/svg','circle');
      glow.setAttribute('r','7');
      glow.setAttribute('fill', color);
      glow.setAttribute('opacity','0.25');
      glow.setAttribute('filter','url(#glow-strong)');
      // Core circle
      const core = document.createElementNS('http://www.w3.org/2000/svg','circle');
      core.setAttribute('r','3.5');
      core.setAttribute('fill', color);
      core.setAttribute('filter','url(#glow-hit)');
      // Trail circles (3 trailing dots)
      const trails = [];
      for(let ti=0; ti<4; ti++){
        const tc = document.createElementNS('http://www.w3.org/2000/svg','circle');
        tc.setAttribute('r', String(3 - ti*0.55));
        tc.setAttribute('fill', color);
        tc.setAttribute('opacity', String((0.55 - ti*0.13)));
        trails.push(tc);
        g.appendChild(tc);
      }
      g.appendChild(glow);
      g.appendChild(core);
      layer.appendChild(g);

      svgParticles.push({
        id: pId,
        pathKey,
        d: pathDef.d,
        len: pathDef.len,
        t: 0,
        speed: 0.012 + (Math.random()-0.5)*0.003,
        color,
        gEl: glow,
        cEl: core,
        tEls: trails,
        gEl2: g,
        done: false,
        trailHistory: [],
      });
    }, i * burstDelay);
  }
}

/* rAF loop for SVG particles */
function svgParticleLoop(){
  svgRafId = requestAnimationFrame(svgParticleLoop);

  const toRemove = [];
  svgParticles.forEach(p=>{
    if(p.done){ toRemove.push(p); return; }

    p.t += p.speed;
    const tClamped = Math.min(p.t, 1);

    // Get position along path
    const pos = getPointOnPath(p.d, p.len, tClamped);
    if(!pos){ p.done=true; return; }

    // Record trail history
    p.trailHistory.push({x:pos.x, y:pos.y});
    if(p.trailHistory.length > 5) p.trailHistory.shift();

    // Position core + glow
    p.cEl.setAttribute('cx', pos.x);
    p.cEl.setAttribute('cy', pos.y);
    p.gEl.setAttribute('cx', pos.x);
    p.gEl.setAttribute('cy', pos.y);

    // Position trailing dots
    p.tEls.forEach((tel, ti)=>{
      const histIdx = Math.max(0, p.trailHistory.length - 2 - ti);
      const hp = p.trailHistory[histIdx];
      if(hp){
        tel.setAttribute('cx', hp.x);
        tel.setAttribute('cy', hp.y);
        tel.setAttribute('opacity', String(0.5 - ti*0.12));
      }
    });

    // Fade out near end
    if(p.t > 0.85){
      const fade = 1 - (p.t - 0.85) / 0.15;
      p.cEl.setAttribute('opacity', String(Math.max(0,fade)));
      p.gEl.setAttribute('opacity', String(Math.max(0,fade*0.25)));
    }

    if(p.t >= 1){ p.done = true; }
  });

  // Clean up done particles
  toRemove.forEach(p=>{
    const el = document.getElementById(p.id);
    if(el) el.remove();
  });
  svgParticles = svgParticles.filter(p=>!p.done);
}

/* Evaluate a point at fraction t along an SVG path string */
function getPointOnPath(d, len, t){
  // Use a cached/shared temp path element
  if(!getPointOnPath._el){
    getPointOnPath._el = document.createElementNS('http://www.w3.org/2000/svg','path');
    const svg = document.getElementById('sim-svg');
    if(svg){ svg.appendChild(getPointOnPath._el); getPointOnPath._el.style.display='none'; }
  }
  const el = getPointOnPath._el;
  if(el._lastD !== d){ el.setAttribute('d', d); el._lastD = d; }
  try {
    const actualLen = len || el.getTotalLength();
    return el.getPointAtLength(actualLen * t);
  } catch(e){ return null; }
}

/* Start the rAF loop once */
svgParticleLoop();

/* Show decision badge */
function showDecisionBadge(isHit){
  const badge = document.getElementById('decision-badge');
  const text  = document.getElementById('decision-text');
  if(!badge||!text) return;
  text.textContent = isHit ? '✅ TLB HIT' : '❌ TLB MISS';
  text.setAttribute('fill', isHit ? '#10b981' : '#ef4444');
  badge.style.opacity = '1';
  // Update rect border color
  const rect = badge.querySelector('rect');
  if(rect) rect.setAttribute('stroke', isHit ? 'rgba(16,185,129,0.3)' : 'rgba(239,68,68,0.3)');
}

/* Show EMAT formula overlay in SVG strip */
function showEmatStrip(isHit, hr, tlbt, memt){
  const hitT  = tlbt + memt;
  const missT = tlbt + 2*memt;
  const emat  = hr*hitT + (1-hr)*missT;
  const strip = document.getElementById('emat-formula-strip');
  if(!strip) return;
  strip.style.display = 'block';
  // Hit bar width proportional
  const hitPct  = (hr * hitT  / (hr*hitT+(1-hr)*missT) * 100).toFixed(1);
  const missPct = ((1-hr) * missT / (hr*hitT+(1-hr)*missT) * 100).toFixed(1);
  document.getElementById('emat-bar-hit').style.width  = hitPct+'%';
  document.getElementById('emat-bar-miss').style.width = missPct+'%';
  document.getElementById('emat-hit-val').textContent  = hitT;
  document.getElementById('emat-miss-val').textContent = missT;
  document.getElementById('emat-total-val').textContent = emat.toFixed(1);
  setTimeout(()=>{ document.getElementById('emat-hit-label').style.opacity='1'; }, 100);
  setTimeout(()=>{ document.getElementById('emat-miss-label').style.opacity='1'; }, 250);
  setTimeout(()=>{ document.getElementById('emat-total-label').style.opacity='1'; }, 450);
  // Path time labels on SVG — show actual computed values since these come from user params
  const hlabel = document.getElementById('label-hit-time');
  const mlabel = document.getElementById('label-miss-time');
  if(hlabel){ hlabel.textContent = `⚡ FAST · ${hitT}ns`; hlabel.classList.add('show'); }
  if(mlabel){ mlabel.textContent = `🐢 SLOW · ${missT}ns`; mlabel.classList.add('show'); }
}

/* ────────────────────────────────────────
   SIMULATOR LOGIC
──────────────────────────────────────── */
const simState={total:0,hits:0,misses:0,running:false,stepMode:false,speed:'norm'};
// SVG particle system is initialized above (svgParticles, svgActivePaths)
const speedMap={slow:2,norm:1,fast:.3};

function hrSync(v){
  document.getElementById('hr-val').textContent=parseFloat(v).toFixed(2);
  globalRecalc();
}

/* ────────────────────────────────────────
   GLOBAL RECALCULATE — updates bar widths and dynamic values
   whenever h, t, or m inputs change
──────────────────────────────────────── */
function globalRecalc(){
  const h  = parseFloat(document.getElementById('sl-hr').value)  || 0.85;
  const t  = parseFloat(document.getElementById('inp-tlb').value) || 5;
  const m  = parseFloat(document.getElementById('inp-mem').value) || 100;

  const hitT   = t + m;
  const missT  = t + 2 * m;
  const emat   = h * hitT + (1 - h) * missT;
  const speedup = missT / emat;

  // ── Live Preview Panel (simulator controls) — keeps numbers, user-facing tool ──
  function setLiveNum(id, val, suffix='ns') {
    const el = document.getElementById(id);
    if (!el) return;
    el.innerHTML = Math.round(val) + `<span style="font-size:11px;opacity:.6">${suffix}</span>`;
  }
  setLiveNum('lp-hit',  hitT);
  setLiveNum('lp-miss', missT);
  setLiveNum('lp-emat', emat);
  const lpBar = document.getElementById('lp-bar');
  if (lpBar) lpBar.style.width = Math.min((emat / missT) * 100, 95) + '%';
  const lpFormula = document.getElementById('lp-formula');
  if (lpFormula) lpFormula.textContent =
    `EMAT = ${h.toFixed(2)}×(${t}+${m}) + ${(1-h).toFixed(2)}×(${t}+${2*m})`;

  // ── Section 4: EMAT label + speedup ratio (ratio is meaningful context, not raw ns) ──
  const pnameEmat = document.getElementById('pname-emat');
  if (pnameEmat) pnameEmat.textContent = `EMAT (h=${h.toFixed(2)})`;
  const spEl = document.getElementById('pval-speedup');
  if (spEl) spEl.textContent = `↑ ${speedup.toFixed(2)}× faster`;

  // ── Section 4: bar widths only (proportional, no ns labels) ──
  setTimeout(() => {
    const fHit  = document.getElementById('pfill-hit');
    const fMiss = document.getElementById('pfill-miss');
    const fEmat = document.getElementById('pfill-emat');
    const fSpd  = document.getElementById('speedup-bar');
    if (fHit)  fHit.style.width  = `${(hitT  / missT * 92).toFixed(1)}%`;
    if (fMiss) fMiss.style.width = `92%`;
    if (fEmat) fEmat.style.width = `${(emat  / missT * 92).toFixed(1)}%`;
    if (fSpd)  fSpd.style.width  = `${Math.min((speedup - 1) * 40, 90).toFixed(1)}%`;
  }, 200);

  // ── Concept Guide Card: HIT vs MISS (educational detail section — exact values OK) ──
  const ghc = document.getElementById('guide-hit-calc');
  const ghv = document.getElementById('guide-hit-val');
  const gmc = document.getElementById('guide-miss-calc');
  const gmv = document.getElementById('guide-miss-val');
  const gee = document.getElementById('guide-emat-example');
  if (ghc) ghc.textContent = `${t} + ${m}`;
  if (ghv) { ghv.textContent = `${hitT} ns`; animFlash(ghv); }
  if (gmc) gmc.textContent = `${t} + ${2*m}`;
  if (gmv) { gmv.textContent = `${missT} ns`; animFlash(gmv); }
  if (gee) gee.innerHTML =
    `At h=${h.toFixed(2)}, t=${t}ns, m=${m}ns → <strong style="color:var(--ind)" id="guide-emat-val">EMAT ≈ ${emat.toFixed(1)} ns</strong>`;

  // ── Section 4 contribution split chart ──
  const hitContrib  = (h * hitT) / (h * hitT + (1 - h) * missT) * 100;
  const missContrib = 100 - hitContrib;
  setTimeout(() => {
    const bHit  = document.getElementById('s4-bar-hit-contrib');
    const bMiss = document.getElementById('s4-bar-miss-contrib');
    const pHit  = document.getElementById('s4-hit-pct');
    const pMiss = document.getElementById('s4-miss-pct');
    if (bHit)  bHit.style.width  = hitContrib.toFixed(1) + '%';
    if (bMiss) bMiss.style.width = missContrib.toFixed(1) + '%';
    // Qualitative labels inside bars only
    if (pHit)  pHit.textContent  = hitContrib > 18 ? 'HITs' : '';
    if (pMiss) pMiss.textContent = missContrib > 18 ? 'MISSes' : '';
  }, 250);

  // ── Section 3 speed bars — proportional widths, no ns values ──
  const hitFill  = document.getElementById('hit-speed-fill');
  const missFill = document.getElementById('miss-speed-fill');
  if (hitFill)  hitFill.style.width  = `${(hitT / missT * 100).toFixed(1)}%`;
  if (missFill) missFill.style.width = `100%`;
}

/* Quick flash animation for value updates */
function animFlash(el) {
  el.style.transition = 'transform .15s, opacity .15s';
  el.style.transform = 'scale(1.15)';
  el.style.opacity   = '0.6';
  setTimeout(() => {
    el.style.transform = 'scale(1)';
    el.style.opacity   = '1';
  }, 150);
}

/* Run recalc once on page load to seed all values */
document.addEventListener('DOMContentLoaded', () => { globalRecalc(); });
// Also run immediately in case DOMContentLoaded already fired
setTimeout(globalRecalc, 100);
function setSimSpeed(s,btn){
  simState.speed=s;
  document.querySelectorAll('.speed-btn').forEach(b=>b.classList.remove('on'));
  btn.classList.add('on');
}
function toggleStep(){
  simState.stepMode=!simState.stepMode;
  document.getElementById('step-sw').classList.toggle('on',simState.stepMode);
}

function simDelay(ms){return new Promise(r=>setTimeout(r,ms*speedMap[simState.speed]));}

function animNum(el,from,to,dur=500,suffix='',dec=0){
  const start=performance.now();
  return new Promise(res=>{
    function tick(now){
      const t=Math.min((now-start)/dur,1);
      const ease=1-Math.pow(1-t,3);
      const v=from+(to-from)*ease;
      el.textContent=(dec?v.toFixed(dec):Math.round(v))+suffix;
      if(t<1)requestAnimationFrame(tick);else res();
    }
    requestAnimationFrame(tick);
  });
}

function updateStats(isHit){
  const s=simState;
  const prevT=s.total-1,prevH=s.hits-(isHit?1:0),prevM=s.misses-(isHit?0:1);
  const pct=Math.round(s.hits/s.total*100);
  const prevP=prevT?Math.round(prevH/prevT*100):0;
  animNum(document.getElementById('st-total'),prevT,s.total,400);
  animNum(document.getElementById('st-hits'),prevH,s.hits,400);
  animNum(document.getElementById('st-misses'),prevM,s.misses,400);
  animNum(document.getElementById('st-pct'),prevP,pct,500,'%');
  document.querySelectorAll('.stat-glass').forEach((el,i)=>{
    el.classList.remove('pulse-hit','pulse-miss');
    void el.offsetWidth;
    setTimeout(()=>el.classList.add(isHit?'pulse-hit':'pulse-miss'),i*60);
  });
}

function clearLog(){
  const l=document.getElementById('sim-log');
  l.innerHTML='';l.style.display='none';
}
function addLog(msg,em=false){
  const l=document.getElementById('sim-log');
  l.style.display='block';
  const d=document.createElement('div');d.className='log-entry';
  const now=new Date();
  const ts=`${String(now.getMinutes()).padStart(2,'0')}:${String(now.getSeconds()).padStart(2,'0')}`;
  d.innerHTML=`<span class="log-t">${ts}</span><span class="log-m${em?' bold':''}">${msg}</span>`;
  l.appendChild(d);
  setTimeout(()=>d.classList.add('vis'),20);
  l.scrollTop=l.scrollHeight;
}

function showSimOutcome(isHit,roll,tlbt,memt){
  const wrap=document.getElementById('sim-outcome-wrap');
  wrap.style.display='block';
  wrap.innerHTML=`
    <div class="sim-outcome ${isHit?'hit':'miss'} slide-up">
      <div class="outcome-ico">${isHit?'✅':'❌'}</div>
      <div>
        <div class="oc-label">Simulation Result</div>
        <div class="oc-val">${isHit?'TLB HIT':'TLB MISS'}</div>
        <div class="oc-sub">${isHit?`Fast path · ${tlbt+memt}ns total`:`Slow path · ${tlbt+2*memt}ns total`}</div>
      </div>
      <div class="oc-roll">
        <div class="oc-roll-label">Random Roll</div>
        <div class="oc-roll-val" style="color:${isHit?'var(--hit)':'var(--miss)'}">${roll.toFixed(3)}</div>
      </div>
    </div>`;
}

function showSimEmat(isHit,hr,tlbt,memt){
  const emat=hr*(tlbt+memt)+(1-hr)*(tlbt+2*memt);
  const wrap=document.getElementById('sim-emat-wrap');
  wrap.style.display='block';
  wrap.innerHTML=`
    <div class="emat-glass slide-up">
      <div class="eg-label">Effective Memory Access Time</div>
      <div class="eg-val" id="eg-val-anim">0<span>ns</span></div>
      <div class="eg-formula">
        h·(t+m) + (1−h)·(t+2m)<br>
        = ${hr}·(${tlbt}+${memt}) + ${(1-hr).toFixed(2)}·(${tlbt}+${2*memt})<br>
        = ${(hr*(tlbt+memt)).toFixed(2)} + ${((1-hr)*(tlbt+2*memt)).toFixed(2)}
      </div>
      <div class="eg-bar"><div class="eg-bar-track"><div class="eg-bar-fill" id="eg-bar-anim"></div></div></div>
    </div>`;
  const evEl=document.getElementById('eg-val-anim');
  if(evEl){
    animNum(evEl,0,emat,900,' ns',2).then(()=>{evEl.innerHTML=emat.toFixed(2)+'<span>ns</span>';});
  }
  const maxT=tlbt+2*memt;
  setTimeout(()=>{
    const bf=document.getElementById('eg-bar-anim');
    if(bf)bf.style.width=`${Math.min((emat/maxT)*90,92)}%`;
    // Propagate fresh values everywhere
    if(typeof globalRecalc==='function') globalRecalc();
  },200);
}

function showSimCompare(isHit,hr,tlbt,memt){
  const emat=hr*(tlbt+memt)+(1-hr)*(tlbt+2*memt);
  const hitT=tlbt+memt,missT=tlbt+2*memt;
  const thisT=isHit?hitT:missT;
  const wrap=document.getElementById('sim-compare-wrap');
  wrap.style.display='block';
  const rows=[
    {label:'HIT path',val:hitT,max:missT,color:'var(--hit)'},
    {label:'MISS path',val:missT,max:missT,color:'var(--miss)'},
    {label:'EMAT',val:emat,max:missT,color:'var(--ind)'},
    {label:'This run',val:thisT,max:missT,color:isHit?'var(--hit)':'var(--miss)'},
  ];
  wrap.innerHTML=`
    <div class="sim-compare slide-up">
      <div class="cmp-title">Path Comparison</div>
      ${rows.map(r=>`
        <div class="cmp-row">
          <div class="cmp-label" style="color:${r.color}">${r.label}</div>
          <div class="cmp-track"><div class="cmp-fill" data-w="${(r.val/r.max*90).toFixed(1)}" style="width:0%;background:${r.color}"></div></div>
          <div class="cmp-num">${r.val.toFixed(0)} ns</div>
        </div>`).join('')}
    </div>`;
  setTimeout(()=>{
    document.querySelectorAll('.cmp-fill').forEach(f=>{f.style.width=f.dataset.w+'%';});
  },100);
}

async function runSimulation(hr,tlbt,memt){
  const roll=Math.random();
  const isHit=roll<hr;
  const BASE=simState.stepMode?700:420;

  // Reset SVG pipeline
  resetSvgPipeline();
  clearLog();
  document.getElementById('sim-idle').style.display='none';
  document.getElementById('sim-outcome-wrap').style.display='none';
  document.getElementById('sim-emat-wrap').style.display='none';
  document.getElementById('sim-compare-wrap').style.display='none';

  simState.total++;if(isHit)simState.hits++;else simState.misses++;
  updateStats(isHit);

  addLog(`Roll: ${roll.toFixed(4)} vs ratio: ${hr} → ${isHit?'HIT':'MISS'}`,true);

  // ── Step 1: CPU active ──
  activateSvgNode('cpu', true);
  addLog('CPU generates virtual address 0x'+Math.floor(Math.random()*0xFFFF).toString(16).toUpperCase().padStart(4,'0'));
  await simDelay(BASE);

  // ── Step 2: CPU → TLB particle flow ──
  activateSvgPath('cpu-tlb', true);
  spawnSimParticle('cpu-tlb', 4, 110);
  addLog(`TLB lookup initiated · ${tlbt}ns`);
  await simDelay(BASE * 0.4);
  activateSvgNode('cpu', false);
  activateSvgNode('tlb', true);
  await simDelay(BASE * 0.65);
  activateSvgPath('cpu-tlb', false);

  // ── Step 3: Decision at TLB ──
  showDecisionBadge(isHit);
  await simDelay(BASE * 0.5);

  if(isHit){
    // ── HIT PATH: TLB → MEM ──
    addLog('✅ TLB HIT — translation found!',true);
    activateSvgPath('tlb-mem', true);
    spawnSimParticle('tlb-mem', 5, 100);
    addLog(`Direct memory access · ${memt}ns`);
    await simDelay(BASE * 0.4);
    activateSvgNode('tlb', false);
    await simDelay(BASE * 0.7);
    activateSvgNode('mem', true);
    pulseNode('mem');
    await simDelay(BASE * 0.5);
    activateSvgPath('tlb-mem', false);
  } else {
    // ── MISS PATH: TLB → PT → MEM ──
    addLog('❌ TLB MISS — walking page table',true);
    activateSvgPath('tlb-pt', true);
    spawnSimParticle('tlb-pt', 4, 110);
    addLog(`Page table walk · +${memt}ns penalty`);
    await simDelay(BASE * 0.4);
    activateSvgNode('tlb', false);
    await simDelay(BASE * 0.8);
    activateSvgNode('pt', true);
    pulseNode('pt');
    await simDelay(BASE * 0.4);
    activateSvgPath('tlb-pt', false);
    activateSvgPath('pt-mem', true);
    spawnSimParticle('pt-mem', 4, 110);
    addLog(`Memory access · +${memt}ns`);
    await simDelay(BASE * 0.4);
    activateSvgNode('pt', false);
    await simDelay(BASE * 0.8);
    activateSvgNode('mem', true);
    pulseNode('mem');
    await simDelay(BASE * 0.5);
    activateSvgPath('pt-mem', false);
  }

  // ── Show EMAT strip ──
  showEmatStrip(isHit, hr, tlbt, memt);

  showSimOutcome(isHit,roll,tlbt,memt);
  await simDelay(200);
  showSimEmat(isHit,hr,tlbt,memt);
  await simDelay(200);
  showSimCompare(isHit,hr,tlbt,memt);
  addLog(`✓ Complete · EMAT = ${(hr*(tlbt+memt)+(1-hr)*(tlbt+2*memt)).toFixed(2)}ns`,true);
  // Keep mem node lit, fade others
  ['cpu','tlb','pt'].forEach(id=>activateSvgNode(id,false));
}

async function launchSim(e){
  // Ripple
  const btn=e.currentTarget;
  const r=btn.getBoundingClientRect();
  const el=document.createElement('span');
  el.className='btn-ripple';
  const sz=Math.max(r.width,r.height);
  el.style.cssText=`width:${sz}px;height:${sz}px;left:${e.clientX-r.left-sz/2}px;top:${e.clientY-r.top-sz/2}px`;
  btn.appendChild(el);setTimeout(()=>el.remove(),700);

  if(simState.running)return;
  const hr=parseFloat(document.getElementById('sl-hr').value);
  const tlbt=parseFloat(document.getElementById('inp-tlb').value);
  const memt=parseFloat(document.getElementById('inp-mem').value);
  if(isNaN(hr)||hr<0||hr>1){alert('Hit ratio: 0.0 to 1.0');return}
  if(isNaN(tlbt)||tlbt<1){alert('TLB time ≥ 1');return}
  if(isNaN(memt)||memt<1){alert('Memory time ≥ 1');return}

  simState.running=true;
  btn.disabled=true;
  btn.innerHTML='<div class="btn-shine"></div>⏳ &nbsp;SIMULATING…';

  try{await runSimulation(hr,tlbt,memt);}
  finally{
    simState.running=false;
    btn.disabled=false;
    btn.innerHTML='<div class="btn-shine"></div>▶ &nbsp;RUN AGAIN';
  }
}

/* ────────────────────────────────────────
   3D CARD TILT — excludes sim-controls
──────────────────────────────────────── */
document.querySelectorAll('.tilt-card:not(.sim-controls)').forEach(card=>{
  card.addEventListener('mousemove',e=>{
    const r=card.getBoundingClientRect();
    const cx=(e.clientX-r.left)/r.width-.5;
    const cy=(e.clientY-r.top)/r.height-.5;
    card.style.transform=`perspective(600px) rotateY(${cx*12}deg) rotateX(${-cy*12}deg) scale(1.02)`;
  });
  card.addEventListener('mouseleave',()=>{card.style.transform='';});
});

/* ────────────────────────────────────────
   HOVER CURSOR ON ALL INTERACTIVE THINGS
──────────────────────────────────────── */
document.querySelectorAll('.node-card,.reality-panel,.sim-controls,.stat-glass,.emat-glass,.sim-compare').forEach(el=>{
  el.addEventListener('mouseenter',()=>cursor.classList.add('cursor-hover'));
  el.addEventListener('mouseleave',()=>cursor.classList.remove('cursor-hover'));
});

/* ══════════════════════════════════════════════════════════════
   CINEMATIC STORY CANVAS ENGINE
   Extracted from TLB Cinematic v4 — path-based animated explanation
══════════════════════════════════════════════════════════════ */
(function(){
  // ── Color palette (compatible with enhanced tokens) ──
  const CC = {
    cpu:  {r:34,  g:211, b:238},
    tlb:  {r:251, g:191, b:36 },
    pt:   {r:249, g:115, b:22 },
    mem:  {r:52,  g:211, b:153},
    hit:  {r:16,  g:185, b:129},
    miss: {r:239, g:68,  b:68 },
    acc:  {r:129, g:140, b:248},
  };
  const crgb = (c,a=1) => `rgba(${c.r},${c.g},${c.b},${a})`;
  const cclamp = (v,a,b) => Math.max(a,Math.min(b,v));
  const cease3 = t => 1-(1-t)**3;
  function cbezier(p0,p1,p2,p3,t){
    const u=1-t;
    return u*u*u*p0 + 3*u*u*t*p1 + 3*u*t*t*p2 + t*t*t*p3;
  }

  // roundRect polyfill (in case not present)
  if(!CanvasRenderingContext2D.prototype.roundRect){
    CanvasRenderingContext2D.prototype.roundRect=function(x,y,w,h,r){
      this.beginPath();
      this.moveTo(x+r,y);this.lineTo(x+w-r,y);this.quadraticCurveTo(x+w,y,x+w,y+r);
      this.lineTo(x+w,y+h-r);this.quadraticCurveTo(x+w,y+h,x+w-r,y+h);
      this.lineTo(x+r,y+h);this.quadraticCurveTo(x,y+h,x,y+h-r);
      this.lineTo(x,y+r);this.quadraticCurveTo(x,y,x+r,y);this.closePath();
    };
  }

  // ── Canvas setup ──
  const cinCanvas = document.getElementById('cinStoryCanvas');
  if(!cinCanvas) return;
  const cinCtx = cinCanvas.getContext('2d');

  // Node layout as fraction of canvas
  const CIN_NODES = {
    cpu:     {px:.12, py:.5,   color:CC.cpu,  label:'CPU'},
    tlb:     {px:.38, py:.5,   color:CC.tlb,  label:'TLB'},
    ptable:  {px:.63, py:.73,  color:CC.pt,   label:'Page Table'},
    memHit:  {px:.85, py:.28,  color:CC.mem,  label:'Memory'},
    memMiss: {px:.85, py:.73,  color:CC.mem,  label:'Memory'},
  };

  function cinSNode(id,W,H){return {x:CIN_NODES[id].px*W, y:CIN_NODES[id].py*H};}

  function cinDrawNode(ctx,W,H,id,opacity,active,pulse){
    const n=CIN_NODES[id];
    const cx=n.px*W, cy=n.py*H;
    const nw=cclamp(W*0.11,88,126), nh=46;
    const x=cx-nw/2, y=cy-nh/2, r=12;
    const c=n.color;
    ctx.save();
    ctx.globalAlpha=opacity;
    if(pulse>0&&active){
      ctx.beginPath();ctx.arc(cx,cy,nw/2+10+pulse*14,0,Math.PI*2);
      ctx.strokeStyle=crgb(c,(1-pulse)*.18);ctx.lineWidth=1.5;ctx.stroke();
    }
    if(active){ctx.shadowColor=crgb(c);ctx.shadowBlur=20;}
    const g=ctx.createLinearGradient(x,y,x+nw,y+nh);
    g.addColorStop(0,crgb(c,active?.18:.06));
    g.addColorStop(1,crgb(c,active?.08:.02));
    ctx.roundRect(x,y,nw,nh,r);ctx.fillStyle=g;ctx.fill();
    ctx.strokeStyle=crgb(c,active?.9:.3);ctx.lineWidth=active?1.5:1;
    ctx.roundRect(x,y,nw,nh,r);ctx.stroke();
    ctx.shadowBlur=0;
    ctx.font=`700 ${cclamp(W*0.012,11,13.5)}px 'Outfit',sans-serif`;
    ctx.fillStyle=active?'#fff':crgb(c,.9);
    ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.fillText(n.label,cx,cy);
    ctx.restore();
  }

  function cinDrawPath(ctx,W,H,from,to,color,prog,dashOff,alpha,width,glowing){
    if(prog<=0) return;
    const a=cinSNode(from,W,H), b=cinSNode(to,W,H);
    const dx=b.x-a.x, dy=b.y-a.y;
    const cx1=a.x+dx*.45, cy1=a.y;
    const cx2=a.x+dx*.55, cy2=b.y;
    ctx.save();
    if(glowing){ctx.shadowColor=crgb(color,.8);ctx.shadowBlur=10;}
    ctx.strokeStyle=crgb(color,alpha);
    ctx.lineWidth=width;
    ctx.setLineDash([8,5]);
    ctx.lineDashOffset=dashOff;
    ctx.beginPath();
    const steps=60;
    const maxS=Math.floor(steps*prog);
    for(let i=0;i<=maxS;i++){
      const t=i/steps;
      const px=cbezier(a.x,cx1,cx2,b.x,t);
      const py=cbezier(a.y,cy1,cy2,b.y,t);
      i===0?ctx.moveTo(px,py):ctx.lineTo(px,py);
    }
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.shadowBlur=0;
    ctx.restore();
  }

  // ── Particle class ──
  class CinPkt {
    constructor(segments,color,speed){
      this.segs=segments; this.color=color; this.speed=speed;
      this.si=0; this.t=0; this.trail=[]; this.done=false;
    }
    getCPs(seg){
      const dx=seg.x2-seg.x1, dy=seg.y2-seg.y1;
      return {cx1:seg.x1+dx*.45,cy1:seg.y1,cx2:seg.x1+dx*.55,cy2:seg.y2};
    }
    getPos(){
      if(this.si>=this.segs.length) return null;
      const s=this.segs[this.si];
      const {cx1,cy1,cx2,cy2}=this.getCPs(s);
      const t=cclamp(this.t,0,1);
      return {x:cbezier(s.x1,cx1,cx2,s.x2,t), y:cbezier(s.y1,cy1,cy2,s.y2,t)};
    }
    update(dt){
      if(this.done) return;
      this.t+=this.speed*dt;
      const pos=this.getPos();
      if(pos) this.trail.push({...pos,age:0});
      this.trail.forEach(p=>p.age+=dt);
      this.trail=this.trail.filter(p=>p.age<.25);
      if(this.t>=1){this.t=0;this.si++;if(this.si>=this.segs.length)this.done=true;}
    }
    draw(ctx){
      this.trail.forEach(p=>{
        const a=(1-p.age/.25)*.45;
        const r=(1-p.age/.25)*3;
        ctx.beginPath();ctx.arc(p.x,p.y,r,0,Math.PI*2);
        ctx.fillStyle=crgb(this.color,a);ctx.fill();
      });
      if(!this.done){
        const pos=this.getPos();
        if(!pos) return;
        ctx.save();
        ctx.shadowColor=crgb(this.color);ctx.shadowBlur=16;
        ctx.beginPath();ctx.arc(pos.x,pos.y,5,0,Math.PI*2);
        ctx.fillStyle=crgb(this.color);ctx.fill();
        ctx.restore();
      }
    }
  }

  const cinPkts=[];
  let cinProg=0, cinTime=0, cinLast=0;
  let cinHSpawnT=0, cinMSpawnT=0;

  function cinSpawnHit(W,H){
    const cpu=cinSNode('cpu',W,H),tlb=cinSNode('tlb',W,H),mh=cinSNode('memHit',W,H);
    cinPkts.push(new CinPkt([
      {x1:cpu.x+55,y1:cpu.y,x2:tlb.x-55,y2:tlb.y},
      {x1:tlb.x+55,y1:tlb.y,x2:mh.x-55,y2:mh.y}
    ],CC.hit,.65));
  }
  function cinSpawnMiss(W,H){
    const cpu=cinSNode('cpu',W,H),tlb=cinSNode('tlb',W,H),pt=cinSNode('ptable',W,H),mm=cinSNode('memMiss',W,H);
    cinPkts.push(new CinPkt([
      {x1:cpu.x+55,y1:cpu.y,x2:tlb.x-55,y2:tlb.y},
      {x1:tlb.x+55,y1:tlb.y,x2:pt.x-55,y2:pt.y},
      {x1:pt.x+55,y1:pt.y,x2:mm.x-55,y2:mm.y}
    ],CC.miss,.38));
  }

  function cinRender(W,H,p,dt,t){
    cinCtx.clearRect(0,0,W,H);
    const dashOff=-t*28;

    // Phase 0: CPU alone
    if(p>=0){
      const phase0P=(p*5)%1;
      const op=p<.2?cease3(phase0P):1;
      const active=p<.2;
      const pulse=active?(Math.sin(t*2.5)*.5+.5):0;
      cinDrawNode(cinCtx,W,H,'cpu',op,active,pulse);
    }

    // Phase 1: TLB + link CPU→TLB
    if(p>=.2){
      const ph=(p-.2)/.2;
      const op2=p<.4?cease3(ph):1;
      const connP=p<.4?cease3(ph):1;
      cinDrawNode(cinCtx,W,H,'tlb',op2,p<.4);
      cinDrawPath(cinCtx,W,H,'cpu','tlb',CC.acc,connP,dashOff,.55,2,true);
      if(p>=.2&&p<.4) cinDrawNode(cinCtx,W,H,'cpu',1,false,0);
    }

    // Phase 2: Split paths HIT and MISS
    if(p>=.4){
      const sp=p<.6?cease3((p-.4)/.2):1;
      // HIT path — brighter, thicker (faster = more visual weight)
      const hp=cclamp(sp*1.4,0,1);
      cinDrawNode(cinCtx,W,H,'memHit',hp,p<.6&&sp>.7,0);
      cinDrawPath(cinCtx,W,H,'tlb','memHit',CC.hit,hp,dashOff,.85,3.5,true);
      // MISS path — dimmer, thinner (slower = less visual weight + extra segments)
      const mp=cclamp((sp-.2)/.8,0,1);
      if(mp>0){
        cinDrawNode(cinCtx,W,H,'ptable',mp,p<.6&&sp>.85,0);
        cinDrawPath(cinCtx,W,H,'tlb','ptable',CC.miss,mp,dashOff-.5,.55,2,true);
        if(mp>.6){
          const mm=cclamp((mp-.6)/.4,0,1);
          cinDrawNode(cinCtx,W,H,'memMiss',mm,false,0);
          cinDrawPath(cinCtx,W,H,'ptable','memMiss',CC.miss,mm,dashOff,.55,2,true);
        }
      }
      // Path labels — positioned AWAY from nodes using offset
      if(sp>.5){
        const la=(sp-.5)*2;
        const tlbN=cinSNode('tlb',W,H), mhN=cinSNode('memHit',W,H), ptN=cinSNode('ptable',W,H);
        cinCtx.save();cinCtx.globalAlpha=la;
        cinCtx.font=`700 12px 'Outfit',sans-serif`;cinCtx.textAlign='center';
        // HIT label — 28px above the hit memory path midpoint
        cinCtx.fillStyle=crgb(CC.hit);
        cinCtx.shadowColor=crgb(CC.hit);cinCtx.shadowBlur=8;
        cinCtx.fillText('✓ TLB HIT',(tlbN.x+mhN.x)/2, mhN.y-28);
        // MISS label — 28px above the ptable midpoint
        cinCtx.fillStyle=crgb(CC.miss);
        cinCtx.shadowColor=crgb(CC.miss);cinCtx.shadowBlur=6;
        cinCtx.fillText('✗ TLB MISS',(tlbN.x+ptN.x)/2, ptN.y-28);
        cinCtx.shadowBlur=0;cinCtx.restore();
      }
    }

    // Persistent base nodes from phase 2+
    if(p>=.4){
      cinDrawNode(cinCtx,W,H,'cpu',1,false,0);
      cinDrawNode(cinCtx,W,H,'tlb',1,false,0);
    }

    // Phase 3: Particles flowing along paths
    if(p>=.6){
      const pp=(p-.6)/.2;
      cinHSpawnT+=dt; cinMSpawnT+=dt;
      const HI=1.1/Math.max(.5,pp), MI=1.7/Math.max(.5,pp);
      if(cinHSpawnT>HI){cinHSpawnT=0;cinSpawnHit(W,H);}
      if(cinMSpawnT>MI){cinMSpawnT=0;cinSpawnMiss(W,H);}
      cinPkts.forEach(pk=>{pk.update(dt);pk.draw(cinCtx);});
      cinPkts.splice(0,cinPkts.length,...cinPkts.filter(pk=>!pk.done));

      // VISUAL speed comparison bars — no raw numbers, purely proportional
      if(pp>.3){
        const a=cclamp((pp-.3)/.7,0,1);
        const mhN=cinSNode('memHit',W,H), mmN=cinSNode('memMiss',W,H);
        const tlbN=cinSNode('tlb',W,H);

        // Draw a mini visual bar chart: HIT bar vs MISS bar, purely proportional
        const barAreaX = cclamp(W*.06, 14, 48);
        const barAreaY = H * .18;
        const barH = cclamp(H*.028, 10, 18);
        const barGap = cclamp(H*.044, 14, 28);
        const maxBarW = cclamp(W*.18, 60, 130);

        cinCtx.save();
        cinCtx.globalAlpha = a;

        // Label: "SPEED" header
        cinCtx.font = `600 ${cclamp(W*.009,8,10)}px 'JetBrains Mono',monospace`;
        cinCtx.textAlign = 'left';
        cinCtx.fillStyle = 'rgba(255,255,255,0.3)';
        cinCtx.fillText('RELATIVE SPEED', barAreaX, barAreaY - barH*.6);

        // HIT bar — full width (faster, 1 access)
        const hitBg = cinCtx.createLinearGradient(barAreaX, 0, barAreaX + maxBarW, 0);
        hitBg.addColorStop(0, crgb(CC.hit, .9));
        hitBg.addColorStop(1, crgb(CC.hit, .4));
        cinCtx.beginPath();
        cinCtx.roundRect(barAreaX, barAreaY, maxBarW, barH, 3);
        cinCtx.fillStyle = hitBg;
        cinCtx.shadowColor = crgb(CC.hit);
        cinCtx.shadowBlur = 6;
        cinCtx.fill();
        cinCtx.shadowBlur = 0;

        // HIT label ✓ FAST
        cinCtx.font = `700 ${cclamp(W*.009,8,10)}px 'JetBrains Mono',monospace`;
        cinCtx.textAlign = 'left';
        cinCtx.fillStyle = crgb(CC.hit);
        cinCtx.fillText('✓ HIT  · FAST', barAreaX + maxBarW + 6, barAreaY + barH*.72);

        // MISS bar — ~65% width (slower, 2 accesses relative to max)
        const missBarW = maxBarW * .52;
        const missY = barAreaY + barH + barGap;
        const missBg = cinCtx.createLinearGradient(barAreaX, 0, barAreaX + missBarW, 0);
        missBg.addColorStop(0, crgb(CC.miss, .85));
        missBg.addColorStop(1, crgb(CC.miss, .35));
        cinCtx.beginPath();
        cinCtx.roundRect(barAreaX, missY, missBarW, barH, 3);
        cinCtx.fillStyle = missBg;
        cinCtx.shadowColor = crgb(CC.miss);
        cinCtx.shadowBlur = 5;
        cinCtx.fill();
        cinCtx.shadowBlur = 0;

        // MISS label ✗ SLOW (segmented dotted line to show extra access needed)
        cinCtx.strokeStyle = crgb(CC.miss, .35);
        cinCtx.lineWidth = 1;
        cinCtx.setLineDash([3,3]);
        cinCtx.beginPath();
        cinCtx.moveTo(barAreaX + missBarW, missY + barH*.5);
        cinCtx.lineTo(barAreaX + maxBarW, missY + barH*.5);
        cinCtx.stroke();
        cinCtx.setLineDash([]);

        cinCtx.font = `700 ${cclamp(W*.009,8,10)}px 'JetBrains Mono',monospace`;
        cinCtx.textAlign = 'left';
        cinCtx.fillStyle = crgb(CC.miss);
        cinCtx.fillText('✗ MISS · SLOW', barAreaX + maxBarW + 6, missY + barH*.72);

        // Vertical scale tick showing "2× longer"
        cinCtx.strokeStyle = 'rgba(255,255,255,0.1)';
        cinCtx.lineWidth = 1;
        cinCtx.setLineDash([]);
        cinCtx.beginPath();
        cinCtx.moveTo(barAreaX + maxBarW + 2, barAreaY - 2);
        cinCtx.lineTo(barAreaX + maxBarW + 2, missY + barH + 2);
        cinCtx.stroke();

        cinCtx.restore();
      }
    }

    // Phase 4 → Phase 5: pipeline continues unchanged — same view, no extra overlays
    // Particles, paths, and nodes remain the only canvas elements in both phases
  }

  function cinResize(){
    const area=document.getElementById('cin-canvas-area');
    if(!area) return;
    cinCanvas.width=area.offsetWidth;
    cinCanvas.height=area.offsetHeight;
  }
  cinResize();
  window.addEventListener('resize',cinResize);

  // Animation loop
  (function cinLoop(ts){
    const dt=Math.min((ts-(cinLast||ts))/1000,.05);
    cinLast=ts; cinTime+=dt;
    cinRender(cinCanvas.width,cinCanvas.height,cinProg,dt,cinTime);
    requestAnimationFrame(cinLoop);
  })(0);

  // Scroll handler for cinematic section
  window.addEventListener('scroll',()=>{
    const sw=document.getElementById('cin-sticky-wrapper');
    if(!sw) return;
    const rect=sw.getBoundingClientRect();
    const sh=sw.offsetHeight;
    const vh=window.innerHeight;
    const p=cclamp(-rect.top/(sh-vh),0,1);
    cinProg=p;

    // Progress bar
    const pgfill=document.getElementById('cin-pgfill');
    if(pgfill) pgfill.style.height=(p*100)+'%';

    // Phase dots
    const phase=Math.min(Math.floor(p*5),4);
    document.querySelectorAll('.cin-dot').forEach((d,i)=>d.classList.toggle('active',i<=phase));

    // Text panels
    document.querySelectorAll('.cin-sp').forEach((s,i)=>{
      const min=parseFloat(s.dataset.min), max=parseFloat(s.dataset.max);
      s.classList.toggle('active', p>=min && p<max || (i===4&&p>=.82));
    });
  });

  // Dot click navigation
  document.querySelectorAll('.cin-dot').forEach(dot=>{
    dot.addEventListener('click',()=>{
      const p=parseInt(dot.dataset.p);
      const sw=document.getElementById('cin-sticky-wrapper');
      const sh=sw.offsetHeight;
      const vh=window.innerHeight;
      const targetProg=(p/5)+.01;
      const targetScroll=sw.offsetTop+targetProg*(sh-vh);
      window.scrollTo({top:targetScroll,behavior:'smooth'});
    });
  });

})(); // end cinematic IIFE