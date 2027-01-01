/* ===================== IA (GEMINI) =====================
   As instruções ficam trancadas no console do Firebase (templates/). Daqui só
   saem imagens, o pedido curto e a planta atual; só volta JSON.
   ======================================================= */
const REFUSAL={
  nao_e_pokopia:'Não reconheci uma construção do Pokopia. Anexe fotos ou vídeos feitos no jogo.',
  fora_do_jogo:'Só ajusto construções do Pokopia. Peça uma mudança nela, como cor, janela ou telhado.',
  nao_suportado:'Essa mudança eu ainda não sei desenhar. Tente dizer o que mudar e onde, por exemplo: plataforma mais alta à esquerda.',
  nochange:'A construção já está assim.',
  limite:'O limite gratuito da IA acabou por agora. Tente de novo mais tarde.',
  ocupado:'A IA está sobrecarregada agora. Tente de novo em alguns minutos.',
  permissao:'A IA recusou o acesso. Saia, entre de novo e tente outra vez.',
  incompleta:'A resposta da IA veio incompleta. Tente de novo.',
  falha:'Não consegui falar com a IA. Confira a conexão e tente de novo.'
};
/* lista de itens que vai junto com cada pedido: assim ela muda sem mexer nos modelos do console */
const catalogText=()=>Object.entries(ITEMS).map(([id,[name,,,site]])=>{const m=name.match(/\((.*)\)$/);return site===id&&m?`${id} = ${m[1]}`:`${id} = ${name}`}).join('; ')
  +'. Paredes: '+Object.keys(VARIANTS.parede).join(', ')+'. Telhados: '+Object.entries(VARIANTS.telhado).map(([id,v])=>`${id} (${v[0]})`).join(', ')+'. Cercas: '+Object.keys(VARIANTS.cerca).join(', ')+'.';
const toParts=urls=>urls.map(u=>({mime_type:'image/jpeg',contents:u.slice(u.indexOf(',')+1)}));
/* aparece no fim da mensagem, para dar para descobrir o motivo pelo celular */
function errorCode(e){
  if(e&&e.name==='AbortError')return 'tempo';
  const n=e&&e.customErrorData&&e.customErrorData.status||(/\[(\d{3})\b/.exec(String(e&&e.message))||[])[1];
  return n?String(n):'';
}
function errorReason(e){
  const s=String(e&&(e.message||e))+' '+String(e&&e.customErrorData&&e.customErrorData.status||'');
  if(/429|quota|RESOURCE_EXHAUSTED/i.test(s))return 'limite';
  if(/401|403|app.?check|unauthenticated|permission/i.test(s))return 'permissao';
  if(/^5/.test(errorCode(e))||errorCode(e)==='tempo'||/overload|unavailable|high demand/i.test(s))return 'ocupado';
  return 'falha';
}
/* o principal às vezes fica minutos sem responder: passou do tempo, conta como ocupado */
const WAIT={main:100000,only:170000,lite:120000};
async function askOnce(kind,vars,lite,ms){
  let text;
  try{text=await Cloud.generate(kind,vars,lite,ms)}catch(e){console.warn(e);return {error:errorReason(e),code:errorCode(e)||'rede'}}
  try{const a=JSON.parse(text);return a&&typeof a==='object'?{answer:a}:{error:'incompleta'}}catch(e){return {error:'incompleta'}}
}
/* sem cota ou sobrecarregado, o modelo reserva (mais simples) assume.
   mainOnly: só o principal; onLite: avisa a tela que a troca aconteceu */
async function ask(kind,vars,{mainOnly,onLite}={}){
  const main=await askOnce(kind,vars,false,mainOnly?WAIT.only:WAIT.main);
  if(mainOnly||(main.error!=='limite'&&main.error!=='ocupado'))return main;
  if(onLite)onLite();
  const spare=await askOnce(kind,vars,true,WAIT.lite);
  if(spare.answer)return {...spare,lite:true};
  return spare.error==='incompleta'?spare:{...main,code:`${main.code}, reserva ${spare.code}`};
}
/* recusa dita pelo reserva pode ser engano dele */
const reasonText=r=>REFUSAL[r.reason]+(r.code?` (código ${r.code})`:'')+(r.lite?' Quem respondeu foi o modelo reserva. Se achar que ele errou, tente mais tarde.':'');
const refused=a=>a.recusa?(own(REFUSAL,a.recusa)?a.recusa:'nao_suportado'):null;

const AI={
  async analyze({id,images},opts){
    if(!arr(images).length)return {ok:false,reason:'nao_e_pokopia'};
    const r=await ask('analisar',{catalogo:catalogText(),imagens:toParts(images)},opts), lite=r.lite;
    if(r.error)return {ok:false,reason:r.error,code:r.code};
    const no=refused(r.answer); if(no)return {ok:false,reason:no,lite};
    if(!r.answer.construcao)return {ok:false,reason:'incompleta'};
    const raw=Object.assign({id},fromAI(r.answer.construcao),{disclaimer:'Planta montada pela IA a partir das suas imagens. Confira antes de fabricar.'});
    return normalize({...raw})?{ok:true,raw,lite}:{ok:false,reason:'incompleta'};
  },
  /* pedido escrito e/ou imagens de outra construção usada como ideia */
  async adjust(build,raw,text,images=[],opts){
    const r=await ask('ajustar',{catalogo:catalogText(),pedido:text.replace(/[<>{}]/g,' ').slice(0,400),planta:JSON.stringify(toAI(build,raw)).replace(/</g,'\\u003c'),originais:toParts(opts&&opts.originals||[]),imagens:toParts(images)},opts), lite=r.lite;
    if(r.error)return {ok:false,reason:r.error,code:r.code};
    const no=refused(r.answer); if(no)return {ok:false,reason:no,lite};
    const next=mergeAnswer(build,raw,r.answer), built=normalize({...next,mats:[]});
    if(!built)return {ok:false,reason:'incompleta'};
    const done=describeChanges(build,built);
    return done.length?{ok:true,raw:next,done,lite}:{ok:false,reason:'nochange',lite};
  }
};
