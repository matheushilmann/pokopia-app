/* ===================== IA (GEMINI) =====================
   As instruções ficam trancadas no console do Firebase (templates/). Daqui só
   saem imagens, o pedido curto e a planta atual; só volta JSON.
   ======================================================= */
const REFUSAL={
  nao_e_pokopia:'Não reconheci uma construção do Pokopia. Anexe fotos ou vídeos feitos no jogo.',
  fora_do_jogo:'Só ajusto construções do Pokopia. Peça uma mudança nela, como cor, janela ou telhado.',
  nao_suportado:'Essa mudança eu ainda não sei desenhar. Tente pedir de outro jeito.',
  nochange:'A construção já está assim.',
  limite:'O limite gratuito da IA acabou por agora. Tente de novo mais tarde.',
  permissao:'A IA recusou o acesso. Saia, entre de novo e tente outra vez.',
  incompleta:'A resposta da IA veio incompleta. Tente de novo.',
  falha:'Não consegui falar com a IA. Confira a conexão e tente de novo.'
};
const toParts=urls=>urls.map(u=>({mime_type:'image/jpeg',contents:u.slice(u.indexOf(',')+1)}));
function errorReason(e){
  const s=String(e&&(e.message||e))+' '+String(e&&e.customErrorData&&e.customErrorData.status||'');
  if(/429|quota|RESOURCE_EXHAUSTED/i.test(s))return 'limite';
  if(/401|403|app.?check|unauthenticated|permission/i.test(s))return 'permissao';
  return 'falha';
}
async function ask(template,vars){
  let text;
  try{text=await Cloud.generate(template,vars)}catch(e){console.warn(e);return {error:errorReason(e)}}
  try{const a=JSON.parse(text);return a&&typeof a==='object'?{answer:a}:{error:'incompleta'}}catch(e){return {error:'incompleta'}}
}
const refused=a=>a.recusa?(own(REFUSAL,a.recusa)?a.recusa:'nao_suportado'):null;

const AI={
  async analyze({id,images}){
    const r=await ask('analisar',{imagens:toParts(images)});
    if(r.error)return {ok:false,reason:r.error};
    const no=refused(r.answer); if(no)return {ok:false,reason:no};
    if(!r.answer.construcao)return {ok:false,reason:'incompleta'};
    const raw=Object.assign({id},fromAI(r.answer.construcao),{disclaimer:'Planta montada pela IA a partir das suas imagens. Confira antes de fabricar.'});
    return normalize({...raw})?{ok:true,raw}:{ok:false,reason:'incompleta'};
  },
  /* pedido escrito e/ou imagens de outra construção usada como ideia */
  async adjust(build,raw,text,images=[]){
    const r=await ask('ajustar',{pedido:text.replace(/[<>{}]/g,' ').slice(0,160),planta:JSON.stringify(toAI(build,raw)).replace(/</g,'\\u003c'),imagens:toParts(images)});
    if(r.error)return {ok:false,reason:r.error};
    const no=refused(r.answer); if(no)return {ok:false,reason:no};
    const next=mergeAnswer(build,raw,r.answer), built=normalize({...next,mats:[]});
    if(!built)return {ok:false,reason:'incompleta'};
    const done=describeChanges(build,built);
    return done.length?{ok:true,raw:next,done}:{ok:false,reason:'nochange'};
  }
};
