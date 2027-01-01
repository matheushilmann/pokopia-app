/* ===================== ENVIO E CONFERÊNCIA ===================== */
const MAX_IMGS=6, FRAMES=4;
let envio={items:[],busy:'',error:''}, pedido='', aviso='', ocupado='', armed='', avisoRefazer='';

/* ---------- fotos e vídeos, reduzidos no próprio celular ---------- */
function shrink(source,w,h){
  /* o banco aceita até 250 mil caracteres por imagem: reduz até caber */
  let side=720, quality=.72, out='';
  for(let i=0;i<6;i++){
    const k=Math.min(1,side/Math.max(w,h)), c=document.createElement('canvas');
    c.width=Math.max(1,Math.round(w*k)); c.height=Math.max(1,Math.round(h*k));
    c.getContext('2d').drawImage(source,0,0,c.width,c.height);
    out=c.toDataURL('image/jpeg',quality);
    if(out.length<=240000)break;
    side=Math.round(side*.8); quality-=.05;
  }
  return out;
}
const readImage=file=>new Promise((res,rej)=>{
  const r=new FileReader();
  r.onerror=rej;
  r.onload=()=>{const im=new Image();im.onload=()=>res([shrink(im,im.naturalWidth,im.naturalHeight)]);im.onerror=rej;im.src=r.result};
  r.readAsDataURL(file);
});
const seek=(v,t)=>new Promise((res,rej)=>{
  const ok=()=>{clearTimeout(to);v.removeEventListener('seeked',ok);requestAnimationFrame(()=>res())};
  const to=setTimeout(()=>{v.removeEventListener('seeked',ok);rej(new Error('seek'))},6000);
  v.addEventListener('seeked',ok); v.currentTime=t;
});
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const clone=o=>JSON.parse(JSON.stringify(o));
const readVideo=file=>new Promise((res,rej)=>{
  const url=URL.createObjectURL(file), v=document.createElement('video');
  v.muted=true; v.playsInline=true; v.preload='auto';
  const end=(err,frames)=>{clearTimeout(to);URL.revokeObjectURL(url);v.removeAttribute('src');err?rej(err):res(frames)};
  const to=setTimeout(()=>end(new Error('tempo')),30000);
  v.onerror=()=>end(new Error('video'));
  v.onloadeddata=async()=>{
    v.onloadeddata=null;
    try{
      /* no iPhone o quadro só aparece depois que o vídeo "toca" uma vez */
      await Promise.race([v.play().then(()=>v.pause()),wait(800)]).catch(()=>{});
      const total=isFinite(v.duration)?v.duration:0, frames=[];
      for(let i=0;i<FRAMES;i++){await seek(v,Math.max(.01,total*(i+.5)/FRAMES));frames.push(shrink(v,v.videoWidth,v.videoHeight))}
      end(null,frames);
    }catch(e){end(e)}
  };
  v.src=url; v.load();
});
async function addFiles(files){
  envio.error='';
  for(const f of files){
    const kind=f.type.startsWith('image/')?'foto':f.type.startsWith('video/')?'video':null;
    if(!kind){envio.error='Só aceito fotos e vídeos.';continue}
    if(envio.items.length>=MAX_IMGS){envio.error=`Cabem até ${MAX_IMGS} imagens por construção.`;break}
    envio.busy=kind==='video'?'Tirando quadros do vídeo…':'Preparando a foto…'; render();
    try{
      const urls=await (kind==='video'?readVideo(f):readImage(f));
      urls.slice(0,MAX_IMGS-envio.items.length).forEach(url=>envio.items.push({url,kind}));
    }catch(e){envio.error=kind==='video'?'Não consegui ler este vídeo. Envie prints dele.':'Não consegui ler esta foto.'}
  }
  envio.busy=''; render();
}

