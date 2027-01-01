/* ===================== EXEMPLOS: "FICOU FIEL À FOTO" =====================
   A IA não guarda memória. Construções que a pessoa confirmou como fiéis vão junto,
   como exemplo, nas próximas análises: a foto e a planta certa. No máximo duas, as de
   cores mais parecidas. Cada pessoa só usa as próprias.
   ======================================================================== */
const MAX_EXEMPLOS=2, EXEMPLO_MAX=14000;
const fiel=id=>(lastVersion(id)||{}).fiel;
const aprovadas=fora=>BUILDS.filter(b=>b.id!==fora&&fiel(b.id)===true&&b.photos.some(Boolean));
function marcarFiel(id,valor){
  const o=ownCopy(id), v=o.versions[o.versions.length-1];
  v.fiel=v.fiel===valor?undefined:valor;
  saveObra(id);
}
const fotoDados=async p=>p.startsWith('data:')?p:(await readImage(await (await fetch(p)).blob()))[0];
/* resumo das cores de uma foto, para achar as parecidas sem gastar pedido */
async function cores(url){
  const im=new Image(); im.src=url; await im.decode();
  const c=document.createElement('canvas'); c.width=c.height=32;
  const g=c.getContext('2d'); g.drawImage(im,0,0,32,32);
  const d=g.getImageData(0,0,32,32).data, h=new Array(64).fill(0);
  for(let i=0;i<d.length;i+=4)h[(d[i]>>6)*16+(d[i+1]>>6)*4+(d[i+2]>>6)]++;
  return h;
}
const parecenca=(a,b)=>a.reduce((s,x,i)=>s+Math.min(x,b[i]),0);
/* semCola: na prova, não pode usar como exemplo a própria foto que está sendo testada */
async function exemplosPara(images,fora,semCola){
  try{
    const alvos=await Promise.all(images.map(cores)), lista=[];
    for(const b of aprovadas(fora)){
      const planta=JSON.stringify(toAI(b,rawOf(b.id))).replace(/</g,'\\u003c'); if(planta.length>EXEMPLO_MAX)continue;
      const foto=await fotoDados(b.photos.find(Boolean)); if(images.includes(foto))continue;
      const c=await cores(foto), nota=Math.max(...alvos.map(a=>parecenca(a,c)));
      if(semCola&&nota>1024*.9)continue;
      lista.push({nota,...toParts([foto])[0],planta});
    }
    return lista.sort((x,y)=>y.nota-x.nota).slice(0,MAX_EXEMPLOS).map(({nota,...e})=>e);
  }catch(e){console.warn('sem exemplos',e);return []}
}
function fielCard(b){
  const f=fiel(b.id), op=(v,t)=>`<button class="chip${f===v?' on':''}" data-act="fiel" data-id="${v}" aria-pressed="${f===v}">${t}</button>`;
  return `<div class="card fiel"><h2>Ficou fiel à foto?</h2><div class="chips">${op(true,'Sim, ficou')}${op(false,'Ainda não')}</div>
    <p class="fine">${f===true?'Obrigado! Ela vai servir de exemplo para a IA nas suas próximas construções.':f===false?'Diga no pedido de ajuste o que está diferente. Quando ficar boa, marque Sim.':'As que você aprovar servem de exemplo para a IA nas próximas.'}</p></div>`;
}
