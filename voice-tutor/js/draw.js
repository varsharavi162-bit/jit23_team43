/* =========================================================
   DRAW — the living chalkboard.
   Every scene function has the signature:
     (ctx, w, h, p, t) => void
       ctx  canvas 2D context, already cleared for this frame
       w,h  canvas pixel size
       p    progress 0→1 through the CURRENT narration segment
       t    global elapsed ms, for ambient motion (dust, twinkle)
   Scenes are intentionally drawn with simple vector primitives
   styled like glowing chalk so nothing here is an external
   image, video file, or link — it's all generated live.
   ========================================================= */

const CHALK = '#241E3D';
const TEAL  = '#3DB6FF';
const AMBER = '#FF5D8F';
const VIOLET= '#FFC93C';
const DIM   = 'rgba(234,246,242,0.35)';

function clamp01(x){ return Math.max(0, Math.min(1, x)); }
function ease(x){ return 1 - Math.pow(1 - clamp01(x), 3); }
// reveal helper: maps progress p into a 0-1 value for a sub-window [from,to]
function w01(p, from, to){ return clamp01((p - from) / (to - from)); }

function setGlow(ctx, color, blur){
  ctx.shadowColor = color;
  ctx.shadowBlur = blur;
}
function clearGlow(ctx){ ctx.shadowBlur = 0; }

function chalkText(ctx, x, y, text, {size=28, color=CHALK, align='center', font='chalk', alpha=1, glow=10}={}){
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillStyle = color;
  ctx.font = `${size}px ${font==='chalk' ? "'Caveat', cursive" : "'Space Grotesk', sans-serif"}`;
  setGlow(ctx, color, glow);
  ctx.fillText(text, x, y);
  clearGlow(ctx);
  ctx.restore();
}

function chalkLine(ctx, x1, y1, x2, y2, {color=CHALK, width=2.5, alpha=1, glow=8, dash=null}={}){
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  if (dash) ctx.setLineDash(dash);
  setGlow(ctx, color, glow);
  ctx.beginPath(); ctx.moveTo(x1,y1); ctx.lineTo(x2,y2); ctx.stroke();
  clearGlow(ctx);
  ctx.restore();
}

// draws a line that grows from (x1,y1) to (x2,y2) as reveal goes 0->1
function growLine(ctx, x1, y1, x2, y2, reveal, opts={}){
  const rx = x1 + (x2-x1) * clamp01(reveal);
  const ry = y1 + (y2-y1) * clamp01(reveal);
  chalkLine(ctx, x1, y1, rx, ry, opts);
}

function chalkArrow(ctx, x1, y1, x2, y2, reveal, opts={}){
  growLine(ctx, x1, y1, x2, y2, reveal, opts);
  if (reveal > 0.92){
    const ang = Math.atan2(y2-y1, x2-x1);
    const size = 9;
    ctx.save();
    ctx.globalAlpha = opts.alpha ?? 1;
    ctx.fillStyle = opts.color || CHALK;
    setGlow(ctx, opts.color || CHALK, opts.glow ?? 8);
    ctx.beginPath();
    ctx.moveTo(x2, y2);
    ctx.lineTo(x2 - size*Math.cos(ang-0.4), y2 - size*Math.sin(ang-0.4));
    ctx.lineTo(x2 - size*Math.cos(ang+0.4), y2 - size*Math.sin(ang+0.4));
    ctx.closePath(); ctx.fill();
    clearGlow(ctx);
    ctx.restore();
  }
}

function chalkCircle(ctx, cx, cy, r, {color=CHALK, width=2.5, alpha=1, glow=10, fill=null, reveal=1}={}){
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  setGlow(ctx, color, glow);
  ctx.beginPath();
  ctx.arc(cx, cy, r, -Math.PI/2, -Math.PI/2 + Math.PI*2*clamp01(reveal));
  if (fill){ ctx.fillStyle = fill; ctx.arc(cx,cy,r,0,Math.PI*2); ctx.fill(); }
  ctx.stroke();
  clearGlow(ctx);
  ctx.restore();
}

// ambient chalk-dust particles drifting upward
function dust(ctx, w, h, t, count=26, color=DIM){
  ctx.save();
  for (let i=0;i<count;i++){
    const seed = i*97.3;
    const x = (Math.sin(seed) * 0.5 + 0.5) * w;
    const speed = 0.02 + (i % 5) * 0.006;
    const y = h - ((t*speed + seed*40) % (h+40));
    const r = 1 + (i % 3);
    ctx.globalAlpha = 0.25 + 0.2*Math.sin(t*0.001+i);
    ctx.fillStyle = color;
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI*2); ctx.fill();
  }
  ctx.restore();
}

