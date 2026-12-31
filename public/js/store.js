/* ===================== CONSTRUÇÕES DA CONTA =====================
   obras[id] = {draft, versions:[{raw, note, undo, lite}]}  (lite: feita pelo modelo reserva)
   No banco cada versão é um texto JSON e as fotos ficam em documentos próprios.
   ================================================================ */
let obras={}, saveError='';
const fotos={};                       // id -> [dataURL]
const MAX_VERSIONS=15;
const baseRaw=id=>BUILD_DATA.find(r=>r.id===id);
const withPhotos=(id,raw)=>raw&&{...raw,photos:(raw.photos||[]).map((p,i)=>p.startsWith('foto:')?(fotos[id]||[])[+p.slice(5)]||'':p)};
const rawOf=id=>{const o=obras[id];return o&&o.versions.length?withPhotos(id,o.versions[o.versions.length-1].raw):baseRaw(id)};
const allRaw=()=>[...BUILD_DATA.map(r=>r.id),...Object.keys(obras).filter(id=>!baseRaw(id))].map(rawOf);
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
function dropObra(id){
  const n=(fotos[id]||[]).length;
  delete obras[id]; delete fotos[id];
  Cloud.deleteObra(id,n).catch(failed);
}
/* lista que chegou do banco: {id: {draft, fotos, versions}} */
async function cloudObras(docs){
  const next={}, missing=[];
  for(const [id,d] of Object.entries(docs)){
    try{next[id]={draft:!!d.draft,versions:d.versions.map(v=>JSON.parse(v))}}catch(e){console.warn('construção ilegível',id);continue}
    if(d.fotos&&(fotos[id]||[]).length<d.fotos)missing.push(id);
  }
  obras=next;
  await Promise.all(missing.map(async id=>{try{fotos[id]=await Cloud.loadPhotos(id)}catch(e){console.warn(e)}}));
}
