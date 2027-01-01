/* ===================== TELA DE COMPUTADOR: MESA DE OBRA =====================
   Passos à esquerda, desenho no meio e materiais à direita, tudo à vista.
   No celular nada daqui aparece: as telas continuam em app.js e studio.js.
   ============================================================================ */
const WIDE=matchMedia('(min-width:1024px)');
const STAGES=[['d3','3D'],['camada','Camadas'],['fachada','Fachadas']];
/* o que está aberto agora; recomeça ao trocar de construção */
let deskHash='', deskId='', deskLeft='passos', deskRight='fab', deskStage='d3', deskStep=null, deskPhoto=null, deskCut='t';

/* endereços do celular continuam valendo: cada um abre o painel correspondente */
function deskRoute(b,tab){
  if(location.hash===deskHash)return;
  if(b.id!==deskId){deskId=b.id;deskLeft='passos';deskRight='fab';deskStage='d3';deskStep=null;deskCut='t'}
  deskHash=location.hash; deskPhoto=null;
  if(tab==='conferir')deskLeft='ajustes';
  else if(tab==='passos'||tab==='resumo')deskLeft='passos';
  else if(tab==='dentro'&&b.rooms.length)deskRight='mov';
  else if(tab==='plantas')deskStage=ui.plan==='fachada'?'fachada':'camada';
}
/* "Ver na planta" troca só o desenho do meio */
function deskGo(go){
  open=null; deskPhoto=null;
  if(go==='f')deskStage='fachada'; else{deskStage='camada';ui.layer=go;saveLocal()}
  render();
}
const deskTabs=(list,on,key)=>`<div class="tabs">${list.map(([id,t])=>`<button class="tab${on===id?' on':''}" data-desk="${key}:${id}" aria-pressed="${on===id}">${t}</button>`).join('')}</div>`;

/* ---------- esquerda ---------- */
function deskSteps(b){
  const keys=b.steps.map((_,i)=>`${b.id}_passo_${i+1}`), next=keys.findIndex(k=>!checks[k]), at=deskStep===null?next:deskStep;
  return `<ol class="steps">${b.steps.map(([t,d,go],i)=>{
    const k=keys[i], on=!!checks[k], num=`<button class="n${on?' ok':''}" data-check="${k}" aria-pressed="${on}" aria-label="Marcar passo ${i+1}, ${t}">${on?'✓':i+1}</button>`;
    if(i!==at)return `<li class="${on?'done':''}">${num}<button class="t" data-desk="step:${i}" aria-expanded="false">${t}</button></li>`;
    const link=go==='d'?'<button class="more" data-desk="right:mov">Ver os móveis</button>':go?`<button class="more" data-go="${go}">Ver na planta</button>`:'';
    return `<li class="now">${num}<div><button class="t" data-desk="step:${i}" aria-expanded="true">${t}</button><p>${colorText(b,d)}</p><div class="do"><button class="btn white" data-check="${k}" data-stepdone>${on?'Desmarcar':'Marcar como feito'}</button>${link}</div></div></li>`}).join('')}</ol>
  ${next<0&&b.steps.length?'<p class="tip"><b>Tudo pronto!</b> Todos os passos estão feitos.</p>':''}${b.tip?`<p class="tip">${b.tip}</p>`:''}<p class="fine">${b.disclaimer}</p>`;
}
function deskLeftPanel(b,draft){
  const error=saveError?`<p class="msg" role="alert">${saveError}</p>`:'', changes=historyCard(b), n=obras[b.id]?obras[b.id].versions.length-1:0;
  if(draft)return `<div class="ttl"><h2>Conferir</h2></div><div class="scroll" data-keep="l">${error}<p class="lead">Compare o desenho com a foto original e peça os ajustes que faltarem. Depois, salve.</p>${liteNotice(b)}${summaryCard(b)}${fielCard(b)}${changes}</div>`;
  const fixes=deskLeft==='ajustes', notice=liteNotice(b);
  return deskTabs([['passos','Passo a passo'],['ajustes','Ajustes'+(n?` (${n})`:'')]],fixes?'ajustes':'passos','left')
    +`<div class="scroll" data-keep="l${fixes?'a':'p'}">${error}${fixes?notice+fielCard(b)+(changes||'<p class="lead">Nenhum ajuste feito. Escreva o que mudar no campo embaixo do desenho.</p>')
      :(notice?`<p class="tip">Planta feita pelo ${nomeModelo('reserva')}. <button class="more" data-desk="left:ajustes">Ver opções</button></p>`:'')+deskSteps(b)}</div>`;
}

