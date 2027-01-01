/* ===================== CONSTRUÇÕES DA CONTA =====================
   obras[id] = {draft, deletedAt, versions:[{raw, note, undo, lite, fiel}]}  (lite: feita pelo modelo reserva; fiel: aprovada pela pessoa)
   info, falhas e note.pedido guardam o que foi pedido e o que a IA planejou, para entender erros depois.
   Com deletedAt, a construção está em Excluídas e sai de vez depois de TRASH_DAYS.
   No banco cada versão é um texto JSON e as fotos ficam em documentos próprios.
   ================================================================ */
let obras={}, saveError='';
const fotos={};                       // id -> [dataURL]
const MAX_VERSIONS=15, TRASH_DAYS=30, DAY=864e5;
const baseRaw=id=>BUILD_DATA.find(r=>r.id===id);
const withPhotos=(id,raw)=>raw&&{...raw,photos:(raw.photos||[]).map((p,i)=>p.startsWith('foto:')?(fotos[id]||[])[+p.slice(5)]||'':p)};
const rawOf=id=>{const o=obras[id];return o&&o.versions.length?withPhotos(id,o.versions[o.versions.length-1].raw):baseRaw(id)};
/* a que já vem no app não tem como sair do código: excluída de vez, fica esta marca na conta */
const goneKey=id=>baseRaw(id)?id+'_removida':'';
const allRaw=()=>[...BUILD_DATA.map(r=>r.id).filter(id=>!checks[goneKey(id)]&&!(obras[id]&&obras[id].deletedAt)),...Object.keys(obras).filter(id=>!baseRaw(id)&&!obras[id].deletedAt)].map(rawOf);
const trashIds=()=>Object.keys(obras).filter(id=>obras[id].deletedAt).sort((a,b)=>obras[b].deletedAt-obras[a].deletedAt);
const daysLeft=id=>Math.max(0,Math.ceil((obras[id].deletedAt+TRASH_DAYS*DAY-Date.now())/DAY));
const lastVersion=id=>{const o=obras[id];return o&&o.versions[o.versions.length-1]};
const isDraft=id=>!!(obras[id]&&obras[id].draft);
const stripPhotos=raw=>({...raw,photos:(raw.photos||[]).map((p,i)=>p.startsWith('data:')?'foto:'+i:p)});

function failed(e){console.warn(e);saveError='Não consegui guardar agora. Confira a conexão e tente de novo.';render()}
function saveObra(id,newPhotos){
  const o=obras[id]; saveError='';
  while(o.versions.length>MAX_VERSIONS)o.versions.splice(1,1);
  if(newPhotos)fotos[id]=newPhotos;
  const data={draft:o.draft,fotos:(fotos[id]||[]).length,
    versions:o.versions.map(v=>JSON.stringify({raw:stripPhotos(v.raw),note:v.note,undo:v.undo,lite:v.lite,fiel:v.fiel,info:v.info,falhas:v.falhas}))};
  Cloud.saveObra(id,data,newPhotos).catch(failed);
}
/* a que já vem no app só ganha registro na conta quando é mexida */
const ownCopy=id=>obras[id]||(obras[id]={draft:false,deletedAt:0,versions:[{raw:clone(baseRaw(id)),note:null,undo:[]}]});
/* nome escolhido pela pessoa: vale para todas as versões, então ajustar ou desfazer não muda */
function renameObra(id,name){
  ownCopy(id).versions.forEach(v=>{v.raw={...v.raw,name,named:true}});
  saveObra(id);
}
/* sem ajustes nem nome próprio, a que já vem no app não precisa de registro */
const untouched=id=>baseRaw(id)&&obras[id].versions.length===1&&!obras[id].versions[0].raw.named;
function resetBase(id){delete obras[id];delete fotos[id];saveError='';Cloud.deleteObra(id,[]).catch(failed)}

/* vai para Excluídas: nada é apagado, nem o progresso */
function trashObra(id){
  if(!obras[id]){ownCopy(id);saveObra(id)}
  obras[id].deletedAt=Date.now();saveError='';Cloud.trashObra(id).catch(failed);
}
function restoreObra(id){if(untouched(id))return resetBase(id);obras[id].deletedAt=0;saveError='';Cloud.restoreObra(id).catch(failed)}
/* apaga de vez: construção, fotos e progresso */
const marksOf=id=>Object.keys(checks).filter(k=>k.startsWith(id+'_')&&k!==goneKey(id));
function dropObra(id){
  const keys=marksOf(id), gone=goneKey(id);
  delete obras[id]; delete fotos[id]; keys.forEach(k=>delete checks[k]); if(gone)checks[gone]=true;
  saveError='';
  Cloud.deleteObra(id,keys,gone).catch(failed);
}
/* ao abrir o app: tira o que venceu e o progresso que sobrou de exclusões antigas.
   Quem decide é o que está no servidor, porque a cópia deste aparelho pode estar velha */
async function cleanTrash(now){
  const limit=now-TRASH_DAYS*DAY;
  const lost=Object.keys(checks).map(k=>k.split('_')[0]).filter(id=>/^obra[a-z0-9]+$/.test(id)&&!obras[id]);
  for(const id of new Set([...trashIds().filter(id=>obras[id].deletedAt<=limit),...lost])){
    try{await Cloud.expireObra(id,marksOf(id),limit,goneKey(id))}catch(e){console.warn('limpeza adiada',e);return}
  }
}
/* lista que chegou do banco: {id: {draft, fotos, versions, deletedAt}} */
async function cloudObras(docs){
  const next={}, missing=[];
  for(const [id,d] of Object.entries(docs)){
    try{next[id]={draft:!!d.draft,deletedAt:d.deletedAt?d.deletedAt.toMillis():0,versions:d.versions.map(v=>JSON.parse(v))}}catch(e){console.warn('construção ilegível',id);continue}
    if(d.fotos&&(fotos[id]||[]).length<d.fotos)missing.push(id);
  }
  obras=next;
  await Promise.all(missing.map(async id=>{try{fotos[id]=await Cloud.loadPhotos(id)}catch(e){console.warn(e)}}));
}