function bgGrid(ctx, w, h){
  ctx.save();
  ctx.strokeStyle = 'rgba(255,255,255,0.03)';
  ctx.lineWidth = 1;
  for(let x=0; x<w; x+=40){ ctx.beginPath(); ctx.moveTo(x,0); ctx.lineTo(x,h); ctx.stroke(); }
  for(let y=0; y<h; y+=40){ ctx.beginPath(); ctx.moveTo(0,y); ctx.lineTo(w,y); ctx.stroke(); }
  ctx.restore();
}

/* =========================================================
   PHOTOSYNTHESIS
   ========================================================= */
function drawLeaf(ctx, cx, cy, scale, color, glow){
  ctx.save();
  ctx.translate(cx, cy); ctx.scale(scale, scale);
  ctx.strokeStyle = color; ctx.lineWidth = 2.5/scale;
  setGlow(ctx, color, glow);
  ctx.beginPath();
  ctx.moveTo(0,-70);
  ctx.quadraticCurveTo(70,-40, 0,80);
  ctx.quadraticCurveTo(-70,-40, 0,-70);
  ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0,-60); ctx.lineTo(0,75); ctx.stroke();
  for(let i=1;i<5;i++){
    ctx.beginPath();
    ctx.moveTo(0, -50 + i*28);
    ctx.lineTo(30 - i*3, -30 + i*28);
    ctx.moveTo(0, -50 + i*28);
    ctx.lineTo(-30 + i*3, -30 + i*28);
    ctx.stroke();
  }
  clearGlow(ctx);
  ctx.restore();
}

const S = {}; // scene registry

S.photo_intro = (ctx,w,h,p,t)=>{
  dust(ctx,w,h,t);
  const cx=w/2, cy=h/2+20;
  drawLeaf(ctx, cx, cy, ease(w01(p,0,0.5))*0.9+0.1, TEAL, 14);
  chalkText(ctx, cx, h*0.16, "Photosynthesis", {size:44, color:TEAL, alpha: ease(w01(p,0.2,0.7))});
};

S.photo_light = (ctx,w,h,p,t)=>{
  dust(ctx,w,h,t);
  const cx=w*0.62, cy=h*0.58;
  drawLeaf(ctx, cx, cy, 0.95, CHALK, 8);
  // sun
  const sx=w*0.16, sy=h*0.2;
  chalkCircle(ctx, sx, sy, 34, {color:AMBER, glow:22, reveal: ease(w01(p,0,0.3))});
  for(let i=0;i<8;i++){
    const a = i/8*Math.PI*2;
    const r1=44, r2=60;
    chalkLine(ctx, sx+Math.cos(a)*r1, sy+Math.sin(a)*r1, sx+Math.cos(a)*r2, sy+Math.sin(a)*r2, {color:AMBER, alpha: ease(w01(p,0.1,0.4)), glow:10});
  }
  // light rays to leaf
  for(let i=0;i<3;i++){
    const targetX = cx-40+i*30, targetY = cy-50+i*18;
    chalkArrow(ctx, sx+40, sy+20, targetX, targetY, ease(w01(p, 0.35+i*0.1, 0.75+i*0.1)), {color:AMBER, glow:10});
  }
  chalkText(ctx, cx, cy+120, "chlorophyll absorbs light", {size:26, color:TEAL, alpha: ease(w01(p,0.7,1))});
};

S.photo_inputs = (ctx,w,h,p,t)=>{
  dust(ctx,w,h,t);
  const cx=w*0.55, cy=h*0.5;
  drawLeaf(ctx, cx, cy, 0.95, CHALK, 8);
  // CO2 arrow from left
  chalkArrow(ctx, w*0.08, h*0.32, cx-60, cy-30, ease(w01(p,0.05,0.4)), {color:VIOLET, glow:10});
  chalkText(ctx, w*0.1, h*0.24, "CO2", {size:30, color:VIOLET, align:'left', alpha: ease(w01(p,0,0.35))});
  chalkText(ctx, cx-70, cy-45, "stomata", {size:20, color:VIOLET, alpha: ease(w01(p,0.3,0.55))});
  // water arrow from below (roots)
  const rootX = cx, rootTopY = cy+90;
  chalkLine(ctx, rootX, rootTopY, rootX-40, h*0.9, {color:'#8a6a4a', width:3, alpha: ease(w01(p,0.4,0.6))});
  chalkLine(ctx, rootX, rootTopY, rootX+40, h*0.9, {color:'#8a6a4a', width:3, alpha: ease(w01(p,0.4,0.6))});
  chalkArrow(ctx, rootX, h*0.92, rootX, cy+95, ease(w01(p,0.55,0.9)), {color:TEAL, glow:10});
  chalkText(ctx, rootX+70, h*0.85, "water", {size:24, color:TEAL, alpha: ease(w01(p,0.55,0.9))});
};

