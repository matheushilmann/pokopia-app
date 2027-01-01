/* ===================== APLICATIVO ===================== */
const app=document.getElementById('app'), sheet=document.getElementById('sheet'), zoom=document.getElementById('zoom');
const svgUrl=t=>'data:image/svg+xml,'+encodeURIComponent(t);
const NOICON=svgUrl('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48"><rect x="4" y="4" width="40" height="40" rx="10" fill="#eadbc4"/><text x="24" y="33" font-size="26" font-weight="700" text-anchor="middle" fill="#3b2a44">?</text></svg>');
const NOPHOTO=svgUrl('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180"><rect width="320" height="180" fill="#eadbc4"/><text x="160" y="96" font-family="sans-serif" font-size="16" text-anchor="middle" fill="#3b2a44">Sem imagem</text></svg>');
let BUILDS=[], TRASH=[], started=false;
Object.entries(ITEM_SVG).forEach(([k,s])=>{ASSETS.icons[k]=svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" fill="none" stroke="#3b2a44" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${s}</svg>`)});
const reload=()=>{BUILDS=loadBuilds(allRaw());TRASH=loadBuilds(trashIds().map(rawOf))};
const img=k=>own(ASSETS.icons,k)?ASSETS.icons[k]:NOICON, photo=(b,i=0)=>b.photos[i]||b.photos[0]||NOPHOTO;

/* ---------- progresso (fica na conta) ---------- */
const LSUI='pokopia-ui-v1';
let checks={}, ui={chip:'fab',plan:'camada',layer:'1',side:'f'};
try{Object.assign(ui,JSON.parse(localStorage.getItem(LSUI))||{})}catch(e){}
const saveLocal=()=>{try{localStorage.setItem(LSUI,JSON.stringify(ui))}catch(e){}};
function setCheck(keys,val){
  const patch={};
  keys.forEach(k=>{checks[k]=val;patch[k]=val});
  if(keys.length)Cloud.saveMarks(patch).catch(failed);
  render();
}

/* ---------- cores ---------- */
const BASE={win:'#b9e2ee',fence:'#9aa0a6',tree:'#5aa832',sand:'#e9bd7c',stone:'#c9c4bb',floor:'#9b7b96',water:'#8ccdf3',pool:'#6fc3ec',tile:'#dfe7ea',grass:'#d7e8c0',deck:'#c08a55',ladder:'#8a5a33',stair:'#a8743f',prop:'#eeeeee'};
const LABEL={win:'janela',door:'porta',roof:'telhado',pil:'coluna',fence:'cerca',tree:'árvore',sand:'areia',stone:'calçada',floor:'piso de madeira',water:'água',pool:'piscina',tile:'azulejo',deck:'plataforma',ladder:'escada de mão',stair:'degrau'};
function colors(b){const L=b.look,P=PALETTE;return {...BASE,wall:P[L.wall].fill,inner:P[L.inner].fill,door:P[L.trim].solid,roof:P[L.roof].fill,roof2:P[L.roof].alt,pil:P[L.pillar].fill,low:P.white.fill}}
/* cor de um bloco: a do volume, se ele tiver uma própria */
const tinted=t=>t==='wall'||t==='low'||t==='inner'||t==='prop';
const fillOf=(col,w,t,k)=>tinted(t)&&w.tint.get(k)?PALETTE[w.tint.get(k)].fill:col[t];
function legendName(b,key){const [t,c]=key.split(':');return t==='prop'?b.geo.props[c].name:t==='wall'?'parede '+PALETTE[c||b.look.wall].f:t==='inner'?'divisória '+PALETTE[c||b.look.inner].f:t==='low'?'muro '+PALETTE[c||'white'].m:LABEL[t]}
const LINE='#3b2a44';

/* planta vista de cima: layer 'g' (chão), '1'.. ou 't' (tudo) */
function planSVG(b,layer){
  const w=world(b), COL=colors(b), {w:NX,d:NY}=b.geo, C=12, z=+layer-1; const counts={};
  let s=`<svg class="grade" data-camada="${layer}" data-w="${NX}" data-h="${NY}" viewBox="-30 -28 ${NX*C+34} ${NY*C+46}" role="img" aria-label="Planta vista de cima, com eixos X e Y">`;
  for(let y=0;y<NY;y++)for(let x=0;x<NX;x++){
    let t=null, faint=false, fill='#ffffff', k='';
    if(layer==='g'){ t=w.ground.get(x+','+y)||null; k=x+','+y+',0'; const o=w.out.get(k); if(o)t=o; if(!t&&w.v.get(k)){t=w.v.get(k); faint=true} if(w.v.get(k)==='prop'){t='prop';faint=false} fill=t?fillOf(COL,w,t,k):COL.grass; }
    else if(layer==='t'){ let top=null; for(let n=w.top-1;n>=0;n--){const c=w.get(x,y,n); if(c){top=c;k=x+','+y+','+n;break}} t=top; fill=top?fillOf(COL,w,top,k):(w.ground.get(x+','+y)?COL[w.ground.get(x+','+y)]:COL.grass); if(top==='roof'&&(x+y)%2)fill=COL.roof2; }
    else{ k=x+','+y+','+z; t=w.v.get(k)||null; if(t){fill=fillOf(COL,w,t,k); if(t==='roof'&&(x+y)%2)fill=COL.roof2} else if(z>0&&w.v.get(x+','+y+','+(z-1))){fill='#e4dfe8'} }
    if(t&&!faint&&layer!=='t'){const c=tinted(t)&&w.tint.get(k), id=t==='prop'?'prop:'+w.prop.get(k):c?t+':'+c:t; counts[id]=(counts[id]||0)+1}
    s+=`<rect x="${x*C}" y="${y*C}" width="${C}" height="${C}" fill="${fill}" stroke="${faint?'#8a8a8a':tinted(t)&&w.tint.get(k)==='white'?'#8d8577':'#cfc6b4'}" stroke-width="${tinted(t)&&w.tint.get(k)==='white'?1.3:.6}"${faint?' fill-opacity=".55"':''}/>`;
    if(t==='win')s+=`<rect x="${x*C+2.5}" y="${y*C+2.5}" width="${C-5}" height="${C-5}" fill="none" stroke="${PALETTE[b.look.trim].line}" stroke-width="1.8"/>`;
    if(t==='door')s+=`<circle cx="${x*C+C/2}" cy="${y*C+C/2}" r="2" fill="#fff"/>`;
    if(t==='ladder')s+=`<path d="M${x*C+3} ${y*C+1}V${y*C+C-1}M${x*C+C-3} ${y*C+1}V${y*C+C-1}M${x*C+3} ${y*C+4}H${x*C+C-3}M${x*C+3} ${y*C+8}H${x*C+C-3}" stroke="#fff" stroke-width="1.2"/>`;
    if(t==='stair')s+=`<path d="M${x*C+2} ${y*C+4}H${x*C+C-2}M${x*C+2} ${y*C+8}H${x*C+C-2}" stroke="#fff" stroke-width="1.2"/>`;
    if(t==='inner')s+=`<path d="M${x*C+3} ${y*C+C-3}L${x*C+C-3} ${y*C+3}" stroke="${LINE}" stroke-width="1.4" stroke-opacity=".6"/>`;
  }
  /* número de cada objeto pronto, o mesmo da legenda */
  b.geo.props.forEach((p,i)=>{if(layer==='t'||(layer==='g'?p.z===0:z>=p.z&&z<p.z+p.h)){const X=(p.x0+p.x1+1)/2*C,Y=(p.y0+p.y1+1)/2*C;s+=`<circle cx="${X}" cy="${Y}" r="6.5" fill="#fff" stroke="${LINE}"/><text x="${X}" y="${Y+3.5}" font-size="9.5" font-weight="800" text-anchor="middle" fill="${LINE}">${i+1}</text>`}});
  const line=(a,c,d,e)=>`<line x1="${a}" y1="${c}" x2="${d}" y2="${e}" stroke="${LINE}" stroke-opacity=".45" stroke-width=".8"/>`;
  [1,...Array.from({length:Math.floor(Math.max(NX,NY)/5)},(_,k)=>(k+1)*5),0].forEach(i=>{
    if(i!==1&&i<=NX)s+=line(i*C,0,i*C,NY*C); if(i!==1&&i<=NY)s+=line(0,i*C,NX*C,i*C);
    if(i&&i<=NX)s+=`<text x="${i*C-6}" y="-4" font-size="10" text-anchor="middle" fill="${LINE}">${i}</text>`;
    if(i&&i<=NY)s+=`<text x="-5" y="${i*C-2}" font-size="10" text-anchor="end" fill="${LINE}">${i}</text>`;
  });
  s+=gradeExtra(b)+`<text x="${NX*C/2}" y="${NY*C+13}" font-size="11" font-weight="700" text-anchor="middle" fill="${LINE}">▼ rua (frente)</text></svg>`;
  return {svg:s,counts};
}
/* fachada vista de fora */
function facadeData(b,f){
  const w=world(b), cols=[], tints=[]; let win=0, door=0;
  for(let i=f.from;i<=f.to;i++){const col=[],tc=[];for(let z=f.minz||0;z<f.h;z++){const x=f.axis==='x'?i:f.at,y=f.axis==='x'?f.at:i,k=x+','+y+','+z;const t=w.v.get(k)||null;col[z]=t;tc[z]=w.tint.get(k);if(t==='win')win++;if(t==='door')door++}cols.push(col);tints.push(tc)}
  return {cols,tints,win,door:door/2};
}
function facadeSVG(b,f){
  const d=facadeData(b,f), COL=colors(b), trim=PALETTE[b.look.trim], C=18, n=d.cols.length, z0=f.minz||0, rows=f.h-z0;
  let s=`<svg viewBox="0 0 ${n*C+18} ${rows*C+2}" style="max-width:${(n*C+18)*1.25}px" role="img" aria-label="Fachada ${f.name}">`;
  d.cols.forEach((col,i)=>{for(let z=z0;z<f.h;z++){const t=col[z],X=i*C+16,Y=(f.h-1-z)*C+1,c=t==='wall'&&d.tints[i][z];
    s+=`<rect x="${X}" y="${Y}" width="${C}" height="${C}" fill="${c?PALETTE[c].fill:t?COL[t]:'#e4dfe8'}" stroke="#8d8577" stroke-width=".7"/>`;
    if(t==='win')s+=`<path d="M${X+C/2} ${Y+2}V${Y+C-2}M${X+2} ${Y+C/2}H${X+C-2}" stroke="${trim.line}" stroke-width="1.6" fill="none"/><rect x="${X+2}" y="${Y+2}" width="${C-4}" height="${C-4}" fill="none" stroke="${trim.line}" stroke-width="1.6"/>`;
    if(t==='door'&&z%2===0)s+=`<circle cx="${X+C-5}" cy="${Y+2}" r="2" fill="#f3c93c"/>`;
    if(t==='door')s+=`<rect x="${X+1}" y="${Y}" width="${C-2}" height="${C}" fill="none" stroke="${trim.dark}" stroke-width="1"/>`;
  }});
  for(let z=z0;z<f.h;z++)s+=`<text x="11" y="${(f.h-1-z)*C+13}" font-size="10" text-anchor="end" fill="${LINE}">${z+1}</text>`;
  return {svg:s+'</svg>',win:d.win,door:d.door};
}
/* construção inteira vista de um lado: vale o bloco mais perto de quem olha */
const SIDES_UI=[['f','Frente'],['t','Fundos'],['e','Esquerda'],['d','Direita']];
function viewSVG(b,side){
  const w=world(b), COL=colors(b), {w:NX,d:NY}=b.geo, C=14, alongX=side==='f'||side==='t', n=alongX?NX:NY, deep=alongX?NY:NX, cells=[];
  let lo=n, hi=-1;
  for(let i=0;i<n;i++)for(let z=0;z<w.top;z++)for(let q=0;q<deep;q++){
    const x=side==='f'?i:side==='t'?NX-1-i:side==='e'?q:NX-1-q, y=side==='f'?NY-1-q:side==='t'?q:side==='e'?i:NY-1-i;
    const t=w.get(x,y,z); if(!t)continue;
    const k=x+','+y+','+z; cells.push([i,z,t,fillOf(COL,w,t,k),q/deep]); lo=Math.min(lo,i); hi=Math.max(hi,i); break;
  }
  if(hi<0)return '';
  const H=w.top;
  let s=`<svg viewBox="0 0 ${(hi-lo+1)*C+18} ${H*C+4}" style="max-width:${((hi-lo+1)*C+18)*1.4}px" role="img" aria-label="Construção inteira vista de um lado">`;
  cells.forEach(([i,z,t,fill,far])=>{const X=(i-lo)*C+17, Y=(H-1-z)*C+1;
    s+=`<rect x="${X}" y="${Y}" width="${C}" height="${C}" fill="${fill}" stroke="#8d8577" stroke-width=".6"/>`;
    if(t==='win')s+=`<rect x="${X+2}" y="${Y+2}" width="${C-4}" height="${C-4}" fill="none" stroke="${PALETTE[b.look.trim].line}" stroke-width="1.5"/>`;
    if(t==='ladder')s+=`<path d="M${X+3} ${Y}V${Y+C}M${X+C-3} ${Y}V${Y+C}M${X+3} ${Y+4}H${X+C-3}M${X+3} ${Y+10}H${X+C-3}" stroke="#fff" stroke-width="1.2"/>`;
    if(far>.05)s+=`<rect x="${X}" y="${Y}" width="${C}" height="${C}" fill="#fff" fill-opacity="${(far*.5).toFixed(2)}"/>`;
  });
  for(let z=0;z<H;z++)s+=`<text x="13" y="${(H-1-z)*C+11}" font-size="9" text-anchor="end" fill="${LINE}">${z+1}</text>`;
  return s+'</svg>';
}
function viewCard(b){
  const side=SIDES_UI.some(x=>x[0]===ui.side)?ui.side:'f';
  return `<div class="card plan"><h2>Construção inteira</h2><div class="chips sides">${SIDES_UI.map(([i,t])=>`<button class="chip${side===i?' on':''}" data-side="${i}" aria-pressed="${side===i}">${t}</button>`).join('')}</div>${viewSVG(b,side)}<p class="fine">O que está mais longe aparece mais claro. Os números à esquerda são as camadas.</p></div>`;
}
/* visão 3D simples. to.cut: mostra só até essa camada; to.w e to.h: espaço a preencher */
function draw3D(b,cv,to={}){
  const w=world(b), COL=colors(b), {w:NX,d:NY}=b.geo, u=12, c=u*.866, H=w.top;
  const W=Math.ceil((NX+NY)*c)+8, Hh=Math.ceil((NX+NY)*.5*u+H*u)+8, fit=to.w&&to.h?Math.min(to.w/W,to.h/Hh):0, dpr=(window.devicePixelRatio||1)*(fit||1);
  const max=to.cut==='g'?0:+to.cut||Infinity;
  cv.width=W*dpr; cv.height=Hh*dpr; if(fit){cv.style.width=W*fit+'px';cv.style.height=Hh*fit+'px'} const g=cv.getContext('2d'); g.scale(dpr,dpr); g.lineWidth=.5; g.strokeStyle='rgba(59,42,68,.55)';
  const ox=4, oy=H*u+NX*.5*u+4;
  const P=(x,y,z)=>[ox+(x+y)*c, oy-((x-y)*.5*u+z*u)];
  const shade=(h,f)=>{const n=parseInt(h.slice(1),16);return `rgb(${(n>>16&255)*f|0},${(n>>8&255)*f|0},${(n&255)*f|0})`};
  const poly=(pts,col)=>{g.beginPath();pts.forEach((p,i)=>{const q=P(...p);i?g.lineTo(...q):g.moveTo(...q)});g.closePath();g.fillStyle=col;g.fill();g.stroke()};
  /* a água da piscina fica abaixo do chão; o resto do chão cobre a borda da frente */
  const DIP=-.5, inPool=(x,y)=>w.ground.get(x+','+y)==='pool';
  b.geo.pools.forEach(p=>{
    for(let x=p.x0;x<=p.x1;x++)for(let y=p.y0;y<=p.y1;y++)poly([[x,y,DIP],[x+1,y,DIP],[x+1,y+1,DIP],[x,y+1,DIP]],COL.pool);
    poly([[p.x0,p.y0,0],[p.x1+1,p.y0,0],[p.x1+1,p.y0,DIP],[p.x0,p.y0,DIP]],shade(COL.tile,.95));
    poly([[p.x1+1,p.y0,0],[p.x1+1,p.y1+1,0],[p.x1+1,p.y1+1,DIP],[p.x1+1,p.y0,DIP]],shade(COL.tile,.82));
  });
  for(let x=0;x<NX;x++)for(let y=0;y<NY;y++)if(!inPool(x,y))poly([[x,y,0],[x+1,y,0],[x+1,y+1,0],[x,y+1,0]],COL[w.ground.get(x+','+y)]||COL.grass);
  /* objeto solto: uma peça baixa só, no lugar de blocos cheios */
  const box=(x0,x1,y0,y1,z0,z1,col)=>{poly([[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1]],col);poly([[x0,y0,z0],[x0,y1,z0],[x0,y1,z1],[x0,y0,z1]],shade(col,.78));poly([[x0,y1,z0],[x1,y1,z0],[x1,y1,z1],[x0,y1,z1]],shade(col,.9))};
  const loose=p=>{
    const col=PALETTE[p.color].fill, z=p.z+(p.z===0&&inPool((p.x0+p.x1)>>1,(p.y0+p.y1)>>1)?DIP:0), cx=(p.x0+p.x1+1)/2, cy=(p.y0+p.y1+1)/2, rx=(p.x1-p.x0+1)/2-.1, ry=(p.y1-p.y0+1)/2-.1;
    const disc=(k,h,c)=>poly(Array.from({length:18},(_,i)=>[cx+rx*k*Math.cos(i*Math.PI/9),cy+ry*k*Math.sin(i*Math.PI/9),h]),c);
    if(/swim-ring/.test(p.ref)){disc(1,z+.25,shade(col,.8));disc(1,z+.4,col);disc(.45,z+.4,inPool(cx|0,cy|0)?COL.pool:shade(col,.6));return}
    if(p.ref==='beach-parasol'){box(cx-.08,cx+.08,cy-.08,cy+.08,z,z+p.h-.3,'#b08060');disc(1.15,z+p.h-.5,shade(col,.85));disc(.8,z+p.h-.25,col);return}
    box(p.x0+.12,p.x1+.88,p.y0+.12,p.y1+.88,z,z+(p.h===1?.5:p.h-.2),col);
  };
  const list=[]; [w.v,w.out].forEach(m=>m.forEach((t,k)=>{const [x,y,z]=k.split(',').map(Number);if(z<max)list.push([x,y,z,t,k])}));
  list.sort((a,b)=>(a[1]-a[0]+a[2])-(b[1]-b[0]+b[2]));
  /* a escada de mão é vazada: não esconde o que está atrás */
  const looseAt=k=>{const i=w.prop.get(k);return i!==undefined&&b.geo.props[i].shape==='objeto'?b.geo.props[i]:null};
  const solid=(x,y,z)=>{const t=z<max&&w.get(x,y,z);return t&&t!=='ladder'&&!(t==='prop'&&looseAt(x+','+y+','+z))};
  const rung=(a,c)=>{const p=P(...a),q=P(...c);g.moveTo(...p);g.lineTo(...q)};
  list.forEach(([x,y,z,t,k])=>{let col=fillOf(COL,w,t,k);
    const one=t==='prop'&&looseAt(k); if(one){if(x===one.x0&&y===one.y1&&z===one.z)loose(one);return}
    if(t==='ladder'){g.save();g.strokeStyle=col;g.lineWidth=1.8;g.beginPath();rung([x+.15,y+.5,z],[x+.15,y+.5,z+1]);rung([x+.85,y+.5,z],[x+.85,y+.5,z+1]);[.25,.75].forEach(h=>rung([x+.15,y+.5,z+h],[x+.85,y+.5,z+h]));g.stroke();g.restore();return} if(t==='roof'&&(x+y)%2)col=COL.roof2;
    if(!solid(x,y,z+1))poly([[x,y,z+1],[x+1,y,z+1],[x+1,y+1,z+1],[x,y+1,z+1]],col);
    if(!solid(x-1,y,z))poly([[x,y,z],[x,y+1,z],[x,y+1,z+1],[x,y,z+1]],shade(col,.78));
    if(!solid(x,y+1,z))poly([[x,y+1,z],[x+1,y+1,z],[x+1,y+1,z+1],[x,y+1,z+1]],shade(col,.9));
  });
}

/* ---------- materiais e etapas ---------- */
const tintName=p=>PALETTE[p].f;
const paintInfo=p=>PAINT[p]||[PALETTE[p].m[0].toUpperCase()+PALETTE[p].m.slice(1),null,'Cor a conferir'];
const mat=(b,id)=>b.mats.find(m=>m.id===id);
const rawName=r=>RAW[r][0];
function stepsOf(b,m){
  const k=s=>`${b.id}_${m.id}_${s}`;
  const list=m.get.map(([r,n])=>({key:k(r),icon:RAW[r][1],title:GET[r][0](n),sub:GET[r][1](n)}));
  list.push({key:k('craft'),icon:m.out||m.icon,title:'Fabricar na bancada',sub:m.craft});
  if(m.paint){const c=paintInfo(m.paint);list.push({key:k('paint'),icon:c[1],title:'Pintar de '+c[0].toLowerCase(),sub:PAINT[m.paint]?`${c[2].split(' (')[0]} vira tinta, depois Paint Balloon`:'Como obter esta tinta: a conferir no jogo'})}
  return list.map((s,i)=>({...s,title:`${i+1}. ${s.title}`,done:!!checks[s.key]}));
}
const pct=(a,b)=>b?Math.round(a/b*100):0;
const matDone=(b,m)=>stepsOf(b,m).every(s=>s.done);
const buildDone=b=>b.mats.filter(m=>matDone(b,m)).length;
function buildPct(b){let a=0,t=0;b.mats.forEach(m=>stepsOf(b,m).forEach(s=>{t++;if(s.done)a++}));return pct(a,t)}
/* móveis da parte de dentro: as mesmas etapas dos blocos, mais colocar no lugar */
const hasRecipe=r=>!!r&&typeof r==='object';
const recipeNote=(r,site,flag)=>r==='unknown'?'A conferir: item fora do catálogo':r==='exp'?'Requer o Expansion Pass; receita não conferida':flag==='evento'?'Item de evento, sem receita':flag==='dlc'?'Só no Bubbly Basin (pago), sem receita conferida':site?'Sem receita: vem de missão, loja ou achado':'Sem receita conferida';
const itemsOf=b=>b.rooms.flatMap(([room,items])=>items.map(([icon,name,q,recipe,key,kit,site,flag])=>({room,icon,name,q,recipe,key,kit,site,flag})));
function itemSteps(it){
  const {icon,q,recipe,key,room,kit,site,flag}=it, use=hasRecipe(recipe)?Object.entries(recipe):[];
  const list=use.map(([r,n])=>({key:`${key}_${r}`,icon:RAW[r][1],title:GET[r][0](n*q),sub:GET[r][1](n*q)}));
  if(use.length)list.push({key:key+'_craft',icon,title:kit?'Comprar o kit e construir':'Fabricar na bancada',sub:kit?'Kit na loja do PC; chame um Pokémon com Build':`${use.map(([r,n])=>`${n} ${rawName(r)}`).join(' + ')} para cada`});
  else list.push({key:key+'_craft',icon,title:'Conseguir o item',sub:recipeNote(recipe,site,flag)});
  list.push({key:key+'_place',icon:'floorw',title:'Colocar no lugar',sub:room===PROPS_ROOM?'Veja o número dela na planta':room});
  return list.map((s,i)=>({...s,title:`${i+1}. ${s.title}`,done:!!checks[s.key]}));
}
const itemDone=it=>itemSteps(it).every(s=>s.done);
/* material dos móveis: soma e marcas saem das etapas de cada móvel */
function interior(b){
  const t={};
  itemsOf(b).forEach(({q,recipe,key})=>{if(hasRecipe(recipe))for(const r in recipe){
    const u=t[r]=t[r]||{keys:[],n:0,got:0}, n=recipe[r]*q, k=`${key}_${r}`;
    u.keys.push(k); u.n+=n; if(checks[k])u.got+=n;
  }});
  return t;
}
function rawList(b){
  const map={};
  b.mats.forEach(m=>m.get.forEach(([r,n])=>{const key=`${b.id}_${m.id}_${r}`;(map[r]=map[r]||[]).push({key,n,got:checks[key]?n:0,label:m.name})}));
  const inside=interior(b);
  for(const r in inside){const {keys,n,got}=inside[r];(map[r]=map[r]||[]).push({key:keys.join(' '),n,got,label:'Móveis de dentro e pátio'+(got&&got<n?` · ${got} já separados`:'')})}
  return Object.entries(map).map(([r,uses])=>({r,uses,total:uses.reduce((a,u)=>a+u.n,0),done:uses.reduce((a,u)=>a+u.got,0)}));
}
function paintList(b){
  return [...new Set([...Object.keys(PAINT),...b.mats.map(m=>m.paint).filter(Boolean)])].map(p=>{const uses=b.mats.filter(m=>m.paint===p).map(m=>({key:`${b.id}_${m.id}_paint`,label:m.name,n:m.make,unit:m.unit}));return {p,uses,done:uses.filter(u=>checks[u.key]).length}}).filter(x=>x.uses.length);
}

/* {roof}, {trim}… nos textos viram o nome da cor atual */
const colorText=(b,s)=>s.replace(/\{(wall|inner|roof|trim|pillar|low)\}/g,(_,k)=>PALETTE[k==='low'?((b.geo.ground.lowwalls[0]||{}).color||'white'):b.look[k]].m);

/* ---------- telas ---------- */
const bar=p=>`<div class="bar" role="progressbar" aria-valuenow="${p}" aria-valuemin="0" aria-valuemax="100"><u style="width:${p}%"></u></div>`;
function nav(b,tab){
  return `<nav>${[['resumo','Resumo'],['materiais','Materiais'],['plantas','Plantas'],['passos','Passos']].map(([id,t])=>`<a href="#${b.id}-${id}" class="${tab===id?'on':''}"${tab===id?' aria-current="page"':''}><em></em>${t}</a>`).join('')}</nav>`;
}
const header=(back,href,title,sub)=>`<header class="hd"><a class="back" href="${href}">‹ ${back}</a><h1>${title}</h1>${sub?`<p>${sub}</p>`:''}</header>`;

function home(){
  const many=BUILDS.length>=3;
  const to=b=>'#'+b.id+(isDraft(b.id)?'-conferir':'-resumo'), tag=b=>isDraft(b.id)?'<span class="tag">Em conferência</span> ':'';
  const find=b=>`data-name="${b.name.toLowerCase()}" data-state="${buildPct(b)===100?'pronta':'fazendo'}"`;
  const card=b=>`<a class="card build" href="${to(b)}" ${find(b)}><img src="${photo(b)}" alt="${b.name}"><div class="pad">${tag(b)}<b>${b.name}</b><small>${b.size} · ${b.roomsLabel}</small>${bar(buildPct(b))}<small>${buildDone(b)} de ${b.mats.length} materiais prontos</small></div></a>`;
  const mini=b=>`<a class="card row mini" href="${to(b)}" ${find(b)}><img class="thumb" src="${photo(b)}" alt=""><div class="tx">${tag(b)}<b>${b.name}</b><span>${b.size}</span>${bar(buildPct(b))}</div><i class="chev">›</i></a>`;
  return `<header class="hd"><button class="out" data-act="sair">Sair</button><h1>Minhas construções</h1><p>${!BUILDS.length?'Nenhuma construção guardada':BUILDS.length===1?'1 construção guardada':BUILDS.length+' construções guardadas'}</p></header><main>
  ${many?`<input id="busca" class="search" type="search" placeholder="Buscar construção…" aria-label="Buscar construção"><div class="chips">${[['todas','Todas'],['fazendo','Construindo'],['pronta','Prontas']].map(([i,t],n)=>`<button class="chip${n?'':' on'}" data-filter="${i}">${t}</button>`).join('')}</div>`:''}
  ${BUILDS.map(many&&!WIDE.matches?mini:card).join('')}
  <a class="add" href="#nova"><span>+</span><b>Nova construção</b><small>Envie fotos ou vídeos do Pokopia</small></a>
  ${saveError?`<p class="msg" role="alert">${saveError}</p>`:''}
  ${TRASH.length?`<a class="tile menor trash" href="#excluidas">Excluídas (${TRASH.length})<span>→</span></a>`:''}<a class="tile menor" href="#copia">Cópia de segurança<span>→</span></a>${Cloud.admin?'<a class="tile menor" href="#prova">Testar IA<span>→</span></a>':''}</main>${undoBar()}`;
}
/* aviso com "Desfazer" logo depois de excluir; some sozinho, e a construção continua em Excluídas */
let justTrashed='', undoTimer=0;
function undoBar(){
  const b=justTrashed&&TRASH.find(x=>x.id===justTrashed);
  return b?`<div class="undo" role="status"><p><b>${b.name}</b> foi para Excluídas.</p><button data-act="desfazer-exclusao">Desfazer</button></div>`:'';
}
function offerUndo(id){
  justTrashed=id; clearTimeout(undoTimer);
  undoTimer=setTimeout(()=>{justTrashed='';const e=document.querySelector('.undo');if(e)e.remove()},10000);
}
function excluidas(){
  const left=n=>n<1?'Sai hoje':n===1?'Sai em 1 dia':`Sai em ${n} dias`;
  return header('Construções','#home','Excluídas',`Ficam aqui por ${TRASH_DAYS} dias`)+`<main>
  ${saveError?`<p class="msg" role="alert">${saveError}</p>`:''}
  ${TRASH.map(b=>`<div class="card gone"><div class="row"><img class="thumb" src="${photo(b)}" alt=""><div class="tx"><b>${b.name}</b><span>${left(daysLeft(b.id))}</span></div></div>
  <button class="btn" data-act="restaurar" data-id="${b.id}">Restaurar</button>
  <button class="btn white" data-act="excluir-agora" data-id="${b.id}">${armed==='excluir-agora'+b.id?'Toque de novo para apagar de vez':'Excluir agora'}</button></div>`).join('')||'<p class="tip">Nenhuma construção excluída.</p>'}
  ${TRASH.length?'<p class="fine">Restaurar traz de volta a planta, as fotos e o progresso. Depois do prazo, ou em "Excluir agora", tudo é apagado e não dá para recuperar.</p>':''}</main>`;
}
function resumo(b){
  return `<header class="hero"><a class="back" href="#home">‹ Construções</a>${nameBlock(b,'h1')}<button class="photo" data-zoom="${b.id}"><img src="${photo(b)}" alt="Imagem original da ${b.name}"></button></header><main class="after-hero">
  <p class="progress-label">${buildDone(b)} de ${b.mats.length} materiais prontos</p>${bar(buildPct(b))}
  <a class="tile yellow" href="#${b.id}-materiais">Lista de materiais<span>→</span></a>
  <a class="tile green" href="#${b.id}-plantas">Plantas por camada<span>→</span></a>
  <a class="tile pink" href="#${b.id}-passos">Passo a passo<span>→</span></a>
  ${b.rooms.length?`<a class="tile" href="#${b.id}-dentro">${b.geo.props.length?'Móveis e objetos':'Parte de dentro'}<span>→</span></a>`:''}
  <a class="tile" href="#${b.id}-conferir">Pedir ajuste<span>✎</span></a>
  ${(lastVersion(b.id)||{}).lite?`<p class="tip">Feita pelo ${nomeModelo('reserva')}. <a class="more" href="#${b.id}-conferir">Ver opções ›</a></p>`:''}
  <p class="fine">${b.disclaimer}</p>
  <button class="btn white" data-act="excluir">Excluir construção</button></main>${nav(b,'resumo')}`;
}
function materiais(b){
  const chips=`<div class="chips">${[['fab','Fabricar'],['col','Coletar'],['pin','Pintar']].map(([i,t])=>`<button class="chip${ui.chip===i?' on':''}" data-chip="${i}" aria-pressed="${ui.chip===i}">${t}</button>`).join('')}</div>`;
  const card=(open,icon,name,sub,p)=>`<button class="card row" data-open="${open}"><img src="${img(icon)}" alt=""><div class="tx"><b>${name}</b><span>${sub}</span>${bar(p)}</div><i class="chev">›</i></button>`;
  let cards='';
  if(ui.chip==='fab')cards=b.mats.map(m=>{const s=stepsOf(b,m);return card('m:'+m.id,m.icon,m.name,`${m.make} ${m.unit}`,pct(s.filter(x=>x.done).length,s.length))}).join('');
  if(ui.chip==='col')cards=rawList(b).map(x=>card('r:'+x.r,RAW[x.r][1],rawName(x.r),`${x.total} no total`,pct(x.done,x.total))).join('');
  if(ui.chip==='pin')cards=paintList(b).map(x=>card('p:'+x.p,paintInfo(x.p)[1],'Tinta '+tintName(x.p),x.uses.map(u=>u.label).join(', '),pct(x.done,x.uses.length))).join('');
  return header(b.name,`#${b.id}-resumo`,'Materiais','Toque em qualquer cartão')+`<main>${chips}${cards}</main>${nav(b,'materiais')}`;
}
const layersOf=b=>[['g','Chão'],...Array.from({length:world(b).floors},(_,i)=>[String(i+1),String(i+1)]),['t','Tudo']];
const layerName=l=>l==='g'?'Chão e área externa':l==='t'?'Tudo visto de cima':'Camada '+l;
const PLAN_MODES=[['camada','Por camada'],['fachada','Fachadas']], planMode=()=>ui.plan==='fachada'?'fachada':'camada';
const planModes=()=>`<div class="chips" id="pedacos">${PLAN_MODES.map(([i,t])=>`<button class="chip${planMode()===i?' on':''}" data-plan="${i}" aria-pressed="${planMode()===i}">${t}</button>`).join('')}</div>`;
const card3D=()=>`<div class="card plan"><h2>Projeto em 3D</h2><canvas id="iso" aria-label="Modelo 3D em blocos"></canvas><p class="fine">Visto pela frente, à esquerda. Versão simplificada: volumes e cores.</p></div>`;
/* legenda da camada; objeto pronto conta como 1 peça, não em blocos */
function legend(b,counts){
  const COL=colors(b), keys=Object.keys(counts).filter(k=>k!=='tree'&&!k.startsWith('prop:')), groups=new Map();
  Object.keys(counts).filter(k=>k.startsWith('prop:')).map(k=>+k.slice(5)).sort((x,y)=>x-y).forEach(i=>{const n=b.geo.props[i].name;groups.set(n,[...(groups.get(n)||[]),i])});
  const li=(c,t)=>`<li><i style="background:${c}"></i>${t}</li>`, sw=k=>{const [t,c]=k.split(':');return c?PALETTE[c].fill:COL[t]};
  const rows=keys.map(k=>li(sw(k),`${counts[k]} ${legendName(b,k)}`)).concat([...groups].map(([n,is])=>li(PALETTE[b.geo.props[is[0]].color].fill,`<span>${n} ${is.map(i=>`<b class="no">${i+1}</b>`).join('')}</span>`)));
  return rows.length?`<ul class="legend">${rows.join('')}</ul>`:'';
}
function plantas(b){
  const modes=planModes();
  const original=(i=0)=>`<figure class="card original"><button class="photo flat" data-zoom="${b.id}" data-photo="${i}"><img src="${photo(b,i)}" alt="Imagem original"></button><figcaption>Imagem original · toque para ampliar e comparar</figcaption></figure>`;
  const LAYERS=layersOf(b), layer=LAYERS.some(l=>l[0]===ui.layer)?ui.layer:'1';
  let body='';
  if(planMode()==='camada'){
    const {svg,counts}=planSVG(b,layer), i=LAYERS.findIndex(l=>l[0]===layer);
    body=`<div class="layers">${LAYERS.map(([l,t])=>`<button class="layer${layer===l?' on':''}" data-layer="${l}">${t}</button>`).join('')}</div>
    <div class="card plan"><h2>${layerName(layer)}</h2>${svg}${gradeBarra(b,layer,false)}
    ${legend(b,counts)}
    <p class="fine">1 quadrado = 1 bloco. Linhas mais fortes a cada 5.${+layer>1?' Cinza claro mostra a camada de baixo.':''}</p></div>
    <div class="pager"><button class="btn white" data-layer="${LAYERS[Math.max(0,i-1)][0]}"${i<=0?' disabled':''}>‹ Anterior</button><button class="btn" data-layer="${LAYERS[Math.min(LAYERS.length-1,i+1)][0]}"${i>=LAYERS.length-1?' disabled':''}>Próxima ›</button></div>`;
  }else{
    let tw=0,td=0; const COL=colors(b); let shown=0;
    body=b.facades.map(f=>{const r=facadeSVG(b,f);tw+=r.win;td+=r.door;const ref=b.photos.length>1&&f.photo!==shown?original(shown=f.photo):'';return ref+`<div class="card plan"><h2>${f.name}</h2>${r.svg}<ul class="legend"><li><i style="background:${COL.win}"></i>${r.win} janelas</li>${r.door?`<li><i style="background:${COL.door}"></i>${r.door} ${r.door===1?'porta':'portas'}</li>`:''}</ul></div>`}).join('');
    body=viewCard(b)+(b.facades.length?`<div class="total">Total por fora: <b>${tw} blocos de janela</b> e <b>${td} ${td===1?'porta':'portas'}</b></div>`+body+`<p class="fine">Os números à esquerda são as camadas. Cinza é parede escondida por outro volume.</p>`:'');
  }
  return header(b.name,`#${b.id}-resumo`,'Plantas','Compare com a imagem original')+`<main>${original()}${card3D()}${modes}${body}
  ${b.tip?`<p class="tip">${b.tip}</p>`:''}</main>${nav(b,'plantas')}`;
}
function passos(b){
  const keys=b.steps.map((_,i)=>`${b.id}_passo_${i+1}`), n=keys.filter(k=>checks[k]).length;
  return header(b.name,`#${b.id}-resumo`,'Passo a passo',`${n} de ${keys.length} passos feitos`)+`<main>${b.steps.map(([t,d,go],i)=>{const k=keys[i],on=!!checks[k];
    const link=go==='d'?`<a class="more" href="#${b.id}-dentro">Ver os móveis ›</a>`:go?`<button class="more" data-go="${go}">Ver planta ›</button>`:'';
    return `<div class="card step${on?' done':''}"><div class="num">${i+1}</div><div class="tx"><b>${t}</b><p>${colorText(b,d)}</p>${link}</div><button class="ck${on?' on':''}" data-check="${k}" aria-pressed="${on}" aria-label="Marcar passo ${i+1}">✓</button></div>`}).join('')}</main>${nav(b,'passos')}`;
}
function dentro(b){
  const all=itemsOf(b), ready=all.filter(itemDone).length;
  const row=it=>{
    const s=itemSteps(it), done=s.filter(x=>x.done).length, on=done===s.length;
    const m=hasRecipe(it.recipe)?Object.entries(it.recipe).map(([k,a])=>`${a*it.q} ${rawName(k)}`).join(', ')+(it.flag==='dlc'?' · Bubbly Basin (pago)':''):recipeNote(it.recipe,it.site,it.flag);
    return `<div class="item"><button class="it" data-open="i:${it.key}"><img src="${img(it.icon)}" alt=""><span class="tx"><b>${it.name}</b><span>${m}</span>${done&&!on?`<span class="part">${done} de ${s.length} etapas prontas</span>`:''}</span><strong>×${it.q}</strong></button><button class="ck${on?' on':''}" data-check="${s.map(x=>x.key).join(' ')}" aria-pressed="${on}" aria-label="Marcar ${it.name} como pronto">✓</button></div>`;
  };
  let at=0;
  const rooms=b.rooms.map(([room,items])=>`<h2 class="sec">${room}</h2><div class="card list">${items.map(()=>row(all[at++])).join('')}</div>`).join('');
  return header(b.name,`#${b.id}-resumo`,b.geo.props.length?'Móveis e objetos':'Parte de dentro',b.roomsNote)+`<main>${all.length?`<p class="progress-label">${ready} de ${all.length} itens prontos</p>${bar(pct(ready,all.length))}`:''}${b.source?`<a class="tile" href="${b.source.url}" target="_blank" rel="noopener noreferrer">Fotos e vídeo de ${b.source.label}<span>↗</span></a>`:''}${rooms}
  <p class="fine">Toque num item para ver as etapas. O total de materiais está em Materiais, na aba Coletar, e as marcas valem nos dois lugares.</p></main>${nav(b,'resumo')}`;
}

function drawnText(b,c){
  const n=plasterCounts(b,c), p=[n.wall&&`${n.wall} nas paredes`,n.inner&&`${n.inner} nas divisórias`,n.low&&`${n.low} no muro`].filter(Boolean);
  return p.join(', ')||'0 blocos';
}

/* ---------- painel (sheet) ---------- */
let open=null;
const node=(s,last,dis)=>`<button class="node${last?' last':''}" data-check="${s.key}" aria-pressed="${s.done}"><span class="ic${s.done?' on':''}"><img src="${img(s.icon)}" alt=""></span><span class="tx"><b>${s.title}</b><span>${s.sub}</span></span><span class="ck${s.done?' on':''}">✓</span></button>`;
const io=(ins,outs)=>`<div class="card recipe"><div class="ins">${ins.map(([i,t])=>`<figure><img src="${img(i)}" alt=""><figcaption>${t}</figcaption></figure>`).join('')}</div><span class="arrow">→</span><div class="ins">${outs.map(([i,t])=>`<figure><img src="${img(i)}" alt=""><figcaption>${t}</figcaption></figure>`).join('')}</div></div>`;
function sheetHTML(b){
  const [type,id]=open.split(':'); let title,sub,p,body='';
  if(type==='m'){
    const m=mat(b,id), s=stepsOf(b,m), done=s.filter(x=>x.done).length, next=s.findIndex(x=>!x.done);
    title=m.name; sub=`${m.make} ${m.unit} · ${done} de ${s.length} etapas prontas`; p=pct(done,s.length);
    body=s.map((x,i)=>node(x,i===s.length-1)).join('')+io(m.get.map(([r,n])=>[RAW[r][1],`${n} ${rawName(r)}`]),[[m.icon,`${m.make} ${m.unit}`]]);
    if(m.calc==='win'){const rows=b.facades.map(f=>[f.name,facadeData(b,f).win]);const t=rows.reduce((a,r)=>a+r[1],0);
      body+=`<div class="card where"><h3>Onde vai cada bloco (${t} no total)</h3>${rows.map(([n,v])=>`<div><span>${n}</span><b>${v}</b></div>`).join('')}<p class="fine">Fabricando ${m.make}, sobram ${m.make-t}.</p><button class="more" data-go="f">Ver nas fachadas ›</button></div>`}
    body+=`<p class="note"><b>${m.desc}.</b> ${m.use}.${m.calc==='wall'?` O desenho usa ${drawnText(b,m.paint||b.look.wall)}; o resto é folga.`:''} ${m.note||''}</p>`;
    body+=next<0?`<button class="btn white" data-uncheck="${s.map(x=>x.key).join(' ')}">Desmarcar tudo</button>`:`<button class="btn" data-check="${s[next].key}">Concluir etapa ${next+1}</button>`;
  }else if(type==='i'){
    const it=itemsOf(b).find(x=>x.key===id), s=itemSteps(it), done=s.filter(x=>x.done).length, next=s.findIndex(x=>!x.done), un=`${it.q} ${it.q===1?'unidade':'unidades'}`;
    title=it.name; sub=`${un} · ${done} de ${s.length} etapas prontas`; p=pct(done,s.length);
    body=s.map((x,i)=>node(x,i===s.length-1)).join('')+(hasRecipe(it.recipe)?io(Object.entries(it.recipe).map(([r,n])=>[RAW[r][1],`${n*it.q} ${rawName(r)}`]),[[it.icon,un]]):'');
    if(it.flag==='dlc')body+=`<p class="note">Faz parte do Bubbly Basin, conteúdo pago do jogo.</p>`;
    if(it.site)body+=`<a class="more site" href="https://pokopiaworld.org/items/${it.site}" target="_blank" rel="noopener noreferrer">Ver a foto do item no Pokopia World ↗</a>`;
    body+=next<0?`<button class="btn white" data-uncheck="${s.map(x=>x.key).join(' ')}">Desmarcar tudo</button>`:`<button class="btn" data-check="${s[next].key}">Concluir etapa ${next+1}</button>`;
  }else if(type==='r'){
    const x=rawList(b).find(q=>q.r===id); title=rawName(id); sub=`${x.total} no total · ${x.done} já separados`; p=pct(x.done,x.total);
    body=`<div class="card how"><img src="${img(RAW[id][1])}" alt=""><p><b>Como conseguir</b>${RAW[id][2]}</p></div><h3>Para que vai usar</h3>`+x.uses.map((u,i)=>node({key:u.key,icon:RAW[id][1],title:`${u.n} ${rawName(id)}`,sub:u.label,done:u.got===u.n},i===x.uses.length-1)).join('');
    if(id==='glass')body+=`<p class="note">Para isso, junte <b>${x.total} de areia</b> (ou Volcanic ash, ou Sandstone).</p>`;
    if(id==='lumber')body+=`<p class="note">Para isso, junte <b>${Math.ceil(x.total/5)} Small logs</b>.</p>`;
  }else{
    const x=paintList(b).find(q=>q.p===id), c=paintInfo(id); title='Tinta '+tintName(id); sub=`${x.done} de ${x.uses.length} itens pintados`; p=pct(x.done,x.uses.length);
    body=`<div class="card how"><img src="${img(c[1])}" alt=""><p><b>${c[2]}</b>${PAINT[id]?'Libere o Smearguru (Bleak Beach). Um Pokémon com Crush transforma a fruta em tinta. Depois faça Paint Balloons na bancada. Teste em um bloco antes.':'Ainda não conferimos como obter esta tinta. Confira no jogo.'}</p></div><h3>O que pintar</h3>`+x.uses.map((u,i)=>node({key:u.key,icon:mat(b,u.key.split('_')[1]).icon,title:u.label,sub:`${u.n} ${u.unit}`,done:!!checks[u.key]},i===x.uses.length-1)).join('');
  }
  return `<div class="backdrop" data-close></div><div class="panel" role="dialog" aria-modal="true" aria-label="${title}"><div class="grab"></div><div class="ph"><div><h2>${title}</h2><small>${sub}</small></div><button class="x" data-close aria-label="Fechar">✕</button></div>${bar(p)}${body}</div>`;
}

/* ---------- rota e eventos ---------- */
function current(){
  const [id,tab]=location.hash.slice(1).split('-');
  const b=BUILDS.find(x=>x.id===id);
  return b?{b,tab:isDraft(b.id)?'conferir':tab||'resumo'}:{b:null,tab:id==='nova'||id==='excluidas'||id==='copia'||id==='prova'&&Cloud.admin?id:'home'};
}
/* a tela é refeita a cada mudança: devolve o cursor e, no computador, também o foco e a rolagem dos painéis */
function keepPlace(wide){
  const a=document.activeElement, hash=location.hash, tops=wide?[...document.querySelectorAll('[data-keep]')].map(e=>[e.dataset.keep,e.scrollTop]):[];
  const field=a&&(a.id==='nome'||a.id==='pedido')&&[a.id,a.selectionStart,a.selectionEnd];
  const same=wide&&a&&app.contains(a)?[...a.attributes].filter(x=>x.name.startsWith('data-')).map(x=>`[${x.name}="${CSS.escape(x.value)}"]`).join(''):'';
  return ()=>{
    if(field){const f=document.getElementById(field[0]);if(f){f.focus({preventScroll:true});f.setSelectionRange(field[1],field[2])}}
    else if(same){const f=app.querySelector(same);if(f)f.focus({preventScroll:true})}
    if(hash===location.hash)tops.forEach(([k,y])=>{const e=document.querySelector(`[data-keep="${k}"]`);if(e)e.scrollTop=y});
  };
}
function render(){
  if(!started)return;
  const {b,tab}=current(), wide=WIDE.matches, back=keepPlace(wide);
  document.body.classList.toggle('na-mesa',!!b&&wide);
  app.innerHTML=!b?({nova,excluidas,copia:telaCopia,prova:telaProva}[tab]||home)():wide?mesa(b,tab):({resumo,materiais,plantas,passos,dentro,conferir}[tab]||resumo)(b);
  back();
  const cv=document.getElementById('iso'); if(b&&wide)deskDraw(b); else if(cv)draw3D(b,cv); else if(tab==='prova')desenharProva();
  if(open&&b){const old=sheet.querySelector('.panel'), top=old?old.scrollTop:0; sheet.innerHTML=sheetHTML(b); sheet.hidden=false; sheet.querySelector('.panel').scrollTop=top; if(old)sheet.classList.add('still')}
  else{sheet.hidden=true;sheet.innerHTML='';sheet.classList.remove('still')}
  document.body.style.overflow=(open&&b)?'hidden':'';
}
/* "Ver planta" leva direto às camadas, que ficam abaixo do 3D */
let toPieces=false;
const showPieces=()=>{toPieces=false;const e=document.getElementById('pedacos');if(e)e.scrollIntoView();else window.scrollTo(0,0)};
window.addEventListener('hashchange',()=>{open=null;resetStudio();pedido=levar;levar='';zoom.hidden=true;render();if(toPieces)showPieces();else window.scrollTo(0,0)});
document.addEventListener('click',e=>{
  const t=e.target.closest('[data-open],[data-close],[data-check],[data-uncheck],[data-chip],[data-plan],[data-layer],[data-side],[data-go],[data-zoom],[data-filter]');
  if(!t)return; const d=t.dataset, {b}=current();
  if('open' in d){open=d.open;render()}
  else if('close' in d){open=null;render()}
  else if('check' in d){const keys=d.check.split(' ');setCheck(keys,!keys.every(k=>checks[k]))}
  else if('uncheck' in d){setCheck(d.uncheck.split(' '),false)}
  else if('chip' in d){ui.chip=d.chip;saveLocal();render()}
  else if('plan' in d){ui.plan=d.plan;saveLocal();render()}
  else if('layer' in d){ui.layer=d.layer;saveLocal();render()}
  else if('side' in d){ui.side=d.side;saveLocal();render()}
  else if('go' in d&&WIDE.matches)deskGo(d.go);
  else if('go' in d){open=null; if(d.go==='f')ui.plan='fachada'; else{ui.plan='camada';ui.layer=d.go} saveLocal(); const h='#'+b.id+'-plantas'; if(location.hash===h){render();showPieces()}else{toPieces=true;location.hash=h}}
  else if('zoom' in d){const x=BUILDS.find(q=>q.id===d.zoom); if(!x){zoom.hidden=true;return}
    zoom.innerHTML=`<button class="x" data-zoom="" aria-label="Fechar imagem">✕</button><div class="scroll"${WIDE.matches?' data-zoom=""':''}><img src="${photo(x,+d.photo||0)}" alt="Imagem original ampliada"></div><p>Arraste para os lados</p>`; zoom.hidden=false}
  else if('filter' in d){document.querySelectorAll('[data-filter]').forEach(c=>c.classList.toggle('on',c===t));filter()}
});
function filter(){
  const q=(document.getElementById('busca')?.value||'').toLowerCase(), f=document.querySelector('[data-filter].on')?.dataset.filter||'todas';
  document.querySelectorAll('[data-name]').forEach(c=>c.hidden=!(c.dataset.name.includes(q)&&(f==='todas'||c.dataset.state===f)));
}
document.addEventListener('input',e=>{if(e.target.id==='busca')filter()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(!open&&!renaming&&zoom.hidden)deskPhoto=null;open=null;renaming=false;zoom.hidden=true;render()}});
function startApp(){started=true;reload();render()}
