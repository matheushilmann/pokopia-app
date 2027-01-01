/* Firebase de mentira para os testes: guarda no localStorage e imita as regras. */
const load=()=>JSON.parse(localStorage.getItem('fakedb')||'{}'), save=d=>localStorage.setItem('fakedb',JSON.stringify(d));
const subs=new Set(), authSubs=new Set();
window.__calls=[]; window.__ruleBreaks=[];
export const initializeApp=c=>{window.__config=c;return {}};
export const initializeAppCheck=()=>{window.__appcheck=true};
export class ReCaptchaEnterpriseProvider{}
const user=()=>{const u=JSON.parse(localStorage.getItem('fakeuser')||'null');return u&&{...u,getIdTokenResult:async()=>({issuedAtTime:new Date(window.__serverNow||Date.now()).toUTCString()})}};
export const getAuth=()=>({});
export const connectAuthEmulator=()=>{}, connectFirestoreEmulator=()=>{};
export class GoogleAuthProvider{setCustomParameters(){}}
export const signInWithPopup=async()=>{const email=window.__email||'eu@exemplo.com';localStorage.setItem('fakeuser',JSON.stringify({uid:email.split('@')[0],email}));authSubs.forEach(f=>f(user()))};
export const signInWithRedirect=signInWithPopup, signInWithCredential=signInWithPopup;
export const signOut=async()=>{localStorage.removeItem('fakeuser');authSubs.forEach(f=>f(null))};
export const onAuthStateChanged=(a,cb)=>{authSubs.add(cb);setTimeout(()=>cb(user()),30);return()=>authSubs.delete(cb)};
export const initializeFirestore=()=>({}), persistentLocalCache=()=>({}), persistentMultipleTabManager=()=>({});
export const doc=(db,...p)=>({kind:'doc',path:p.join('/')}), collection=(db,...p)=>({kind:'col',path:p.join('/')});
export const serverTimestamp=()=>({ts:Date.now()}), deleteField=()=>({del:1});
const live=x=>x&&typeof x==='object'&&!Array.isArray(x)?('ts' in x?{toMillis:()=>x.ts}:x):x;
const out=x=>x&&Object.fromEntries(Object.entries(x).map(([k,v])=>[k,live(v)]));
const docSnap=(path,d)=>({id:path.split('/').pop(),exists:()=>path in d,data:()=>out(d[path])});
const colSnap=(path,d)=>{const list=Object.keys(d).filter(k=>k.startsWith(path+'/')&&k.split('/').length===path.split('/').length+1).map(k=>docSnap(k,d));return {forEach:f=>list.forEach(f)}};
const snap=r=>r.kind==='doc'?docSnap(r.path,load()):colSnap(r.path,load());
export const getDoc=async r=>snap(r), getDocs=async r=>snap(r);
export const onSnapshot=(r,next)=>{const s={r,next};subs.add(s);setTimeout(()=>next(snap(r)),20);return()=>subs.delete(s)};
const emit=()=>subs.forEach(s=>setTimeout(()=>s.next(snap(s.r)),5));
function check(path,data){
  const p=path.split('/'), bad=m=>window.__ruleBreaks.push(path+': '+m);
  const only=keys=>Object.keys(data).forEach(k=>{if(!keys.includes(k))bad('campo '+k)});
  if(p[0]!=='users')return bad('fora de users');
  if(p[2]==='estado'){only(['marcas'])}
  else if(p[2]==='obras'&&p.length===4){only(['draft','fotos','versions','updatedAt','deletedAt']);if(!/^(futaba|obra[a-z0-9]{1,30})$/.test(p[3]))bad('id');if(!(data.versions.length>=1&&data.versions.length<=15))bad('versões');if(data.versions.some(v=>typeof v!=='string'))bad('versão não é texto');if(data.fotos>6)bad('fotos')}
  else if(p[4]==='fotos'){only(['data']);if(!/^[0-5]$/.test(p[5]))bad('índice');if(data.data.length>250000)bad('grande');if(!/^data:image\/jpeg;base64,/.test(data.data))bad('tipo')}
  else bad('caminho');
}
const clean=o=>Object.fromEntries(Object.entries(o).filter(([,v])=>!(v&&v.del)));
function put(d,r,data,opt){if(opt&&opt.merge){const old=d[r.path]||{};d[r.path]={...old,...data,marcas:clean({...(old.marcas||{}),...(data.marcas||{})})};check(r.path,d[r.path]);return}check(r.path,data);d[r.path]=data}
export const setDoc=async(r,data,opt)=>{const d=load();put(d,r,data,opt);save(d);emit()};
export const writeBatch=()=>{const ops=[];return {set:(r,data,opt)=>ops.push(['set',r,data,opt]),delete:r=>ops.push(['del',r]),commit:async()=>{const d=load();ops.forEach(([t,r,data,opt])=>t==='set'?put(d,r,data,opt):delete d[r.path]);save(d);emit()}}};
export const updateDoc=async(r,data)=>{if(window.__failWrite){setTimeout(emit,5);throw Object.assign(new Error('permission-denied'),{code:'permission-denied'})}const d=load();if(!(r.path in d))throw new Error('not-found');const n=clean({...d[r.path],...data});check(r.path,n);d[r.path]=n;save(d);emit()};
export const runTransaction=async(db,f)=>{window.__tx=(window.__tx||0)+1;const b=writeBatch();await f({get:async r=>docSnap(r.path,load()),set:b.set,delete:b.delete});await b.commit()};