S.photo_reaction = (ctx,w,h,p,t)=>{
  dust(ctx,w,h,t);
  const cy=h*0.52;
  chalkCircle(ctx, w*0.5, cy, 90, {color:TEAL, glow:16, reveal: ease(w01(p,0,0.35))});
  chalkText(ctx, w*0.5, cy-14, "chloroplast", {size:22, color:TEAL, alpha: ease(w01(p,0.1,0.4))});
  chalkText(ctx, w*0.5, cy+22, "light energy", {size:20, color:AMBER, alpha: ease(w01(p,0.3,0.55))});
  chalkText(ctx, w*0.22, h*0.85, "H2O + CO2", {size:26, color:VIOLET, alpha: ease(w01(p,0.4,0.65))});
  chalkArrow(ctx, w*0.32, h*0.83, w*0.42, cy+50, ease(w01(p,0.55,0.85)), {color:CHALK});
  chalkText(ctx, w*0.78, h*0.85, "glucose", {size:26, color:TEAL, alpha: ease(w01(p,0.65,0.95))});
};

S.photo_oxygen = (ctx,w,h,p,t)=>{
  dust(ctx,w,h,t);
  const cx=w*0.4, cy=h*0.55;
  drawLeaf(ctx, cx, cy, 0.9, CHALK, 8);
  for(let i=0;i<3;i++){
    const rise = ease(w01(p, 0.1+i*0.15, 0.7+i*0.15));
    const bx = cx+70+i*46;
    chalkCircle(ctx, bx, cy-30 - rise*90, 16+i*3, {color: TEAL, glow:14, alpha: 0.9, reveal:1});
    chalkText(ctx, bx, cy-30-rise*90, "O2", {size:16, color:'#03231f', font:'body', alpha: rise>0.05?1:0});
  }
  chalkText(ctx, w*0.5, h*0.86, "oxygen released into the air", {size:24, color:TEAL, alpha: ease(w01(p,0.55,0.9))});
};

S.photo_summary = (ctx,w,h,p,t)=>{
  dust(ctx,w,h,t);
  const y=h*0.5;
  const parts = [["light",AMBER],["+",CHALK],["H2O",VIOLET],["+",CHALK],["CO2",VIOLET],["\u2192",CHALK],["glucose",TEAL],["+",CHALK],["O2",TEAL]];
  const total = parts.length;
  const startX = w*0.12, gap=(w*0.76)/(total-1);
  parts.forEach((part,i)=>{
    const reveal = ease(w01(p, i/total*0.9, i/total*0.9+0.18));
    chalkText(ctx, startX+gap*i, y, part[0], {size:28, color:part[1], alpha:reveal});
  });
  chalkText(ctx, w/2, h*0.78, "the foundation of life on Earth", {size:22, color:DIM, alpha: ease(w01(p,0.8,1))});
};

/* =========================================================
   WATER CYCLE
   ========================================================= */
function drawSea(ctx,w,h,color,alpha){
  ctx.save(); ctx.globalAlpha=alpha; ctx.fillStyle=color;
  ctx.fillRect(0,h*0.82,w,h*0.18); ctx.restore();
}
function drawCloudShape(ctx,cx,cy,scale,color,alpha,glow){
  ctx.save(); ctx.globalAlpha=alpha; ctx.strokeStyle=color; ctx.lineWidth=2.5; setGlow(ctx,color,glow);
  ctx.beginPath();
  ctx.arc(cx-30*scale,cy,22*scale,Math.PI*0.5,Math.PI*1.5);
  ctx.arc(cx,cy-16*scale,26*scale,Math.PI*1,Math.PI*2);
  ctx.arc(cx+32*scale,cy,20*scale,Math.PI*1.5,Math.PI*0.5);
  ctx.lineTo(cx-30*scale,cy+22*scale);
  ctx.stroke();
  clearGlow(ctx); ctx.restore();
}