/* ---------- direita ---------- */
function deskRightPanel(b){
  const tabs=[['fab','Fabricar'],['col','Coletar'],['pin','Pintar'],...(b.rooms.length?[['mov',b.geo.props.length?'Objetos':'Móveis']]:[])], on=tabs.some(t=>t[0]===deskRight)?deskRight:'fab';
  const row=(open,icon,name,sub,qty,keys)=>{
    const got=keys.filter(k=>checks[k]).length, all=got===keys.length;
    return `<li class="${all?'done':''}"><button class="ck${all?' on':''}" data-check="${keys.join(' ')}" aria-pressed="${all}" aria-label="Marcar ${name} como pronto">✓</button><button class="mt" data-open="${open}"><img src="${img(icon)}" alt=""><span><b>${name}</b><small>${got&&!all?`${got} de ${keys.length} etapas prontas`:sub}</small></span><strong>${qty}</strong></button></li>`;
  };
  const list=rows=>`<ul class="mats">${rows.join('')}</ul>`;
  let body='', ready=0, total=0;
  if(on==='fab'){ready=buildDone(b);total=b.mats.length;body=list(b.mats.map(m=>row('m:'+m.id,m.icon,m.name,m.unit,m.make,stepsOf(b,m).map(s=>s.key))))}
  else if(on==='col'){const l=rawList(b);total=l.length;ready=l.filter(x=>x.done===x.total).length;body=list(l.map(x=>row('r:'+x.r,RAW[x.r][1],rawName(x.r),x.done?`${x.done} já separados`:'no total',x.total,x.uses.flatMap(u=>u.key.split(' ')))))}
  else if(on==='pin'){const l=paintList(b);total=l.length;ready=l.filter(x=>x.done===x.uses.length).length;body=list(l.map(x=>row('p:'+x.p,paintInfo(x.p)[1],'Tinta '+tintName(x.p),x.uses.map(u=>u.label).join(', '),'',x.uses.map(u=>u.key))))||''}
  else{
    const all=itemsOf(b); let at=0; total=all.length; ready=all.filter(itemDone).length;
    body=(b.roomsNote?`<p class="lead">${b.roomsNote}</p>`:'')+b.rooms.map(([room,items])=>`<h3>${room}</h3>`+list(items.map(()=>{const it=all[at++];return row('i:'+it.key,it.icon,it.name,hasRecipe(it.recipe)?Object.entries(it.recipe).map(([k,a])=>`${a*it.q} ${rawName(k)}`).join(', '):recipeNote(it.recipe,it.site,it.flag),'×'+it.q,itemSteps(it).map(s=>s.key))}))).join('')
      +(b.source?`<a class="more" href="${b.source.url}" target="_blank" rel="noopener noreferrer">Fotos e vídeo de ${b.source.label} ↗</a>`:'');
  }
  return `<div class="ttl"><h2>Materiais</h2><small>${ready} de ${total} prontos</small></div>${deskTabs(tabs,on,'right')}<div class="scroll" data-keep="r${on}">${body}</div>`;
}