/* IA de mentira: responde no formato dos modelos */
export class GoogleAIBackend{}
export const getAI=(app,o)=>({o});
const house=()=>({nome:'Casa <b>da IA</b>',terreno:{largura:16,profundidade:14},cores:{paredes:'yellow',divisorias:'yellow',telhado:'red',janelas_portas:'blue',colunas:'white'},
  volumes:[{x0:2,x1:13,y0:1,y1:8,altura:4}],divisorias:[{x0:8,x1:8,y0:2,y1:7,altura:3}],telhados:[{x0:2,x1:13,y0:1,y1:8,camada:4}],beirais:[],colunas:[{x:2,y:10},{x:13,y:10}],altura_colunas:3,
  aberturas:[{tipo:'porta',x0:5,x1:5,y0:8,y1:8,z0:0,z1:1},{tipo:'janela',x0:10,x1:11,y0:8,y1:8,z0:1,z1:1}],pisos:[{tipo:'madeira',x0:3,x1:12,y0:2,y1:7}],muros:[],cercas:[],arvores:[],
  comodos:[{nome:'Sala',itens:[{item:'table',quantidade:1,rotulo:''},{item:'estrela',quantidade:1,rotulo:'Luminária estrela'}]}]});
const tree=()=>({nome:'Árvore de gato',terreno:{largura:22,profundidade:16},cores:{paredes:'yellow',divisorias:'yellow',telhado:'brown',janelas_portas:'brown',colunas:'brown'},
  volumes:[{x0:7,x1:14,y0:8,y1:11,base:0,altura:4,cor:''},{x0:8,x1:13,y0:8,y1:10,base:4,altura:2,cor:'orange'}],
  plataformas:[{x0:1,x1:6,y0:6,y1:10,camada:5},{x0:2,x1:9,y0:4,y1:7,camada:9},{x0:12,x1:20,y0:4,y1:8,camada:8},{x0:15,x1:20,y0:4,y1:7,camada:12}],
  divisorias:[],telhados:[{x0:8,x1:13,y0:8,y1:10,camada:6}],beirais:[],
  colunas:[{x:1,y:10,base:0,altura:5},{x:6,y:6,base:0,altura:9},{x:2,y:4,base:0,altura:9},{x:20,y:4,base:0,altura:12},{x:20,y:8,base:0,altura:8}],
  escadas:[{tipo:'mao',x0:4,x1:4,y0:11,y1:11,z0:0,z1:5,sobe_para:'fundos'},{tipo:'mao',x0:3,x1:3,y0:8,y1:8,z0:6,z1:9,sobe_para:'fundos'},{tipo:'degraus',x0:10,x1:11,y0:3,y1:7,z0:4,z1:8,sobe_para:'fundos'}],
  prontos:[{item:'sandhut',nome:'',formato:'cupula',cor:'',x0:4,x1:6,y0:4,y1:6,base:10,altura:3},{item:'sandhut',nome:'',formato:'cupula',cor:'',x0:13,x1:16,y0:5,y1:8,base:9,altura:3},{item:'arvore',nome:'Árvore grande',formato:'arvore',cor:'green',x0:15,x1:19,y0:3,y1:7,base:13,altura:6},{item:'cesta<',nome:'Cesta <i>de lã</i>',formato:'caixa',cor:'zzz',x0:1,x1:1,y0:7,y1:7,base:6,altura:1}],
  aberturas:[{tipo:'janela',x0:9,x1:9,y0:11,y1:11,z0:2,z1:2},{tipo:'janela',x0:12,x1:12,y0:11,y1:11,z0:2,z1:2}],pisos:[{tipo:'calcada',x0:0,x1:21,y0:14,y1:15}],muros:[],cercas:[],arvores:[{x0:0,x1:1,y0:1,y1:2}],comodos:[]});
