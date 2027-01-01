/* ===================== CONVERSA COM A IA: FORMATO =====================
   A IA recebe e devolve um formato simples, em português. Aqui ele vira o
   formato do app (e vice-versa). Nada daqui é confiado: tudo passa por
   normalize() antes de ser desenhado.
   ===================================================================== */
const FLOOR={sand:'areia',stone:'calcada',floor:'madeira',water:'agua',tile:'azulejo'};
const FLOOR_BACK=Object.fromEntries(Object.entries(FLOOR).map(([a,b])=>[b,a]));
const arr=v=>Array.isArray(v)?v:[];
const rectOf=o=>({x0:o.x0,x1:o.x1,y0:o.y0,y1:o.y1});

function toAI(build,raw){
  const g=raw.geo, gr=g.ground||{}, L=build.look;
  return {
    nome:raw.name, terreno:{largura:g.w,profundidade:g.d},
    cores:{paredes:L.wall,divisorias:L.inner,telhado:L.roof,janelas_portas:L.trim,colunas:L.pillar},
    materiais:{parede:L.wallMat||'',telhado:L.roofMat||'',cerca:L.fenceMat||''},
    piscinas:arr(g.pools).map(o=>({...rectOf(o),profundidade:o.depth||2})),
    volumes:arr(g.walls).map(o=>({...rectOf(o),base:o.z||0,altura:o.h,cor:o.color||''})),
    plataformas:arr(g.decks).map(o=>({...rectOf(o),camada:o.z})),
    divisorias:arr(g.inner).map(o=>({...rectOf(o),base:o.z||0,altura:o.h})),
    telhados:arr(g.roofs).map(o=>({...rectOf(o),camada:o.z})),
    beirais:arr(g.eaves).map(e=>({x0:e.x[0],x1:e.x[1],y0:e.y[0],y1:e.y[1],camada:e.z})),
    colunas:arr(g.pillars).map(([x,y,z,h])=>({x,y,base:z||0,altura:h||g.pillarH||3})),
    escadas:arr(g.stairs).map(o=>({tipo:o.kind,...rectOf(o),z0:o.z0,z1:o.z1,sobe_para:o.dir||''})),
    prontos:arr(g.props).map(o=>({item:o.item,nome:o.name||'',formato:o.shape||'',cor:o.color||'',...rectOf(o),base:o.z||0,altura:o.h})),
    aberturas:arr(g.open).map(([t,x,y,z])=>({tipo:t==='w'?'janela':'porta',x0:x[0],x1:x[1],y0:y[0],y1:y[1],z0:z[0],z1:z[1]})),
    pisos:arr(gr.areas).map(([t,x0,x1,y0,y1])=>({tipo:FLOOR[t],x0,x1,y0,y1})),
    muros:arr(gr.lowwalls).flatMap(l=>l.segments.map(([x0,x1])=>({y:l.y,x0,x1,altura:l.h,cor:l.color}))),
    cercas:arr(gr.fences).flatMap(l=>l.segments.map(([x0,x1])=>({y:l.y,x0,x1}))),
    arvores:arr(gr.trees).map(([x0,x1,y0,y1])=>({x0,x1,y0,y1})),
    comodos:arr(raw.rooms).map(([nome,itens])=>({nome,itens:itens.map(([item,quantidade,rotulo])=>({item,quantidade,rotulo:rotulo||''}))}))
  };
}
function fromAI(c){
  const C=c.cores||{}, T=c.terreno||{}, M=c.materiais||{};
  return {
    name:c.nome,
    look:{wall:C.paredes,inner:C.divisorias||C.paredes,roof:C.telhado,trim:C.janelas_portas,pillar:C.colunas,wallMat:M.parede||null,roofMat:M.telhado||null,fenceMat:M.cerca||null},
    geo:{w:T.largura,d:T.profundidade,
      walls:arr(c.volumes).map(o=>({...rectOf(o),z:o.base,h:o.altura,...(o.cor?{color:o.cor}:{})})),
      decks:arr(c.plataformas).map(o=>({...rectOf(o),z:o.camada})),
      inner:arr(c.divisorias).map(o=>({...rectOf(o),z:o.base,h:o.altura})),
      roofs:arr(c.telhados).map(o=>({...rectOf(o),z:o.camada})),
      eaves:arr(c.beirais).map(o=>({x:[o.x0,o.x1],y:[o.y0,o.y1],z:o.camada})),
      pillars:arr(c.colunas).map(p=>[p.x,p.y,p.base||0,p.altura||c.altura_colunas||3]),
      stairs:arr(c.escadas).map(o=>({...rectOf(o),z0:o.z0,z1:o.z1,kind:o.tipo,dir:o.sobe_para})),
      pools:arr(c.piscinas).map(o=>({...rectOf(o),depth:o.profundidade})),
      props:arr(c.prontos).map(o=>({...rectOf(o),z:o.base,h:o.altura,item:o.item,name:o.nome,shape:o.formato,color:o.cor})),
      open:arr(c.aberturas).map(o=>[o.tipo==='janela'?'w':'d',[o.x0,o.x1],[o.y0,o.y1],[o.z0,o.z1]]),
      ground:{
        areas:arr(c.pisos).map(p=>[FLOOR_BACK[p.tipo],p.x0,p.x1,p.y0,p.y1]),
        lowwalls:arr(c.muros).map(m=>({y:m.y,segments:[[m.x0,m.x1]],h:m.altura,color:m.cor})),
        fences:arr(c.cercas).map(m=>({y:m.y,segments:[[m.x0,m.x1]]})),
        trees:arr(c.arvores).map(t=>[t.x0,t.x1,t.y0,t.y1])
      }
    },
    rooms:arr(c.comodos).map(r=>[r.nome,arr(r.itens).map(i=>[i.item,i.quantidade,i.rotulo||undefined])])
  };
}
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
/* aplica a resposta de um ajuste sobre a construção atual */
const TIRAR=/\b(tir\w*|remov\w*|apag\w*|exclu\w*|delet\w*|sem|so|apenas|menos|menor\w*|diminu\w*|troc\w*|substitu\w*|mud\w*|mov\w*|diferente\w*|errad\w*|corrij\w*|corrig\w*|igual|parecid\w*|foto\w*|refa\w*)\b/;
/* a IA devolve só os campos que mudaram; o resto vem da planta atual. Se ninguém pediu para tirar
   nem corrigir e uma lista volta menor, ela mandou só a novidade: junta, em vez de apagar o resto */