/* ---------- nova versão de uma construção ---------- */
const newId=()=>'obra'+Date.now().toString(36)+Math.random().toString(36).slice(2,5);
function changeList(prev,next){
  const out=[];
  next.mats.forEach(m=>{
    const o=prev.mats.find(x=>x.id===m.id);
    if(!o)out.push(`${m.name}: ${m.make} ${m.unit} (novo)`);
    else if(o.make!==m.make)out.push(`${m.name}: ${o.make} → ${m.make}`);
  });
  prev.mats.forEach(o=>{if(!next.mats.some(m=>m.id===o.id))out.push(`${o.name}: saiu da lista`)});
  return out;
}
function commit(id,raw,done,lite){
  const prev=BUILDS.find(b=>b.id===id), prevRaw=rawOf(id);
  if(!prev){render();return}          // foi excluída enquanto a IA respondia
  const o=obras[id]||(obras[id]={draft:false,versions:[]});
  if(!o.versions.length)o.versions.push({raw:clone(prevRaw),note:null,undo:[]});
  if(prevRaw.named)Object.assign(raw,{name:prevRaw.name,named:true});
  if((prevRaw.mats||[]).length)raw.mats=nextMats(prevRaw.mats,prev,normalize({...raw,mats:[]}));
  const next=normalize(raw);
  const undo=next.mats.flatMap(m=>{
    const old=prev.mats.find(x=>x.id===m.id), keys=[...m.get.map(([r])=>r),'craft'].map(s=>`${id}_${m.id}_${s}`), paint=`${id}_${m.id}_paint`;
    if(!old||m.make>old.make)return [...keys,paint];
    return old.paint!==m.paint?[paint]:[];
  }).filter(k=>checks[k]);
  o.versions.push({raw,undo,lite,note:{done,mats:changeList(prev,next),back:undo.length}});
  reload(); saveObra(id); setCheck(undo,false);
}
function undoLast(id){
  const o=obras[id]; if(!o||o.versions.length<2)return;
  const v=o.versions.pop();
  if(untouched(id))resetBase(id); else saveObra(id);
  reload(); setCheck(v.undo,true);
}

/* ---------- telas ---------- */
const privacyNote='<p class="fine">As imagens são analisadas pelo Gemini no plano gratuito, e o Google pode usá-las para melhorar os produtos dele. Envie só imagens do jogo.</p>';
function nova(){
  const n=envio.items.length;
  return header('Construções','#home','Nova construção','Envie o que você viu no jogo')+`<main>
  <p class="warn"><b>Envie só fotos ou vídeos do Pokémon Pokopia.</b> Outras imagens são recusadas.</p>
  ${n?`<div class="thumbs">${envio.items.map((it,i)=>`<figure><img src="${it.url}" alt="Imagem ${i+1}">${it.kind==='video'?'<figcaption>do vídeo</figcaption>':''}<button data-act="tirar" data-i="${i}" aria-label="Tirar imagem ${i+1}">✕</button></figure>`).join('')}</div>`:''}
  <label class="btn white pick">${n?'Adicionar mais':'Escolher fotos ou vídeos'}<input type="file" id="arquivos" accept="image/*,video/*" multiple></label>
  ${envio.busy?`<p class="busy" role="status">${envio.busy}</p>`:''}
  ${envio.error?`<p class="msg" role="alert">${envio.error}</p>`:''}
  <button class="btn" data-act="analisar"${!n||envio.busy?' disabled':''}>Analisar</button>
  ${privacyNote}</main>`;
}
function planCard(b){
  const layers=layersOf(b), layer=layers.some(l=>l[0]===ui.layer)?ui.layer:'1';
  if(planMode()==='fachada')return card3D()+planModes()+viewCard(b);
  const {svg,counts}=planSVG(b,layer);
  return card3D()+planModes()+`<div class="layers">${layers.map(([l,t])=>`<button class="layer${layer===l?' on':''}" data-layer="${l}">${t}</button>`).join('')}</div>
  <div class="card plan"><h2>${layerName(layer)}</h2>${svg}${legend(b,counts)}</div>`;
}
/* a planta (ou o último ajuste) veio do modelo reserva */
function liteNotice(b){
  const v=lastVersion(b.id); if(!v||!v.lite)return '';
  return obras[b.id].versions.length===1
    ?`<div class="msg" role="status"><b>Planta feita pelo modelo reserva.</b> O modelo principal da IA estava indisponível, e o reserva costuma errar mais nos detalhes. Compare com as imagens. Se não ficou boa, refaça mais tarde.
      <button class="btn white" data-act="refazer"${ocupado?' disabled':''}>${ocupado||'Refazer com o modelo principal'}</button>${avisoRefazer?`<span role="alert">${avisoRefazer}</span>`:''}</div>`
    :`<div class="msg" role="status"><b>Último ajuste feito pelo modelo reserva.</b> O modelo principal da IA estava indisponível. Se o resultado não ficou bom, desfaça e peça de novo mais tarde.</div>`;
}
/* números da planta, para conferir com a foto */
function summaryCard(b){
  const unknown=b.rooms.flatMap(([,items])=>items.filter(i=>i[3]==='unknown').map(i=>i[1]));
  return `<div class="card where"><h3>Resumo</h3>
    <div><span>Terreno</span><b>${b.geo.w} × ${b.geo.d}</b></div>
    <div><span>Blocos de janela</span><b>${count(b,'win')}</b></div>
    <div><span>Portas</span><b>${count(b,'door')/2}</b></div>
    ${b.geo.pools.length?`<div><span>Piscina</span><b>${b.geo.pools.map(p=>`${p.x1-p.x0+1} × ${p.y1-p.y0+1}, fundo ${p.depth}`).join('; ')}</b></div>`:''}${b.geo.decks.length?`<div><span>Plataformas</span><b>${b.geo.decks.length}</b></div>`:''}${b.geo.stairs.length?`<div><span>Escadas</span><b>${b.geo.stairs.length}</b></div>`:''}${b.geo.props.length?`<div><span>Objetos na planta</span><b>${b.geo.props.length}</b></div>`:''}
    <div><span>Tipos de material</span><b>${b.mats.length}</b></div>
    ${unknown.length?`<p class="fine"><b>A conferir:</b> ${unknown.join(', ')} (fora do catálogo).</p>`:''}</div>`;
}
function historyCard(b){
  const o=obras[b.id], history=o?o.versions.slice(1):[];
  return history.length?`<div class="card"><h2>Ajustes feitos</h2><ul class="hist">${history.map(v=>`<li><b>${v.note.done.join(' · ')}</b>${v.note.mats.length?`<span>${v.note.mats.join('<br>')}</span>`:'<span>Sem mudança na quantidade de material.</span>'}${v.note.back?`<span>${v.note.back} ${v.note.back===1?'etapa voltou':'etapas voltaram'} a ficar pendente${v.note.back===1?'':'s'}.</span>`:''}</li>`).join('')}</ul><button class="btn white" data-act="desfazer">Desfazer último ajuste</button></div>`:'';
}
function conferir(b){
  const draft=isDraft(b.id);
  const photos=(b.photos.length?b.photos:[NOPHOTO]).map((p,i)=>`<button data-zoom="${b.id}" data-photo="${i}"><img src="${p}" alt="Imagem enviada ${i+1}"></button>`).join('');
  const head=draft?header('Construções','#home','Conferir','Compare e ajuste antes de salvar')
    :header(b.name,`#${b.id}-resumo`,'Pedir ajuste','Plantas e materiais são refeitos');
  return head+`<main><div class="strip">${photos}</div>
  ${liteNotice(b)}${draft?nameBlock(b,'h2')+summaryCard(b):''}${planCard(b)}
  <div class="card"><h2>Pedir ajuste</h2><p class="fine">Diga o que mudar ou o que está diferente da foto. Outros assuntos são recusados.</p>
    <textarea id="pedido" maxlength="400" rows="4" placeholder="Ex.: a plataforma da esquerda é mais alta e falta a escada até ela" aria-label="O que mudar na construção">${esc(pedido)}</textarea>
    <button class="btn" data-act="ajustar"${ocupado?' disabled':''}>${ocupado||'Aplicar ajuste'}</button>
    <label class="btn white pick">Anexar uma ideia (foto ou vídeo)<input type="file" id="ideia" accept="image/*,video/*"></label>
    ${aviso?`<p class="msg" role="alert">${aviso}</p>`:''}
  </div>
  ${historyCard(b)}
  ${saveError?`<p class="msg" role="alert">${saveError}</p>`:''}
  ${draft?`<button class="btn" data-act="salvar">Salvar construção</button><button class="btn white" data-act="descartar">${armed==='descartar'?'Toque de novo para descartar':'Descartar'}</button>`
    :`<a class="btn white" href="#${b.id}-resumo">Voltar à construção</a>`}
  </main>${draft?'':nav(b,'resumo')}`;
}