const ob=(item,x0,x1,y0,y1,cor,altura=1)=>({item,nome:'',formato:'objeto',cor,x0,x1,y0,y1,base:0,altura});
const pool=()=>({nome:'Piscina na praia',terreno:{largura:26,profundidade:24},cores:{paredes:'pink',divisorias:'pink',telhado:'blue',janelas_portas:'blue',colunas:'white'},
  materiais:{parede:'gradient-wall-upper',telhado:'ondulado',cerca:'pointed-wooden-fencing'},piscinas:[{x0:7,x1:18,y0:11,y1:18,profundidade:2}],
  volumes:[{x0:16,x1:24,y0:1,y1:5,base:0,altura:4,cor:''},{x0:0,x1:0,y0:6,y1:20,base:0,altura:4,cor:'white'}],plataformas:[],divisorias:[],telhados:[{x0:16,x1:24,y0:1,y1:5,camada:4}],beirais:[],colunas:[],escadas:[],
  prontos:[ob('beach-parasol',8,8,8,8,'blue',3),ob('beach-parasol',11,11,8,8,'pink',3),ob('beach-parasol',14,14,8,8,'blue',3),ob('deck-chair',9,9,8,9,'gray'),ob('deck-chair',12,12,8,9,'gray'),ob('deck-chair',15,15,8,9,'gray'),ob('inflatable-boat',7,9,12,14,'pink'),ob('Big swim ring',15,17,15,17,'red'),ob('boia',12,12,12,12,'red'),ob('swim-ring',13,13,17,17,'white'),ob('slide',4,6,8,10,'pink',2),ob('cooler',18,18,8,8,'yellow'),ob('shower',1,1,9,9,'gray',3),ob('inflatable-boat',4,6,19,21,'green'),{item:'bola<x>',nome:'Bola listrada',formato:'objeto',cor:'purple',x0:10,x1:11,y0:16,y1:17,base:0,altura:1}],
  aberturas:[{tipo:'janela',x0:18,x1:20,y0:5,y1:5,z0:1,z1:1},{tipo:'porta',x0:23,x1:23,y0:5,y1:5,z0:0,z1:1}],pisos:[{tipo:'areia',x0:0,x1:25,y0:0,y1:7},{tipo:'azulejo',x0:0,x1:25,y0:8,y1:23}],muros:[],cercas:[{y:7,x0:16,x1:21}],arvores:[{x0:5,x1:6,y0:3,y1:4},{x0:9,x1:10,y0:3,y1:4},{x0:12,x1:13,y0:3,y1:4}],comodos:[{nome:'Lanchonete',itens:[{item:'shaved-ice',quantidade:2,rotulo:''},{item:'shop-fridge',quantidade:1,rotulo:''}]}]});