/* ---------- meio ---------- */
function deskStageView(b){
  const layers=layersOf(b), top=[...layers].reverse(), many=b.photos.length>1;
  const rule=(on,attr)=>`<div class="rule" data-keep="rule" role="group" aria-label="Camadas">${top.map(([l,t])=>`<button class="layer${on===l?' on':''}" ${attr(l)} aria-pressed="${on===l}">${t}</button>`).join('')}</div>`;
  if(deskPhoto!==null){
    const i=Math.min(deskPhoto,Math.max(0,b.photos.length-1));
    return {title:'Foto original'+(many?` ${i+1} de ${b.photos.length}`:''),
      view:`<button class="pic" data-zoom="${b.id}" data-photo="${i}" aria-label="Ampliar a foto na tela inteira"><img src="${photo(b,i)}" alt="Imagem original"></button>`,
      side:many?`<div class="rule" role="group" aria-label="Fotos">${b.photos.map((_,n)=>`<button class="layer${n===i?' on':''}" data-desk="photo:${n}" aria-pressed="${n===i}" aria-label="Foto ${n+1}">${n+1}</button>`).join('')}</div>`:''};
  }
  if(deskStage==='fachada'){
    let tw=0,td=0; const COL=colors(b);
    const cards=b.facades.map(f=>{const r=facadeSVG(b,f);tw+=r.win;td+=r.door;return `<div class="card plan"><h2>${f.name}</h2>${r.svg}<ul class="legend"><li><i style="background:${COL.win}"></i>${r.win} janelas</li>${r.door?`<li><i style="background:${COL.door}"></i>${r.door} ${r.door===1?'porta':'portas'}</li>`:''}</ul></div>`}).join('');
    return {title:'',view:`<div class="scroll walls" data-keep="walls">${viewCard(b)}${cards?`<p class="total">Total por fora: <b>${tw} blocos de janela</b> e <b>${td} ${td===1?'porta':'portas'}</b></p>${cards}`:''}</div>`,side:''};
  }
  if(deskStage==='camada'){
    const layer=layers.some(l=>l[0]===ui.layer)?ui.layer:'1', {svg,counts}=planSVG(b,layer);
    return {title:layerName(layer),view:`<div class="card flat">${svg}<div>${gradeBarra(b,layer,true)}${legend(b,counts)}<p class="fine">1 quadrado = 1 bloco.${+layer>1?' Cinza claro mostra a camada de baixo.':''}</p></div></div>`,side:rule(layer,l=>`data-layer="${l}"`)};
  }
  const cut=layers.some(l=>l[0]===deskCut)?deskCut:'t';
  return {title:cut==='t'?'':cut==='g'?'Só o chão':`Montado até a camada ${cut}`,view:'<canvas id="iso" aria-label="Modelo 3D em blocos"></canvas>',side:rule(cut,l=>`data-desk="cut:${l}"`)};
}
function mesa(b,tab){
  deskRoute(b,tab);
  const draft=isDraft(b.id), s=deskStageView(b), looking=deskPhoto!==null;
  return `<div class="mesa"><header class="bar-top"><a class="back" href="#home">‹ Construções</a>${draft?'<span class="tag">Em conferência</span>':''}${nameBlock(b,'h1')}
    <span class="grow"></span>${draft?`<button class="btn" data-act="salvar">Salvar construção</button><button class="btn white" data-act="descartar">${armed==='descartar'?'Toque de novo para descartar':'Descartar'}</button>`
    :`<span class="progress-label">${buildDone(b)} de ${b.mats.length} materiais prontos</span>${bar(buildPct(b))}<button class="btn white" data-act="excluir">Excluir</button>`}</header>
  <section class="side" aria-label="${draft?'Conferir':'Passos e ajustes'}">${deskLeftPanel(b,draft)}</section>
  <section class="stage" aria-label="Desenho">
    <div class="tools"><div class="seg" role="group" aria-label="Ver como">${STAGES.map(([id,t])=>`<button class="${!looking&&deskStage===id?'on':''}" data-desk="stage:${id}" aria-pressed="${!looking&&deskStage===id}">${t}</button>`).join('')}</div>${s.title?`<h2>${s.title}</h2>`:''}</div>
    <div class="view" id="view">${s.view}</div>${s.side}
    <div class="foot">
      ${looking?`<button class="ref" data-desk="photo:"><canvas id="iso-mini" aria-hidden="true"></canvas><span>Voltar ao desenho</span></button>`
      :`<button class="ref" data-desk="photo:0"><img src="${photo(b)}" alt=""><span>Ver foto original${b.photos.length>1?` (${b.photos.length})`:''}</span></button>`}
      <div class="ask">${ocupado?esperaCard(ocupado):(aviso?`<p class="msg" role="alert">${aviso}</p>`:'')+(escolha?escolhaCard(b):'')}
        <div class="askbox"><textarea id="pedido" maxlength="400" rows="1" placeholder="Peça um ajuste: telhado verde, mais uma janela…" aria-label="O que mudar na construção">${esc(pedido)}</textarea>
        <label class="btn white pick" title="Foto ou vídeo de outra construção. Também dá para colar com Ctrl+V ou arrastar">Anexar ideia<input type="file" id="ideia" accept="image/*,video/*"></label>
        <button class="btn" data-act="ajustar"${ocupado||escolha?' disabled':''}>Ajustar</button></div></div>
    </div></section>
  <section class="side right" aria-label="Materiais">${deskRightPanel(b)}</section></div>`;
}
/* o 3D ocupa o espaço que houver */
function deskDraw(b){
  const cv=document.getElementById('iso'), view=document.getElementById('view'), mini=document.getElementById('iso-mini');
  if(cv&&view)draw3D(b,cv,{cut:deskCut,w:view.clientWidth,h:view.clientHeight});
  if(mini)draw3D(b,mini,{w:mini.parentNode.clientWidth-20,h:118});
}

/* ---------- eventos ---------- */
document.addEventListener('click',e=>{
  if(e.target.closest('[data-stepdone]'))deskStep=null;          // ao concluir, abre o próximo passo
  const t=e.target.closest('[data-desk]'); if(!t)return;
  const at=t.dataset.desk.indexOf(':'), key=t.dataset.desk.slice(0,at), val=t.dataset.desk.slice(at+1);
  if(key==='left')deskLeft=val;
  else if(key==='right')deskRight=val;
  else if(key==='stage'){deskStage=val;deskPhoto=null}
  else if(key==='step')deskStep=+val;
  else if(key==='photo')deskPhoto=val===''?null:+val;
  else if(key==='cut')deskCut=val;
  render();
},true);
WIDE.addEventListener('change',()=>render());
let deskTimer=0;
window.addEventListener('resize',()=>{clearTimeout(deskTimer);deskTimer=setTimeout(()=>{const {b}=current();if(started&&b&&WIDE.matches)deskDraw(b)},80)});
