/* ===================== CÓPIA DE SEGURANÇA =====================
   Baixa num arquivo tudo o que é da pessoa (construções, versões, fotos e progresso) e
   repõe a partir dele. O arquivo vem de fora, então tudo é conferido antes de gravar.
   ============================================================== */
const COPIA_MAX=60e6;
let copia={itens:null,msg:'',erro:'',ocupada:''};
async function baixarCopia(){
  copia={itens:null,msg:'',erro:'',ocupada:'Preparando o arquivo…'}; render();
  try{
    const out={app:'construcoes-pokopia',formato:1,quando:new Date().toISOString(),obras:{}};
    [...BUILDS,...TRASH].forEach(({id})=>{const o=obras[id];
      out.obras[id]={nome:rawOf(id).name,versions:o?o.versions.map(v=>({...v,raw:stripPhotos(v.raw)})):[],draft:!!(o&&o.draft),fotos:fotos[id]||[],marcas:marksOf(id).filter(k=>checks[k])}});
    const a=document.createElement('a'), url=URL.createObjectURL(new Blob([JSON.stringify(out)],{type:'application/json'}));
    a.href=url; a.download=`Pokopia - copia ${new Date().toLocaleDateString('sv')}.json`; document.body.append(a); a.click(); a.remove();
    setTimeout(()=>URL.revokeObjectURL(url),60000);
    const n=Object.keys(out.obras).length;
    copia.msg=`Arquivo baixado com ${n} ${n===1?'construção':'construções'}. Guarde num lugar seguro.`;
  }catch(e){console.warn(e);copia.erro='Não consegui montar o arquivo.'}
  copia.ocupada=''; render();
}
const anotacao=n=>({pedido:n.pedido?String(n.pedido).slice(0,400):undefined,modelo:n.modelo?String(n.modelo).slice(0,60):undefined,seg:+n.seg||undefined,plano:n.plano?String(n.plano).slice(0,900):undefined});
/* devolve só o que passa na conferência: [{id, obra, estado}] */
function lerCopia(txt){
  const d=JSON.parse(txt); if(!d||d.app!=='construcoes-pokopia'||d.formato!==1||typeof d.obras!=='object')return null;
  return Object.entries(d.obras).map(([id,o])=>{
    if(!/^(futaba|obra[a-z0-9]{1,30})$/.test(id)||!o)return null;
    const versions=arr(o.versions).slice(-MAX_VERSIONS).filter(v=>{try{return v&&normalize({...clone(v.raw),id})}catch(e){return false}})
      .map(v=>({raw:{...v.raw,id},note:v.note&&Array.isArray(v.note.done)&&Array.isArray(v.note.mats)?{done:v.note.done.map(x=>esc(String(x).slice(0,200))),mats:v.note.mats.map(x=>esc(String(x).slice(0,200))),back:+v.note.back||0,...anotacao(v.note)}:null,undo:arr(v.undo).filter(k=>typeof k==='string'&&k.startsWith(id+'_')),lite:v.lite===true||undefined,fiel:typeof v.fiel==='boolean'?v.fiel:undefined,info:v.info?anotacao(v.info):undefined,falhas:arr(v.falhas).slice(-5).map(f=>({...anotacao(f||{}),motivo:String((f||{}).motivo||'').slice(0,30)}))}));
    versions.slice(1).forEach(v=>{if(!v.note)v.note={done:['Ajuste'],mats:[],back:0}});
    if(!versions.length&&!baseRaw(id))return null;
    const lista=arr(o.fotos).filter(f=>typeof f==='string'&&f.length<=250000&&/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(f)).slice(0,6);
    const marcas=arr(o.marcas).filter(k=>typeof k==='string'&&k.length<200&&k.startsWith(id+'_')&&k!==goneKey(id));
    const nome=normalize(clone(versions.length?{...versions[versions.length-1].raw,id}:baseRaw(id))).name;
    const atual=obras[id], viva=BUILDS.some(b=>b.id===id), igual=viva&&JSON.stringify(atual?atual.versions.map(v=>stripPhotos(v.raw)):[])===JSON.stringify(versions.map(v=>v.raw));
    return {id,nome,versions,draft:!!o.draft,fotos:lista,marcas,estado:!viva?'falta':igual?'igual':'diferente',usar:!viva};
  }).filter(Boolean);
}
async function abrirCopia(f){
  copia={itens:null,msg:'',erro:'',ocupada:'Lendo o arquivo…'}; render();
  try{
    if(f.size>COPIA_MAX)throw new Error('grande');
    const itens=lerCopia(await f.text());
    if(itens&&itens.length)copia.itens=itens; else copia.erro='Este arquivo não é uma cópia deste app.';
  }catch(e){console.warn(e);copia.erro='Este arquivo não é uma cópia deste app.'}
  copia.ocupada=''; render();
}
function restaurarCopia(){
  const lista=copia.itens.filter(i=>i.usar), marcas={};
  lista.forEach(i=>{
    marksOf(i.id).forEach(k=>marcas[k]=false); i.marcas.forEach(k=>marcas[k]=true);
    if(goneKey(i.id))marcas[goneKey(i.id)]=false;
    if(i.versions.length){obras[i.id]={draft:i.draft,deletedAt:0,versions:i.versions};saveObra(i.id,i.fotos)}
    else if(obras[i.id])resetBase(i.id);
  });
  Object.assign(checks,marcas); if(Object.keys(marcas).length)Cloud.saveMarks(marcas).catch(failed);
  copia={itens:null,erro:'',ocupada:'',msg:`${lista.length} ${lista.length===1?'construção restaurada':'construções restauradas'}.`};
  reload(); render();
}
function telaCopia(){
  const n=copia.itens?copia.itens.filter(i=>i.usar).length:0, troca=copia.itens&&copia.itens.some(i=>i.usar&&i.estado!=='falta');
  const ESTADO={falta:'Não está na sua lista',igual:'Igual à atual',diferente:'Diferente da atual: vai substituir'};
  return header('Construções','#home','Cópia de segurança','Um arquivo com tudo o que é seu')+`<main class="copia">
    ${copia.msg?`<p class="tip" role="status">${copia.msg}</p>`:''}${copia.erro?`<p class="msg" role="alert">${copia.erro}</p>`:''}${copia.ocupada?`<p class="busy" role="status">${copia.ocupada}</p>`:''}
    ${copia.itens?`<div class="card"><h2>O que restaurar?</h2><ul class="lista">${copia.itens.map((i,k)=>`<li><label><input type="checkbox" data-copia="${k}"${i.usar?' checked':''}><span><b>${i.nome}</b><small>${ESTADO[i.estado]}</small></span></label></li>`).join('')}</ul>
      <button class="btn" data-act="restaurar-copia"${n?'':' disabled'}>${armed==='restaurar-copia'?'Toque de novo para substituir':`Restaurar ${n}`}</button><button class="btn white" data-act="fechar-copia">Cancelar</button>${troca?'<p class="fine">As marcadas como "vai substituir" perdem a versão que está no app hoje.</p>':''}</div>`
    :`<div class="card"><h2>Baixar</h2><p class="fine">Construções, ajustes, fotos e progresso. Inclui as que estão em Excluídas.</p><button class="btn" data-act="baixar-copia">Baixar cópia</button></div>
      <div class="card"><h2>Restaurar</h2><p class="fine">Você escolhe o que trazer de volta. Nada muda até você confirmar.</p><label class="btn white pick">Escolher o arquivo<input type="file" id="copia" accept=".json,application/json"></label></div>`}</main>`;
}
document.addEventListener('change',e=>{
  if(e.target.dataset.copia&&copia.itens){copia.itens[+e.target.dataset.copia].usar=e.target.checked;armed='';render()}
});
