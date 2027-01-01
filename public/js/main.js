/* ===================== ENTRADA E NUVEM ===================== */
import * as fb from '../vendor/firebase.js';
import { CONFIG } from '../config.js';

const gate=document.getElementById('gate'), shell=document.getElementById('shell');
function screen(title,text,button,action){
  shell.hidden=true; gate.hidden=false;
  gate.innerHTML='<div class="card"><h1></h1><p></p></div>';
  gate.querySelector('h1').textContent=title; gate.querySelector('p').textContent=text;
  if(button){const b=document.createElement('button');b.className='btn';b.textContent=button;b.onclick=action;gate.firstChild.append(b)}
}

async function boot(){
  const local=['localhost','127.0.0.1'].includes(location.hostname);
  /* no Firebase Hosting a configuração do projeto vem deste endereço reservado */
  let config;
  try{config=await (await fetch('/__/firebase/init.json')).json()}
  catch(e){if(!local)throw e;config={apiKey:'demo',projectId:'demo-pokopia',appId:'1:1:web:1',authDomain:'demo-pokopia.firebaseapp.com'}}
  if(location.hostname.endsWith('.web.app'))config.authDomain=location.hostname;
  const app=fb.initializeApp(config);
  if(CONFIG.recaptchaSiteKey){
    if(local)self.FIREBASE_APPCHECK_DEBUG_TOKEN=true;
    fb.initializeAppCheck(app,{provider:new fb.ReCaptchaEnterpriseProvider(CONFIG.recaptchaSiteKey),isTokenAutoRefreshEnabled:true});
  }
  const auth=fb.getAuth(app);
  const db=fb.initializeFirestore(app,{localCache:fb.persistentLocalCache({tabManager:fb.persistentMultipleTabManager()})});
  if(local){fb.connectAuthEmulator(auth,'http://127.0.0.1:9099',{disableWarnings:true});fb.connectFirestoreEmulator(db,'127.0.0.1',8080)}
  const model=fb.getTemplateGenerativeModel(fb.getAI(app,{backend:new fb.GoogleAIBackend(),useLimitedUseAppCheckTokens:true}));

  const login=async()=>{
    const provider=new fb.GoogleAuthProvider();
    provider.setCustomParameters({prompt:'select_account'});
    try{await fb.signInWithPopup(auth,provider)}
    catch(e){
      if(e.code==='auth/popup-blocked'||e.code==='auth/operation-not-supported-in-this-environment')return fb.signInWithRedirect(auth,provider);
      if(e.code!=='auth/popup-closed-by-user'&&e.code!=='auth/cancelled-popup-request')screen('Não deu para entrar','Tente de novo.','Entrar com Google',login);
    }
  };

  let stop=[];
  fb.onAuthStateChanged(auth,async user=>{
    stop.forEach(f=>f()); stop=[];
    if(!user){
      if(started){location.hash='';location.reload();return}
      screen('Construções no Pokopia','Entre para ver suas construções e guardar o progresso.','Entrar com Google',login);
      return;
    }
    const out=()=>fb.signOut(auth);
    let allowed, admin;
    screen('Um instante','Conferindo seu acesso…');
    try{const s=await fb.getDoc(fb.doc(db,'allow',user.email));allowed=s.exists();admin=allowed&&s.data().admin===true}
    catch(e){console.warn(e);screen('Sem conexão','Não consegui conferir seu acesso agora.','Tentar de novo',()=>location.reload());return}
    if(!allowed){screen('Sem acesso',`A conta ${user.email} não está na lista deste app.`,'Sair',out);return}
    start(user,admin);
  });

  function start(user,admin){
    const base=['users',user.uid];
    const obraRef=id=>fb.doc(db,...base,'obras',id), fotoRef=(id,i)=>fb.doc(db,...base,'obras',id,'fotos',String(i));
    const marksRef=fb.doc(db,...base,'estado','progresso');
    /* construção, as 6 fotos possíveis e o progresso dela, tudo junto. gone: marca de que a do app foi excluída */
    const wipe=(w,id,keys,gone)=>{
      for(let i=0;i<6;i++)w.delete(fotoRef(id,i));
      w.delete(obraRef(id));
      if(keys.length||gone)w.set(marksRef,{marcas:{...Object.fromEntries(keys.map(k=>[k,fb.deleteField()])),...(gone?{[gone]:true}:{})}},{merge:true});
    };
    /* hora do servidor (vem no login), para um relógio adiantado não apagar antes do prazo */
    const serverNow=async()=>Math.min(Date.now(),Date.parse((await user.getIdTokenResult()).issuedAtTime)+72e5);
    window.Cloud={
      admin, modelos:CONFIG.modelos,
      signOut:()=>fb.signOut(auth),
      saveMarks:marks=>fb.setDoc(marksRef,{marcas:marks},{merge:true}),
      saveObra:(id,data,photos)=>{
        const batch=fb.writeBatch(db);
        (photos||[]).forEach((url,i)=>batch.set(fotoRef(id,i),{data:url}));
        batch.set(obraRef(id),{...data,updatedAt:fb.serverTimestamp()});
        return batch.commit();
      },
      trashObra:id=>fb.updateDoc(obraRef(id),{deletedAt:fb.serverTimestamp(),updatedAt:fb.serverTimestamp()}),
      restoreObra:id=>fb.updateDoc(obraRef(id),{deletedAt:fb.deleteField(),updatedAt:fb.serverTimestamp()}),
      deleteObra:(id,keys,gone)=>{const batch=fb.writeBatch(db);wipe(batch,id,keys,gone);return batch.commit()},
      /* só apaga se, no servidor, a construção venceu o prazo em Excluídas ou já não existe
         (a do app pode não ter registro e estar em uso) */
      expireObra:(id,keys,limit,gone)=>fb.runTransaction(db,async tx=>{
        const s=await tx.get(obraRef(id)), at=s.exists()&&s.data().deletedAt;
        if(s.exists()?at&&at.toMillis()<=limit:!gone)wipe(tx,id,keys,gone);
      }),
      loadPhotos:async id=>{
        const snap=await fb.getDocs(fb.collection(db,...base,'obras',id,'fotos'));
        const out=[]; snap.forEach(d=>out[+d.id]=d.data().data); return out;
      },
      generate:async(kind,vars,lite,timeout)=>{
        const templateId=CONFIG[(kind==='analisar'?'templateAnalisar':'templateAjustar')+(lite===true?'Lite':lite||'')];
        const res=await model.generateContent({templateId,templateVariables:vars},{timeout});
        return res.response.text();
      }
    };

    const first={marks:false,obras:false}; let cleaned=false;
    const ready=()=>{
      if(!first.marks||!first.obras)return;
      gate.hidden=true; shell.hidden=false;
      if(!started)startApp(); else{reload();render()}
      if(!cleaned){cleaned=true;serverNow().then(cleanTrash).catch(e=>console.warn(e))}
    };
    const lost=e=>{console.warn(e);screen('Algo deu errado','Não consegui ler seus dados.','Tentar de novo',()=>location.reload())};
    stop.push(fb.onSnapshot(marksRef,snap=>{
      checks={...((snap.data()||{}).marcas||{})}; first.marks=true; ready();
    },lost));
    let turn=0;
    stop.push(fb.onSnapshot(fb.collection(db,...base,'obras'),async snap=>{
      const mine=++turn, docs={};
      snap.forEach(d=>docs[d.id]=d.data({serverTimestamps:'estimate'}));
      await cloudObras(docs);
      if(mine!==turn)return;
      first.obras=true; ready();
    },lost));
  }
}
boot().catch(e=>{console.error(e);screen('Não abriu','Este app precisa ser aberto pelo endereço do Firebase, com internet.','Tentar de novo',()=>location.reload())});
