/* ===================== CONSTRUÇÕES DA CONTA =====================
   obras[id] = {draft, deletedAt, versions:[{raw, note, undo, lite}]}  (lite: feita pelo modelo reserva)
   Com deletedAt, a construção está em Excluídas e sai de vez depois de TRASH_DAYS.
   No banco cada versão é um texto JSON e as fotos ficam em documentos próprios.
   ================================================================ */
let obras={}, saveError='';
const fotos={};                       // id -> [dataURL]
const MAX_VERSIONS=15, TRASH_DAYS=30, DAY=864e5;
const baseRaw=id=>BUILD_DATA.find(r=>r.id===id);
const withPhotos=(id,raw)=>raw&&{...raw,photos:(raw.photos||[]).map((p,i)=>p.startsWith('foto:')?(fotos[id]||[])[+p.slice(5)]||'':p)};
const rawOf=id=>{const o=obras[id];return o&&o.versions.length?withPhotos(id,o.versions[o.versions.length-1].raw):baseRaw(id)};
const allRaw=()=>[...BUILD_DATA.map(r=>r.id),...Object.keys(obras).filter(id=>!baseRaw(id)&&!obras[id].deletedAt)].map(rawOf);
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
    versions:o.versions.map(v=>JSON.stringify({raw:stripPhotos(v.raw),note:v.note,undo:v.undo,lite:v.lite}))};
  Cloud.saveObra(id,data,newPhotos).catch(failed);
}
/* vai para Excluídas: nada é apagado, nem o progresso */
function trashObra(id){obras[id].deletedAt=Date.now();saveError='';Cloud.trashObra(id).catch(failed)}
function restoreObra(id){obras[id].deletedAt=0;saveError='';Cloud.restoreObra(id).catch(failed)}
/* apaga de vez: construção, fotos e progresso. A que já vem no app só volta ao original e mantém o progresso */
const marksOf=id=>Object.keys(checks).filter(k=>k.startsWith(id+'_'));
function dropObra(id){
  const keys=baseRaw(id)?[]:marksOf(id);
  delete obras[id]; delete fotos[id]; keys.forEach(k=>delete checks[k]);
  saveError='';
  Cloud.deleteObra(id,keys).catch(failed);
}
/* ao abrir o app: tira o que venceu e o progresso que sobrou de exclusões antigas.
   Quem decide é o que está no servidor, porque a cópia deste aparelho pode estar velha */
async function cleanTrash(now){
  const limit=now-TRASH_DAYS*DAY;
  const lost=Object.keys(checks).map(k=>k.split('_')[0]).filter(id=>/^obra[a-z0-9]+$/.test(id)&&!obras[id]);
  for(const id of new Set([...trashIds().filter(id=>obras[id].deletedAt<=limit),...lost])){
    try{await Cloud.expireObra(id,marksOf(id),limit)}catch(e){console.warn('limpeza adiada',e);return}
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