S.water_intro = (ctx,w,h,p,t)=>{
  dust(ctx,w,h,t);
  drawSea(ctx,w,h,'#1c3f66', ease(w01(p,0,0.3))*0.7);
  drawCloudShape(ctx, w*0.3, h*0.25, 1.3, CHALK, ease(w01(p,0.15,0.45)), 10);
  drawCloudShape(ctx, w*0.68, h*0.18, 1.0, CHALK, ease(w01(p,0.3,0.6)), 10);
  chalkText(ctx, w/2, h*0.55, "The Water Cycle", {size:40, color:TEAL, alpha: ease(w01(p,0.4,0.8))});
};

S.water_evap = (ctx,w,h,p,t)=>{
  dust(ctx,w,h,t);
  drawSea(ctx,w,h,'#1c3f66',0.7);
  const sx=w*0.18, sy=h*0.2;
  chalkCircle(ctx, sx, sy, 30, {color:AMBER, glow:20, reveal: ease(w01(p,0,0.25))});
  for(let i=0;i<4;i++){
    const rise = ease(w01(p, 0.2+i*0.12, 0.7+i*0.12));
    const bx = w*0.35 + i*90;
    chalkArrow(ctx, bx, h*0.8, bx-10, h*0.8 - rise*260, rise, {color:TEAL, glow:8, width:2});
  }
  chalkText(ctx, w/2, h*0.15, "evaporation", {size:28, color:AMBER, alpha: ease(w01(p,0.5,0.9))});
};

S.water_condense = (ctx,w,h,p,t)=>{
  dust(ctx,w,h,t);
  drawSea(ctx,w,h,'#1c3f66',0.5);
  drawCloudShape(ctx, w*0.5, h*0.32, 2.2, TEAL, ease(w01(p,0,0.6)), 16);
  chalkText(ctx, w/2, h*0.62, "condensation", {size:28, color:TEAL, alpha: ease(w01(p,0.5,0.9))});
};

S.water_precip = (ctx,w,h,p,t)=>{
  dust(ctx,w,h,t);
  drawSea(ctx,w,h,'#1c3f66',0.6);
  drawCloudShape(ctx, w*0.5, h*0.22, 2.0, CHALK, 0.9, 10);
  for(let i=0;i<7;i++){
    const dropP = ease(w01(p, 0.1+ (i%4)*0.12, 0.5+(i%4)*0.12));
    const x = w*0.28 + i*(w*0.44/6);
    const y1 = h*0.34, y2 = h*0.34 + dropP*(h*0.42);
    chalkLine(ctx, x, y1, x, y2, {color: TEAL, width:2, alpha: dropP, glow:6});
  }
  chalkText(ctx, w/2, h*0.86, "precipitation", {size:28, color:TEAL, alpha: ease(w01(p,0.55,0.95))});
};

S.water_collect = (ctx,w,h,p,t)=>{
  dust(ctx,w,h,t);
  drawSea(ctx,w,h,'#1c3f66',0.8);
  // ground layer
  chalkLine(ctx, 0, h*0.78, w, h*0.78, {color: DIM, width:2});
  chalkArrow(ctx, w*0.3, h*0.78, w*0.3, h*0.94, ease(w01(p,0.05,0.4)), {color:'#8a6a4a'});
  chalkText(ctx, w*0.3, h*0.98-14, "groundwater", {size:18, color:'#8a6a4a', alpha: ease(w01(p,0.3,0.55))});
  chalkArrow(ctx, w*0.7, h*0.5, w*0.85, h*0.8, ease(w01(p,0.4,0.75)), {color:TEAL});
  chalkText(ctx, w/2, h*0.2, "back to the ocean", {size:26, color:TEAL, alpha: ease(w01(p,0.65,1))});
};

/* =========================================================
   SOLAR SYSTEM
   ========================================================= */
function orbit(ctx,cx,cy,r,color,alpha){
  ctx.save(); ctx.globalAlpha=alpha; ctx.strokeStyle=color; ctx.lineWidth=1;
  ctx.beginPath(); ctx.arc(cx,cy,r,0,Math.PI*2); ctx.stroke(); ctx.restore();
}
function planet(ctx,x,y,r,color,glow,alpha=1){
  chalkCircle(ctx,x,y,r,{color, glow, alpha, fill:color, width:0.001, reveal:1});
}

