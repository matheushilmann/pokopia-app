/* ===================== IA (GEMINI) =====================
   As instruções ficam trancadas no console do Firebase (templates/). Daqui só
   saem imagens, o pedido curto e a planta atual; só volta JSON.
   ======================================================= */
const REFUSAL={
  nao_e_pokopia:'Não reconheci uma construção do Pokopia. Anexe fotos ou vídeos feitos no jogo.',
  fora_do_jogo:'Só ajusto construções do Pokopia. Peça uma mudança nela, como cor, janela ou telhado.',
  nao_suportado:'Essa mudança eu ainda não sei desenhar. Tente dizer o que mudar e onde, por exemplo: plataforma mais alta à esquerda.',
  nochange:'Nada mudou na planta. Se ainda não está como você quer, diga o que mudar e onde.',
  limite:'O limite gratuito deste modelo acabou por agora.',
  ocupado:'Este modelo está sobrecarregado agora.',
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
/* quem escolhe o modelo é a pessoa, vendo o tempo previsto. Ninguém troca sozinho no meio:
   este limite é só para não ficar esperando para sempre uma conexão que caiu */
const WAIT=900000;
const nomeModelo=q=>{const m=Cloud.modelos[q];return /lite/.test(m)?'Lite':m.replace(/^gemini-/,'').split('-').map(w=>w[0].toUpperCase()+w.slice(1)).join(' ')};

/* ---------- previsão de tempo: feita aqui no app, sem gastar pedido ----------
   Parte de quanto pedidos do mesmo tipo levaram neste aparelho e aumenta conforme
   o tamanho do pedido (quantas mudanças, imagens e peças na planta). */
const TEMPOS_LS='pokopia-tempos-v2';
const PADRAO={principal:{cor:45,mudanca:60,foto:50,fotos:60},reserva:{cor:12,mudanca:30,foto:20,fotos:25}};
let tempos={}, espera=null, esperaRelogio=0, telaAcesa=null, semCota={};
try{tempos=JSON.parse(localStorage.getItem(TEMPOS_LS))||{}}catch(e){}
const CORES=/\b(cor|cores|pint\w*|amarel\w*|azu\w*|rosas?|branc\w*|vermelh\w*|verde\w*|marrom|laranja|rox\w*|cinza|pret\w*)\b/;
const OBRAS=/\b(coloc\w*|adicion\w*|acrescent\w*|inclu\w*|falt\w*|mais|maior|menor|tir\w*|remov\w*|nov[ao]s?)\b/;
/* p = {kind, imagens, texto, planta}: imagens é a quantidade, planta o tamanho do texto dela */
function pesar(p){
  if(p.kind==='analisar')return {tipo:p.imagens>1?'fotos':'foto',peso:1+.12*Math.max(0,p.imagens-2)+.15*(p.exemplos||0)};
  const t=plainText(p.texto);
  if(!p.imagens&&CORES.test(t)&&!OBRAS.test(t))return {tipo:'cor',peso:1};
  const partes=t.split(/[,;.\n]|\be\b|\btambem\b/).filter(x=>x.trim().length>3).length;
  return {tipo:'mudanca',peso:1+.3*Math.min(5,Math.max(0,partes-1))+(p.imagens?.3:0)+Math.min(1,Math.max(0,(p.planta-6000)/15000))};
}
function previsao(qual,p){
  const {tipo,peso}=pesar(p), l=[...(tempos[qual+'-'+tipo]||[])].sort((a,b)=>a-b);
  return (l.length?l[l.length>>1]:PADRAO[qual][tipo])*peso;
}
function anotarTempo(qual,p,seg){
  if(seg<5)return;
  const {tipo,peso}=pesar(p), k=qual+'-'+tipo;
  tempos[k]=[...(tempos[k]||[]),Math.round(seg/peso)].slice(-9);
  try{localStorage.setItem(TEMPOS_LS,JSON.stringify(tempos))}catch(e){}
}
const tamanho=(kind,v)=>({kind,imagens:(v.imagens||[]).length,texto:v.pedido||'',planta:(v.planta||'').length,exemplos:(v.exemplos||[]).length});
function comecarEspera(qual,p,trocar){
  acabarEspera();
  espera={qual,desde:Date.now(),previsto:previsao(qual,p),trocar};
  esperaRelogio=setInterval(tickEspera,1000);
  /* sem isto o celular apaga a tela no meio e o pedido se perde */
  if(navigator.wakeLock)navigator.wakeLock.request('screen').then(l=>{if(espera)telaAcesa=l;else l.release()}).catch(()=>{});
}
function acabarEspera(){clearInterval(esperaRelogio);espera=null;if(telaAcesa){telaAcesa.release().catch(()=>{});telaAcesa=null}}
/* a cota do dia zera à meia-noite da Califórnia; aqui vira a hora local */
function horaDaCota(){
  const [h,m]=new Date().toLocaleTimeString('en-GB',{timeZone:'America/Los_Angeles',hour:'2-digit',minute:'2-digit'}).split(':').map(Number);
  return new Date(Date.now()+((24-h)*60-m)*6e4);
}
async function askOnce(kind,vars,lite,ms){
  let text;
  try{text=await Cloud.generate(kind,vars,lite,ms)}catch(e){console.warn(e);const error=errorReason(e);return {error,code:errorCode(e)||'rede',dia:error==='limite'&&/per.?day/i.test(String(e&&e.message))}}
  try{const a=JSON.parse(text);return a&&typeof a==='object'?{answer:a}:{error:'incompleta'}}catch(e){return {error:'incompleta'}}
}
/* modelo: 'principal' ou 'reserva', o que a pessoa escolheu.
   onTroca: avisa a tela que ela desistiu de esperar e pediu o reserva */
async function ask(kind,vars,{modelo='principal',onTroca}={}){
  const p=tamanho(kind,vars);
  const rodar=async(qual,parar)=>{
    const inicio=Date.now();
    comecarEspera(qual,p,parar); render();
    const r=await askOnce(kind,vars,qual==='reserva',WAIT);
    if(r.answer)anotarTempo(qual,p,(Date.now()-inicio)/1000);
    if(r.dia)semCota[qual]=horaDaCota().getTime();
    const info={modelo:Cloud.modelos[qual],seg:Math.round((Date.now()-inicio)/1000),plano:r.answer?String(r.answer.inventario||'').slice(0,900):''};
    return r.answer&&qual==='reserva'?{...r,lite:true,info}:{...r,info};
  };
  try{
    if(modelo==='reserva'||!onTroca)return await rodar(modelo);
    let trocar; const desistiu=new Promise(r=>{trocar=()=>r(null)});
    const r=await Promise.race([rodar('principal',trocar),desistiu]);
    if(r)return r;
    onTroca(); return await rodar('reserva');
  }finally{acabarEspera()}
}
/* recusa dita pelo reserva pode ser engano dele */
const reasonText=r=>REFUSAL[r.reason]+(r.code?` (código ${r.code})`:'')+(r.lite?` Quem respondeu foi o ${nomeModelo('reserva')}, que erra mais. Se achar que ele se enganou, tente com o ${nomeModelo('principal')}.`:'');
const refused=a=>a.recusa?(own(REFUSAL,a.recusa)?a.recusa:'nao_suportado'):null;

const AI={
  async analyze({id,images},opts){
    if(!arr(images).length)return {ok:false,reason:'nao_e_pokopia'};
    const exemplos=arr(opts&&opts.exemplos);
    const r=await ask('analisar',{catalogo:catalogText(),imagens:toParts(images),...(exemplos.length?{exemplos}:{})},opts), lite=r.lite;
    if(r.error)return {ok:false,reason:r.error,code:r.code};
    const no=refused(r.answer); if(no)return {ok:false,reason:no,lite};
    if(!r.answer.construcao)return {ok:false,reason:'incompleta'};
    const raw=Object.assign({id},fromAI(r.answer.construcao),{disclaimer:'Planta montada pela IA a partir das suas imagens. Confira antes de fabricar.'});
    return normalize({...raw})?{ok:true,raw,lite,info:r.info}:{ok:false,reason:'incompleta'};
  },
  /* pedido escrito e/ou imagens de outra construção usada como ideia */
  async adjust(build,raw,text,images=[],opts){
    const r=await ask('ajustar',{catalogo:catalogText(),pedido:paraIA(text.replace(/[<>{}]/g,' ').slice(0,400)),planta:JSON.stringify(toAI(build,raw)).replace(/</g,'\\u003c'),originais:toParts(opts&&opts.originals||[]),imagens:toParts(images)},opts), lite=r.lite;
    if(r.error)return {ok:false,reason:r.error,code:r.code};
    const info=r.info, no=refused(r.answer); if(no)return {ok:false,reason:no,lite,info};
    if(!temMudanca(r.answer))return {ok:false,reason:'incompleta',info};
    const next=mergeAnswer(build,raw,r.answer,images.length>0||TIRAR.test(plainText(text))), built=normalize({...next,mats:[]});
    if(!built)return {ok:false,reason:'incompleta'};
    const done=describeChanges(build,built);
    return done.length?{ok:true,raw:next,done,lite,info}:{ok:false,reason:'nochange',lite,info};
  }
};