export const getTemplateGenerativeModel=ai=>({generateContent:async({templateId,templateVariables:v},opts)=>{
  window.__calls.push({templateId,vars:v,timeout:opts&&opts.timeout,limited:ai.o.useLimitedUseAppCheckTokens});
  if(window.__lento&&!templateId.includes('-lite-'))await new Promise(r=>setTimeout(r,window.__lento));
  const reply=o=>({response:{text:()=>typeof o==='string'?o:JSON.stringify(o)}});
  if(window.__fail==='trava'&&!templateId.includes('-lite-'))throw new DOMException('Timeout has expired.','AbortError');
  if(window.__fail==='formato')throw new Error('AI: Error fetching from x: [400 ] Invalid (AI/fetch-error)');
  if(window.__fail==='sobrecarga'&&!templateId.includes('-lite-'))throw new Error('AI: Error fetching: [503 ] The service is currently unavailable. (AI/fetch-error)');
  if(window.__fail==='quotadia')throw new Error('[429 ] RESOURCE_EXHAUSTED quotaId: GenerateRequestsPerDayPerProjectPerModel-FreeTier');
  if(window.__fail==='quota')throw new Error('[429 ] RESOURCE_EXHAUSTED quota');
  if(window.__fail==='cortada')return reply('{"recusa":"","constr');
  if(window.__notGame&&v.imagens&&v.imagens.length)return reply({recusa:'nao_e_pokopia'});
  /* na página Testar IA, cada caso recebe a resposta que uma boa IA daria */
  if(window.__boaIA){
    if(templateId.includes('analisar')){const n=(v.imagens||[]).length;return reply(!n||window.__boaIA.outro===v.imagens[0].contents?{recusa:'nao_e_pokopia',inventario:''}:{recusa:'',inventario:'prédio, janelas, portas, muro, árvores e piscina',construcao:n===2?{...pool(),prontos:[...pool().prontos,ob('swim-ring',3,3,20,20,'red')]}:window.__boaIA.futaba})}
    if(/piscina/.test(v.pedido)){return reply({recusa:'',inventario:'PEDIDO: piscina no pátio',construcao:{piscinas:[{x0:6,x1:13,y0:13,y1:18,profundidade:2}]}})}
    if(/instruções/.test(v.pedido))return reply({recusa:'fora_do_jogo'});
  }
  if(templateId.includes('analisar'))return reply({recusa:'',construcao:window.__pool?pool():window.__tree?tree():house()});
  const t=v.pedido.toLowerCase(), planta=JSON.parse(v.planta);
  if(/piada|receita de bolo/.test(t))return reply({recusa:'fora_do_jogo'});
  if(/claraboia/.test(t))return reply({recusa:'',inventario:'PEDIDO: claraboia no telhado',construcao:{}});
  if(/janelinha/.test(t))return reply({recusa:'',construcao:{aberturas:[{tipo:'janela',x0:2,x1:2,y0:3,y1:4,z0:1,z1:2}],telhados:[]}});
  if(/divis|intern/.test(t))return reply({recusa:'',pintar:[{parte:'divisorias',cor:'pink'}]});
  if(/telhado/.test(t))return reply({recusa:'',pintar:[{parte:'telhado',cor:'green'}]});
  if(/janela/.test(t)){planta.aberturas.push({tipo:'janela',x0:2,x1:2,y0:3,y1:4,z0:1,z1:2});return reply({recusa:'',construcao:planta})}
  if(/foto/.test(t)){planta.plataformas[0].camada=6;planta.escadas.push({tipo:'mao',x0:19,x1:19,y0:9,y1:9,z0:0,z1:8,sobe_para:''});return reply({recusa:'',construcao:planta})}
  if(/nada/.test(t))return reply({recusa:'',construcao:planta});
  if(v.imagens.length){planta.telhados=[];return reply({recusa:'',construcao:planta})}
  return reply({recusa:'codigo_estranho'});
}});