S.solar_intro = (ctx,w,h,p,t)=>{
  dust(ctx,w,h,t,14);
  const cx=w/2, cy=h/2;
  chalkCircle(ctx, cx, cy, 46, {color:AMBER, glow:30, reveal: ease(w01(p,0,0.4))});
  [110,160,210].forEach((r,i)=>{
    orbit(ctx,cx,cy,r,DIM, ease(w01(p,0.2+i*0.15,0.6+i*0.15)));
  });
  chalkText(ctx, cx, h*0.14, "The Solar System", {size:38, color:TEAL, alpha: ease(w01(p,0.5,0.9))});
};

S.solar_sun = (ctx,w,h,p,t)=>{
  dust(ctx,w,h,t,14);
  const cx=w/2, cy=h/2;
  const r = 40 + Math.sin(t*0.002)*4;
  chalkCircle(ctx, cx, cy, r, {color:AMBER, glow: 34+Math.sin(t*0.003)*10, reveal: ease(w01(p,0,0.3))});
  for(let i=0;i<10;i++){
    const a = t*0.0006 + i/10*Math.PI*2;
    chalkLine(ctx, cx+Math.cos(a)*(r+6), cy+Math.sin(a)*(r+6), cx+Math.cos(a)*(r+26), cy+Math.sin(a)*(r+26), {color:AMBER, alpha: ease(w01(p,0.2,0.5)), glow:14});
  }
  chalkText(ctx, cx, cy+120, "gravity holds everything in orbit", {size:24, color:CHALK, alpha: ease(w01(p,0.55,0.95))});
};

S.solar_rocky = (ctx,w,h,p,t)=>{
  dust(ctx,w,h,t,14);
  const cy=h*0.55;
  chalkCircle(ctx, w*0.08, cy, 26, {color:AMBER, glow:20, reveal:1});
  const names = ['Mercury','Venus','Earth','Mars'];
  const colors = ['#b9b0a5','#e0c391',TEAL,'#c96b4a'];
  names.forEach((name,i)=>{
    const x = w*0.24 + i*(w*0.18);
    const reveal = ease(w01(p, i*0.18, i*0.18+0.3));
    planet(ctx, x, cy, 12+i*1.5, colors[i], 10, reveal);
    chalkText(ctx, x, cy+50, name, {size:18, color:colors[i], alpha:reveal});
  });
  chalkText(ctx, w/2, h*0.18, "the rocky planets", {size:26, color:CHALK, alpha: ease(w01(p,0.6,0.95))});
};

S.solar_giants = (ctx,w,h,p,t)=>{
  dust(ctx,w,h,t,14);
  const cy=h*0.55;
  const names=['Jupiter','Saturn','Uranus','Neptune'];
  const colors=['#e0b27a','#e8d3a0','#8fd8e0',VIOLET];
  const sizes=[34,30,20,19];
  names.forEach((name,i)=>{
    const x = w*0.16 + i*(w*0.22);
    const reveal = ease(w01(p, i*0.18, i*0.18+0.3));
    planet(ctx, x, cy, sizes[i]*reveal + 4, colors[i], 12, reveal);
    if(name==='Saturn' && reveal>0.4){
      ctx.save(); ctx.globalAlpha=reveal; ctx.strokeStyle=colors[i]; ctx.lineWidth=3;
      ctx.beginPath(); ctx.ellipse(x, cy, sizes[i]*1.7, sizes[i]*0.5, 0, 0, Math.PI*2); ctx.stroke(); ctx.restore();
    }
    chalkText(ctx, x, cy+66, name, {size:18, color:colors[i], alpha:reveal});
  });
  chalkText(ctx, w/2, h*0.16, "the gas & ice giants", {size:26, color:CHALK, alpha: ease(w01(p,0.6,0.95))});
};