/* ---------- nome: a IA sugere, a pessoa troca se quiser ---------- */
const NAME_MAX=40;
let renaming=false, newName='', nameError='';
function nameBlock(b,tag){
  if(!renaming)return `<div class="name"><${tag}>${b.name}</${tag}><button class="edit" data-act="renomear" aria-label="Editar nome">✎</button></div>`;
  return `<div class="rename"><label for="nome">Nome da construção</label><input id="nome" type="text" maxlength="${NAME_MAX}" autocomplete="off" enterkeyhint="done" value="${esc(newName)}">
    ${nameError?`<p class="msg" role="alert">${nameError}</p>`:''}<div><button class="btn" data-act="salvar-nome">Salvar nome</button><button class="btn white" data-act="cancelar-nome">Cancelar</button></div></div>`;
}
function saveName(){
  const {b}=current(), name=[...newName.replace(/[\p{Cc}\s]+/gu,' ').trim()].slice(0,NAME_MAX).join('');
  if(!b)return;
  if(!name){nameError='Escreva um nome.';render();return}
  renaming=false; nameError='';
  if(name!==rawOf(b.id).name){renameObra(b.id,name);reload()}
  render();
}

/* ---------- eventos ---------- */
function resetStudio(){renaming=false;nameError='';pedido='';aviso='';avisoRefazer='';armed='';envio.error=''}
/* fotos que deram origem à construção, para a IA comparar com a planta */
async function originalsOf(b){
  const all=await Promise.all(b.photos.slice(0,MAX_IMGS).map(async p=>{
    if(p.startsWith('data:'))return p;
    try{return (await readImage(await (await fetch(p)).blob()))[0]}catch(e){console.warn(e);return null}
  }));
  return all.filter(Boolean);
}
async function askChange(b,text,images){
  ocupado='Refazendo…'; aviso=''; render();
  const originals=await originalsOf(b);
  const res=await AI.adjust(b,rawOf(b.id),text,images,{originals,onLite:()=>{ocupado='Principal indisponível, tentando o reserva…';render()}});
  ocupado='';
  if(res.ok){pedido='';deskLeft='ajustes';deskPhoto=null;commit(b.id,res.raw,res.done,res.lite)} else{aviso=reasonText(res);render()}
}
/* mesma análise, com as mesmas imagens, agora só no modelo principal */
async function redo(b){
  const {photos}=rawOf(b.id), images=photos.filter(p=>p.startsWith('data:'));
  if(!images.length){avisoRefazer='Não achei as imagens desta construção.';render();return}
  ocupado='Refazendo… pode demorar'; avisoRefazer=''; render();
  const res=await AI.analyze({id:b.id,images},{mainOnly:true});
  ocupado='';
  if(res.ok)commit(b.id,{...res.raw,photos},['Planta refeita com o modelo principal']);
  else{avisoRefazer=res.reason==='limite'||res.reason==='ocupado'?'O modelo principal ainda não está disponível. A planta atual continua aqui. Tente mais tarde.':reasonText(res);render()}
}
document.addEventListener('input',e=>{if(e.target.id==='pedido')pedido=e.target.value;if(e.target.id==='nome')newName=e.target.value});
document.addEventListener('keydown',e=>{if(e.target.id==='nome'&&e.key==='Enter'&&!e.isComposing){e.preventDefault();saveName()}});
document.addEventListener('change',async e=>{
  const id=e.target.id, files=[...(e.target.files||[])];
  if(id==='arquivos'&&files.length){e.target.value='';await addFiles(files)}
  if(id==='ideia'&&files.length&&!ocupado){
    const {b}=current(), f=files[0]; e.target.value='';
    const kind=f.type.startsWith('image/')?readImage:f.type.startsWith('video/')?readVideo:null;
    if(!kind){aviso='Só aceito fotos e vídeos.';render();return}
    let urls; try{urls=await kind(f)}catch(err){aviso='Não consegui ler este arquivo.';render();return}
    await askChange(b,pedido,urls);
  }
});
document.addEventListener('click',async e=>{
  const t=e.target.closest('[data-act]'); if(!t)return;
  const act=t.dataset.act, id=t.dataset.id, {b}=current();
  /* o que não tem volta pede um segundo toque */
  const sure=armed===act+(id||''); armed='';
  if(act==='sair')Cloud.signOut();
  else if(act==='tirar'){envio.items.splice(+t.dataset.i,1);render()}
  else if(act==='analisar'&&envio.items.length&&!envio.busy){
    envio.busy='Analisando as imagens. Pode levar uns minutos; deixe esta tela aberta.'; envio.error=''; render();
    const images=envio.items.map(i=>i.url);
    const res=await AI.analyze({id:newId(),images},{onLite:()=>{envio.busy='Modelo principal indisponível. Tentando o reserva…';render()}});
    envio.busy='';
    if(!res.ok){envio.error=reasonText(res);render();return}
    const id=res.raw.id;
    res.raw.photos=images;
    obras[id]={draft:true,versions:[{raw:res.raw,note:null,undo:[],lite:res.lite}]};
    reload(); saveObra(id,images); envio.items=[];
    location.hash='#'+id+'-conferir';
  }
  else if(act==='ajustar'&&!ocupado){
    if(!pedido.trim()){aviso='Escreva o que mudar na construção.';render();return}
    await askChange(b,pedido,[]);
  }
  else if(act==='refazer'&&!ocupado)await redo(b);
  else if(act==='desfazer'){aviso='';undoLast(b.id)}
  else if(act==='salvar'){obras[b.id].draft=false;saveObra(b.id);location.hash='#'+b.id+'-resumo'}
  else if(act==='renomear'){renaming=true;nameError='';newName=rawOf(b.id).name||'';render();const i=document.getElementById('nome');i.focus();i.select()}
  else if(act==='salvar-nome')saveName();
  else if(act==='cancelar-nome'){renaming=false;render()}
  else if(act==='excluir'){trashObra(b.id);offerUndo(b.id);reload();location.hash='#home'}
  else if(act==='desfazer-exclusao'){if(obras[justTrashed])restoreObra(justTrashed);justTrashed='';reload();render()}
  else if(act==='restaurar'){if(obras[id])restoreObra(id);reload();location.hash='#'+id+'-resumo'}
  else if(act==='descartar'||act==='excluir-agora'){
    if(!sure){armed=act+(id||'');render();return}
    dropObra(id||b.id); reload();
    if(act==='descartar')location.hash='#home'; else render();
  }
});
