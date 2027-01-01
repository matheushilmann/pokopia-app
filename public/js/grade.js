/* ===================== EIXOS X e Y NAS CAMADAS =====================
   Passar o mouse mostra a posição; clicar marca um quadrado, e clicar em outro marca a
   área entre os dois. A marca continua ao trocar de camada e pode ir para o pedido.
   Na tela tudo conta a partir de 1; para a IA, a partir de 0 (paraIA faz a troca).
   =================================================================== */
const CEL=12;
let marca=null, marcaDe='', levar='';
const areaMarcada=()=>marca&&{x0:Math.min(marca.x0,marca.x1),x1:Math.max(marca.x0,marca.x1),y0:Math.min(marca.y0,marca.y1),y1:Math.max(marca.y0,marca.y1)};
const faixa=(n,a,b)=>a===b?`${n}${a+1}`:`${n}${a+1} a ${b+1}`;
const nomeArea=m=>`${faixa('x',m.x0,m.x1)}, ${faixa('y',m.y0,m.y1)}`;
const nomeCamada=l=>l==='g'?'chão':l==='t'?'':'camada '+l;
/* o que há naquele quadrado, na camada aberta */
function oQueHa(b,layer,x,y){
  const w=world(b);
  const nome=(t,k)=>!t?'':t==='prop'?b.geo.props[w.prop.get(k)].name:t==='wall'||t==='inner'||t==='low'?legendName(b,t+(w.tint.get(k)?':'+w.tint.get(k):'')):LABEL[t]||'';
  if(layer==='g'){const k=x+','+y+',0', t=w.v.get(k)||w.out.get(k);return nome(t,k)||LABEL[w.ground.get(x+','+y)]||'grama'}
  if(layer==='t'){for(let z=w.top-1;z>=0;z--){const k=x+','+y+','+z, t=w.get(x,y,z);if(t)return `${nome(t,k)} (camada ${z+1})`}return LABEL[w.ground.get(x+','+y)]||'grama'}
  const k=x+','+y+','+(+layer-1); return nome(w.v.get(k),k)||'vazio';
}
function gradeExtra(b){
  if(marcaDe!==b.id){marca=null;marcaDe=b.id}
  const {w:NX,d:NY}=b.geo, m=areaMarcada(), C=CEL;
  const eixos=`<g class="eixos" font-size="11" font-weight="800" fill="#b92c63"><text x="${NX*C/2}" y="-16" text-anchor="middle">X →</text><text x="-29" y="${NY*C/2}" text-anchor="middle" transform="rotate(90 -29 ${NY*C/2})">Y →</text></g>`;
  const sel=m?`<g class="marca"><rect x="${m.x0*C}" y="${m.y0*C}" width="${(m.x1-m.x0+1)*C}" height="${(m.y1-m.y0+1)*C}" fill="#e85d92" fill-opacity=".28" stroke="#b92c63" stroke-width="2.2"/><path d="M${m.x0*C} ${m.y0*C}V0M${(m.x1+1)*C} ${m.y0*C}V0M${m.x0*C} ${m.y0*C}H0M${m.x0*C} ${(m.y1+1)*C}H0" stroke="#b92c63" stroke-width="1" stroke-dasharray="3 2"/></g>`:'';
  return eixos+sel+`<g class="mira" visibility="hidden" pointer-events="none"><rect class="mx" y="0" width="${C}" height="${NY*C}" fill="#3b2a44" fill-opacity=".1"/><rect class="my" x="0" width="${NX*C}" height="${C}" fill="#3b2a44" fill-opacity=".1"/></g>`;
}
/* linha com a posição, embaixo do desenho */
function gradeBarra(b,layer,temPedido){
  const m=areaMarcada();
  return `<div class="posicao"><p data-pos aria-live="polite">${m?`<b>${nomeArea(m)}</b> ${m.x0===m.x1&&m.y0===m.y1?oQueHa(b,layer,m.x0,m.y0):`${m.x1-m.x0+1} × ${m.y1-m.y0+1} quadrados`}`:'Toque num quadrado para ver a posição. Toque em outro para marcar a área.'}</p>
    ${m?`<div><button class="more" data-grade="usar" data-onde="${temPedido?'aqui':'ajuste'}">Usar no pedido</button><button class="more" data-grade="limpar">Limpar</button></div>`:''}</div>`;
}
function quadrado(svg,e){
  const p=svg.createSVGPoint(); p.x=e.clientX; p.y=e.clientY;
  const q=p.matrixTransform(svg.getScreenCTM().inverse()), x=Math.floor(q.x/CEL), y=Math.floor(q.y/CEL);
  return x>=0&&y>=0&&x<+svg.dataset.w&&y<+svg.dataset.h?{x,y}:null;
}
document.addEventListener('pointermove',e=>{
  if(e.pointerType!=='mouse')return;
  const svg=e.target.closest&&e.target.closest('svg.grade');
  document.querySelectorAll('svg.grade .mira').forEach(g=>{if(!svg||!svg.contains(g))g.setAttribute('visibility','hidden')});
  if(!svg)return;
  const q=quadrado(svg,e), g=svg.querySelector('.mira'), {b}=current(), pos=document.querySelector('[data-pos]');
  g.setAttribute('visibility',q?'visible':'hidden'); if(!q||!b)return;
  g.querySelector('.mx').setAttribute('x',q.x*CEL); g.querySelector('.my').setAttribute('y',q.y*CEL);
  if(pos&&!marca)pos.innerHTML=`<b>x${q.x+1}, y${q.y+1}</b> ${oQueHa(b,svg.dataset.camada,q.x,q.y)}`;
});
document.addEventListener('click',e=>{
  const svg=e.target.closest('svg.grade');
  if(svg){
    const q=quadrado(svg,e); if(!q)return;
    marca=marca&&marca.x0===marca.x1&&marca.y0===marca.y1&&(marca.x0!==q.x||marca.y0!==q.y)?{...marca,x1:q.x,y1:q.y}:{x0:q.x,x1:q.x,y0:q.y,y1:q.y};
    render(); return;
  }
  const t=e.target.closest('[data-grade]'); if(!t)return;
  if(t.dataset.grade==='usar'){
    const {b}=current(), layer=layersOf(b).some(l=>l[0]===ui.layer)?ui.layer:'1', texto='('+[nomeArea(areaMarcada()),nomeCamada(layer)].filter(Boolean).join(', ')+') ';
    escolha=null;
    if(t.dataset.onde==='aqui'){pedido=(pedido&&!/\s$/.test(pedido)?pedido+' ':pedido)+texto;render();const f=document.getElementById('pedido');f.focus();f.setSelectionRange(f.value.length,f.value.length);return}
    levar=texto; location.hash='#'+b.id+'-conferir'; return;
  }
  marca=null; render();
});
/* "x6 a 13", "y 7", "camada 3" e "3ª camada" do pedido viram a contagem da planta da IA */
function paraIA(t){
  const menos=n=>Math.max(0,+n-1);      // "8 x 6 blocos" é tamanho, não posição
  return t.replace(/\b([xy])\s*[=:]?\s*(\d{1,2})(?:\s*(?:a|ao|até|-|–)\s*(?:[xy]\s*)?(\d{1,2}))?\b/gi,(tudo,e,a,z,em,frase)=>/\d\s*$/.test(frase.slice(0,em))?tudo:z?`${e.toLowerCase()}=${menos(a)} a ${e.toLowerCase()}=${menos(z)}`:`${e.toLowerCase()}=${menos(a)}`)
    .replace(/\bcamadas\s+(\d{1,2})\s*(?:a|até|e|-|–)\s*(\d{1,2})\b/gi,(_,a,z)=>`camadas z=${menos(a)} a z=${menos(z)}`)
    .replace(/\bcamada\s+(\d{1,2})\b/gi,(_,a)=>`camada z=${menos(a)}`)
    .replace(/\b(\d{1,2})[ªa]\s+camada\b/gi,(_,a)=>`camada z=${menos(a)}`);
}