S.solar_kuiper = (ctx,w,h,p,t)=>{
  dust(ctx,w,h,t,14);
  const cx=w/2, cy=h/2;
  orbit(ctx,cx,cy,180,DIM,ease(w01(p,0,0.3)));
  for(let i=0;i<40;i++){
    const a = i/40*Math.PI*2 + t*0.0001;
    const rr = 175+Math.sin(i*13)*10;
    const reveal = ease(w01(p, 0.1 + (i%10)*0.05, 0.5 + (i%10)*0.05));
    ctx.save(); ctx.globalAlpha=reveal*0.8; ctx.fillStyle=CHALK;
    ctx.beginPath(); ctx.arc(cx+Math.cos(a)*rr, cy+Math.sin(a)*rr, 2, 0, Math.PI*2); ctx.fill(); ctx.restore();
  }
  planet(ctx, cx+150, cy+70, 8, '#8f7355', 10, ease(w01(p,0.4,0.7)));
  chalkText(ctx, cx, cy+110, "Pluto", {size:16, color:'#8f7355', alpha: ease(w01(p,0.5,0.8))});
  chalkText(ctx, w/2, h*0.16, "the Kuiper Belt", {size:26, color:CHALK, alpha: ease(w01(p,0.6,0.95))});
};

/* =========================================================
   PYTHAGOREAN THEOREM
   ========================================================= */
function rightTriangle(ctx,ox,oy,a,b,reveal,color=CHALK,glow=10){
  // legs a (horizontal), b (vertical), right angle at (ox,oy)
  growLine(ctx, ox, oy, ox+a, oy, w01(reveal,0,0.34), {color, glow});
  growLine(ctx, ox, oy, ox, oy-b, w01(reveal,0.33,0.67), {color, glow});
  growLine(ctx, ox+a, oy, ox, oy-b, w01(reveal,0.66,1), {color, glow});
}

S.pyth_intro = (ctx,w,h,p,t)=>{
  dust(ctx,w,h,t,10);
  const ox=w*0.28, oy=h*0.72, a=w*0.4, b=h*0.42;
  rightTriangle(ctx, ox, oy, a, b, ease(p));
  // right angle marker
  if(p>0.7){ ctx.save(); ctx.globalAlpha=ease(w01(p,0.7,1)); ctx.strokeStyle=TEAL; ctx.lineWidth=2; ctx.strokeRect(ox,oy-14,14,14); ctx.restore(); }
  chalkText(ctx, w/2, h*0.16, "Right Triangles", {size:34, color:TEAL, alpha: ease(w01(p,0.75,1))});
};

S.pyth_labels = (ctx,w,h,p,t)=>{
  dust(ctx,w,h,t,10);
  const ox=w*0.28, oy=h*0.72, a=w*0.4, b=h*0.42;
  rightTriangle(ctx, ox, oy, a, b, 1);
  ctx.strokeStyle=TEAL; ctx.lineWidth=2; ctx.strokeRect(ox,oy-14,14,14);
  chalkText(ctx, ox+a/2, oy+30, "leg a", {size:22, color:VIOLET, alpha: ease(w01(p,0,0.4))});
  chalkText(ctx, ox-40, oy-b/2, "leg b", {size:22, color:VIOLET, alpha: ease(w01(p,0.15,0.55))});
  chalkText(ctx, ox+a/2+30, oy-b/2-10, "hypotenuse c", {size:22, color:AMBER, alpha: ease(w01(p,0.5,0.95))});
};

S.pyth_squares = (ctx,w,h,p,t)=>{
  dust(ctx,w,h,t,10);
  const ox=w*0.3, oy=h*0.68, a=w*0.26, b=h*0.28;
  rightTriangle(ctx, ox, oy, a, b, 1, DIM, 4);
  const alphaA = ease(w01(p,0,0.35)), alphaB = ease(w01(p,0.3,0.65)), alphaC = ease(w01(p,0.6,1));
  ctx.save(); ctx.globalAlpha=alphaA; ctx.strokeStyle=VIOLET; setGlow(ctx,VIOLET,10);
  ctx.strokeRect(ox, oy, a, a); clearGlow(ctx); ctx.restore();
  chalkText(ctx, ox+a/2, oy+a/2, "a\u00b2", {size:26, color:VIOLET, alpha:alphaA});

  ctx.save(); ctx.globalAlpha=alphaB; ctx.strokeStyle=VIOLET; setGlow(ctx,VIOLET,10);
  ctx.strokeRect(ox-b, oy-b, b, b); clearGlow(ctx); ctx.restore();
  chalkText(ctx, ox-b/2, oy-b/2, "b\u00b2", {size:26, color:VIOLET, alpha:alphaB});

  // square on hypotenuse (approx, rotated) — draw as simple offset box for clarity
  const hx=ox+a, hy=oy-b;
  ctx.save(); ctx.globalAlpha=alphaC; ctx.strokeStyle=AMBER; setGlow(ctx,AMBER,12);
  ctx.strokeRect(hx-6, hy-6, Math.hypot(a,b)*0.55, Math.hypot(a,b)*0.55);
  clearGlow(ctx); ctx.restore();
  chalkText(ctx, hx+40, hy+40, "c\u00b2", {size:26, color:AMBER, alpha:alphaC});
};