function completar(atual,mudou,podeTirar){
  const out={...atual};
  Object.entries(mudou||{}).forEach(([k,v])=>{
    if(!own(atual,k)||v===null||v===undefined)return;
    if(Array.isArray(atual[k])){if(!Array.isArray(v))return;
      const ja=new Set(atual[k].map(x=>JSON.stringify(x)));
      out[k]=podeTirar||v.length>=atual[k].length?v:[...atual[k],...v.filter(x=>!ja.has(JSON.stringify(x)))]}
    else if(typeof atual[k]==='object'){if(typeof v==='object')out[k]={...atual[k],...Object.fromEntries(Object.entries(v).filter(([,x])=>x!==''&&x!==null))}}
    else out[k]=v;
  });
  return out;
}
/* respondeu alguma mudança, e não só o plano */
const temMudanca=a=>arr(a.pintar).length>0||!!a.construcao&&Object.keys(a.construcao).length>0;
function mergeAnswer(build,raw,answer,podeTirar=true){
  let next=JSON.parse(JSON.stringify(raw));
  next.look=Object.assign({},build.look,next.look);
  if(answer.construcao&&Object.keys(answer.construcao).length){
    const before=toAI(build,raw), made=fromAI(completar(before,answer.construcao,podeTirar));
    const after=toAI(Object.assign({},build,{look:Object.assign({},build.look,made.look)}),made);
    const shell=same(before.volumes,after.volumes)&&same(before.terreno,after.terreno);
    /* só substitui o que realmente mudou, para não perder os detalhes feitos à mão */
    if(!same(before.cores,after.cores)||!same(before.materiais,after.materiais))next.look=made.look;
    if(!shell){next.geo=made.geo;delete next.facades;delete next.steps;delete next.tip}
    else{
      const g=next.geo;
      [['divisorias','inner'],['telhados','roofs'],['beirais','eaves'],['colunas','pillars'],['aberturas','open'],['plataformas','decks'],['escadas','stairs'],['prontos','props'],['piscinas','pools']].forEach(([k,f])=>{if(!same(before[k],after[k]))g[f]=made.geo[f]});
      g.ground=Object.assign({},g.ground);
      [['pisos','areas'],['muros','lowwalls'],['cercas','fences'],['arvores','trees']].forEach(([k,f])=>{if(!same(before[k],after[k]))g.ground[f]=made.geo.ground[f]});
    }
    if(!same(before.comodos,after.comodos)){next.rooms=made.rooms;delete next.roomsLabel}
  }
  arr(answer.pintar).forEach(p=>paintPart(next,p.parte,p.cor));
  return next;
}
const PARTS={paredes:'wall',divisorias:'inner',telhado:'roof',janelas_portas:'trim',colunas:'pillar',muro:'low'};
const PART_NAME={wall:'Paredes de fora',inner:'Divisórias',roof:'Telhado',trim:'Janelas e portas',pillar:'Colunas',low:'Muro'};
function paintPart(raw,parte,color){
  const part=PARTS[parte]; if(!part||!own(PALETTE,color))return;
  const L=raw.look, g=raw.geo;
  if(part==='wall'){L.inner=L.inner||L.wall;L.wall=color;(g.walls||[]).forEach(w=>delete w.color)}
  else if(part==='inner'){L.inner=color;(g.inner||[]).forEach(w=>delete w.color)}
  else if(part==='low')((g.ground||{}).lowwalls||[]).forEach(l=>l.color=color);
  else L[part]=color;
}
/* resumo escrito pelo app (a IA não escreve texto para a tela) */
function describeChanges(prev,next){
  const out=[], a=prev.look, b=next.look;
  Object.entries({wall:'wall',inner:'inner',roof:'roof',trim:'trim',pillar:'pillar'}).forEach(([k])=>{
    if(a[k]!==b[k]&&(k!=='inner'||next.geo.inner.length))out.push(`${PART_NAME[k]}: ${PALETTE[b[k]].m}`);
  });
  const low=x=>x.geo.ground.lowwalls.map(l=>l.color)[0];
  if(low(prev)!==low(next)&&low(next))out.push(`Muro: ${PALETTE[low(next)].m}`);
  if(!same(prev.geo.walls.map(w=>[rectOf(w),w.z,w.h]),next.geo.walls.map(w=>[rectOf(w),w.z,w.h])))out.push('Volumes refeitos');
  else if(a.wall===b.wall&&!same(prev.geo.walls.map(w=>w.color),next.geo.walls.map(w=>w.color)))out.push('Cor de um volume mudou');
  if(!same(prev.geo.inner.map(w=>[rectOf(w),w.z,w.h]),next.geo.inner.map(w=>[rectOf(w),w.z,w.h])))out.push('Divisórias mudaram');
  if(count(prev,'win')!==count(next,'win'))out.push(`Janelas: ${count(prev,'win')} → ${count(next,'win')} blocos`);
  else if(count(prev,'door')!==count(next,'door'))out.push(`Portas: ${count(prev,'door')/2} → ${count(next,'door')/2}`);
  else if(!same(prev.geo.open,next.geo.open))out.push('Janelas ou portas mudaram de lugar');
  if(!same(prev.geo.roofs,next.geo.roofs)||!same(prev.geo.eaves,next.geo.eaves))out.push('Telhado redesenhado');
  if(!same(prev.geo.pillars,next.geo.pillars))out.push('Colunas mudaram');
  if(!same(prev.geo.decks,next.geo.decks))out.push('Plataformas mudaram');
  if(!same(prev.geo.stairs,next.geo.stairs))out.push('Escadas mudaram');
  if(!same(prev.geo.props,next.geo.props))out.push('Objetos da planta mudaram');
  if(!same(prev.geo.pools,next.geo.pools))out.push('Piscina mudou');
  Object.entries({wallMat:'Material da parede',roofMat:'Material do telhado',fenceMat:'Material da cerca'}).forEach(([k,n])=>{if(a[k]!==b[k])out.push(n+' mudou')});
  const ground=x=>[x.geo.ground.areas,x.geo.ground.fences,x.geo.ground.trees,x.geo.ground.lowwalls.map(l=>[l.y,l.segments,l.h])];
  if(!same(ground(prev),ground(next)))out.push('Área externa mudou');
  if(!same(prev.roomsOwn,next.roomsOwn))out.push('Móveis mudaram');
  return out;
}