S.pyth_formula = (ctx,w,h,p,t)=>{
  dust(ctx,w,h,t,10);
  const y=h*0.5;
  const parts=[["a",VIOLET],["\u00b2",VIOLET],["+",CHALK],["b",VIOLET],["\u00b2",VIOLET],["=",CHALK],["c",AMBER],["\u00b2",AMBER]];
  const startX=w*0.22, gap=(w*0.56)/(parts.length-1);
  parts.forEach((part,i)=>{
    const reveal = ease(w01(p, i/parts.length*0.85, i/parts.length*0.85+0.25));
    chalkText(ctx, startX+gap*i, y, part[0], {size:56, color:part[1], alpha:reveal, font:'body'});
  });
};

S.pyth_example = (ctx,w,h,p,t)=>{
  dust(ctx,w,h,t,10);
  const ox=w*0.3, oy=h*0.75, a=w*0.28, b=h*0.32;
  rightTriangle(ctx, ox, oy, a, b, 1, DIM, 4);
  chalkText(ctx, ox+a/2, oy+26, "3", {size:26, color:VIOLET, alpha: ease(w01(p,0,0.3))});
  chalkText(ctx, ox-24, oy-b/2, "4", {size:26, color:VIOLET, alpha: ease(w01(p,0.1,0.4))});
  chalkText(ctx, ox+a/2+40, oy-b/2-10, "?", {size:26, color:AMBER, alpha: ease(w01(p,0.3,0.55))});
  const lines = ["3\u00b2 = 9", "4\u00b2 = 16", "9 + 16 = 25", "\u221a25 = 5"];
  lines.forEach((line,i)=>{
    const reveal = ease(w01(p, 0.45+i*0.13, 0.6+i*0.13));
    chalkText(ctx, w*0.74, h*0.28+i*46, line, {size:24, color: i===3?AMBER:CHALK, alpha:reveal, font:'body'});
  });
};

/* =========================================================
   NEWTON'S LAWS
   ========================================================= */
S.newton_intro = (ctx,w,h,p,t)=>{
  dust(ctx,w,h,t);
  chalkText(ctx, w/2, h*0.3, "Newton's Laws", {size:42, color:TEAL, alpha: ease(w01(p,0,0.5))});
  chalkText(ctx, w/2, h*0.42, "of Motion", {size:42, color:TEAL, alpha: ease(w01(p,0.1,0.6))});
  ['1','2','3'].forEach((n,i)=>{
    const reveal = ease(w01(p, 0.45+i*0.15, 0.75+i*0.15));
    chalkCircle(ctx, w*0.3+i*w*0.2, h*0.65, 26, {color:AMBER, glow:14, reveal});
    chalkText(ctx, w*0.3+i*w*0.2, h*0.65, n, {size:26, color:AMBER, alpha:reveal});
  });
};

S.newton_first = (ctx,w,h,p,t)=>{
  dust(ctx,w,h,t);
  const y=h*0.55;
  // block at rest
  const bx = w*0.25;
  ctx.save(); ctx.globalAlpha = ease(w01(p,0,0.3)); ctx.strokeStyle=CHALK; ctx.lineWidth=2.5; setGlow(ctx,CHALK,8);
  ctx.strokeRect(bx-30, y-30, 60, 60); clearGlow(ctx); ctx.restore();
  chalkText(ctx, bx, y+70, "at rest", {size:20, color:CHALK, alpha: ease(w01(p,0.1,0.35))});
  // moving block
  const mx = w*0.68 + Math.sin(t*0.002)*0; 
  const travel = ease(w01(p,0.4,0.9));
  ctx.save(); ctx.globalAlpha = ease(w01(p,0.35,0.6)); ctx.strokeStyle=TEAL; ctx.lineWidth=2.5; setGlow(ctx,TEAL,10);
  ctx.strokeRect(w*0.55 + travel*90 -30, y-30, 60, 60); clearGlow(ctx); ctx.restore();
  chalkArrow(ctx, w*0.55, y, w*0.85, y, ease(w01(p,0.45,0.85)), {color:TEAL});
  chalkText(ctx, w*0.7, y+70, "stays in motion", {size:20, color:TEAL, alpha: ease(w01(p,0.55,0.9))});
};

S.newton_second = (ctx,w,h,p,t)=>{
  dust(ctx,w,h,t);
  chalkText(ctx, w/2, h*0.36, "F = m \u00d7 a", {size:60, color:AMBER, alpha: ease(w01(p,0,0.5)), font:'body'});
  chalkText(ctx, w/2, h*0.6, "force equals mass times acceleration", {size:22, color:CHALK, alpha: ease(w01(p,0.4,0.85))});
};

S.newton_second2 = (ctx,w,h,p,t)=>{
  dust(ctx,w,h,t);
  const y=h*0.55;
  // light box moves far
  const r1 = ease(w01(p,0,0.5));
  ctx.save(); ctx.globalAlpha=1; ctx.strokeStyle=TEAL; ctx.lineWidth=2.5; setGlow(ctx,TEAL,10);
  ctx.strokeRect(w*0.15+r1*130-20, y-20, 40, 40); clearGlow(ctx); ctx.restore();
  chalkText(ctx, w*0.15, y-40, "light", {size:18, color:TEAL, alpha:1});
  // heavy box moves less
  const r2 = ease(w01(p,0.15,0.65))*0.35;
  ctx.save(); ctx.globalAlpha=1; ctx.strokeStyle=VIOLET; ctx.lineWidth=2.5; setGlow(ctx,VIOLET,10);
  ctx.strokeRect(w*0.55+r2*130-35, y+60-35, 70, 70); clearGlow(ctx); ctx.restore();
  chalkText(ctx, w*0.55, y+140, "heavy", {size:18, color:VIOLET, alpha:1});
  chalkText(ctx, w/2, h*0.15, "same force, different acceleration", {size:22, color:CHALK, alpha: ease(w01(p,0.6,1))});
};

S.newton_third = (ctx,w,h,p,t)=>{
  dust(ctx,w,h,t);
  const cy=h*0.5;
  chalkArrow(ctx, w*0.5-10, cy, w*0.2, cy, ease(w01(p,0,0.4)), {color:TEAL});
  chalkArrow(ctx, w*0.5+10, cy, w*0.8, cy, ease(w01(p,0,0.4)), {color:AMBER});
  chalkCircle(ctx, w*0.5, cy, 14, {color:CHALK, glow:10, reveal:1});
  chalkText(ctx, w*0.25, cy-40, "action", {size:22, color:TEAL, alpha: ease(w01(p,0.3,0.6))});
  chalkText(ctx, w*0.75, cy-40, "reaction", {size:22, color:AMBER, alpha: ease(w01(p,0.3,0.6))});
  chalkText(ctx, w/2, h*0.8, "equal and opposite", {size:24, color:CHALK, alpha: ease(w01(p,0.6,1))});
};

/* =========================================================
   GENERIC FALLBACK — mind-map for topics without a scene
   ========================================================= */
S.generic_mindmap = (ctx,w,h,p,t,label)=>{
  dust(ctx,w,h,t);
  const cx=w/2, cy=h/2;
  chalkCircle(ctx, cx, cy, 70, {color:TEAL, glow:18, reveal: ease(w01(p,0,0.4))});
  chalkText(ctx, cx, cy, (label||'topic').slice(0,16), {size:24, color:TEAL, alpha: ease(w01(p,0.2,0.5))});
  const nodes = ['definition','key idea','example','why it matters'];
  nodes.forEach((n,i)=>{
    const a = (i/nodes.length)*Math.PI*2 - Math.PI/2;
    const r = 190;
    const x = cx+Math.cos(a)*r, y = cy+Math.sin(a)*r;
    const reveal = ease(w01(p, 0.3+i*0.13, 0.6+i*0.13));
    chalkArrow(ctx, cx+Math.cos(a)*72, cy+Math.sin(a)*72, x, y, reveal, {color:DIM});
    chalkCircle(ctx, x, y, 42, {color:VIOLET, glow:10, reveal, alpha:reveal});
    chalkText(ctx, x, y, n, {size:18, color:VIOLET, alpha:reveal});
  });
};

/* Fallback if a named scene doesn't exist */
function renderScene(name, ctx, w, h, p, t, label){
  ctx.clearRect(0,0,w,h);
  bgGrid(ctx,w,h);
  const fn = S[name] || S.generic_mindmap;
  fn(ctx, w, h, clamp01(p), t, label);
}
