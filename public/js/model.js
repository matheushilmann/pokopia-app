/* ===================== MODELO =====================
   Toda construção passa por aqui antes de ser desenhada. Trate os dados como
   não confiáveis (podem vir de uma IA ou de um banco): textos são escapados,
   números têm limite, ids e cores só valem se existirem no catálogo.
   ================================================== */
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const own=(o,k)=>typeof k==='string'&&Object.prototype.hasOwnProperty.call(o,k);
const txt=(v,max=300)=>typeof v==='string'?esc(v.slice(0,max)):'';
const int=(v,a,b,d=null)=>Number.isInteger(v)&&v>=a&&v<=b?v:d;
const list=(v,max)=>Array.isArray(v)?v.slice(0,max):[];
const span=(v,max)=>Array.isArray(v)&&int(v[0],0,max)!==null&&int(v[1],v[0],max)!==null?[v[0],v[1]]:null;
const colorId=(c,d=null)=>own(PALETTE,c)?c:d;
const slug=(v,dash)=>String(v??'').toLowerCase().replace(dash?/[^a-z0-9-]/g:/[^a-z0-9]/g,'').slice(0,40);

function rect(o,w,d){const x=span([o.x0,o.x1],w-1),y=span([o.y0,o.y1],d-1);return x&&y?{x0:x[0],x1:x[1],y0:y[0],y1:y[1]}:null}

const MAXZ=24, SHAPES=['cupula','caixa','arvore','objeto'], PROPS_ROOM='Objetos marcados na planta', SIDES=['direita','esquerda','fundos','frente'];
function cleanGeo(g){
  const w=int(g.w,4,64,30), d=int(g.d,4,64,30), gr=g.ground||{};
  const box=o=>{const r=rect(o||{},w,d);return r};
  return {w,d,
    walls:list(g.walls,40).map(o=>{const r=box(o),h=int(o&&o.h,1,MAXZ);return r&&h?{...r,z:int(o.z,0,MAXZ,0),h,color:colorId(o.color)}:null}).filter(Boolean),
    /* paredes internas (divisórias): sempre uma linha reta */
    inner:list(g.inner,40).map(o=>{const r=box(o),h=int(o&&o.h,1,MAXZ);return r&&h&&(r.x0===r.x1||r.y0===r.y1)?{...r,z:int(o.z,0,MAXZ,0),h,color:colorId(o.color)}:null}).filter(Boolean),
    skip:list(g.skip,40).map(s=>{const x=span(s&&s.x,63),y=span(s&&s.y,63),z=span(s&&s.z,MAXZ);return x&&y&&z?{x,y,z}:null}).filter(Boolean),
    roofs:list(g.roofs,40).map(o=>{const r=box(o),z=int(o&&o.z,0,MAXZ);return r&&z!==null?{...r,z}:null}).filter(Boolean),
    /* plataformas: um piso de 1 bloco em qualquer camada */
    decks:list(g.decks,40).map(o=>{const r=box(o),z=int(o&&o.z,0,MAXZ);return r&&z!==null?{...r,z}:null}).filter(Boolean),
    eaves:list(g.eaves,40).map(e=>{const x=span(e&&e.x,w-1),y=span(e&&e.y,d-1),z=int(e&&e.z,0,MAXZ);return x&&y&&z!==null?{x,y,z}:null}).filter(Boolean),
    pillars:list(g.pillars,80).filter(p=>Array.isArray(p)&&int(p[0],0,w-1)!==null&&int(p[1],0,d-1)!==null).map(p=>[p[0],p[1],int(p[2],0,MAXZ,0),int(p[3],1,MAXZ,int(g.pillarH,1,16,3))]),
    pillarH:int(g.pillarH,1,16,3),
    open:list(g.open,500).map(o=>{if(!Array.isArray(o)||(o[0]!=='w'&&o[0]!=='d'))return null;const x=span(o[1],w-1),y=span(o[2],d-1),z=span(o[3],MAXZ);return x&&y&&z?[o[0],x,y,z]:null}).filter(Boolean),
    /* escadas: 'mao' sobe reta; 'degraus' avança um bloco a cada subida, para o lado "dir" */
    stairs:list(g.stairs,30).map(o=>{const r=box(o),z=span([o&&o.z0,o&&o.z1],MAXZ);return r&&z?{...r,z0:z[0],z1:z[1],kind:o.kind==='degraus'?'degraus':'mao',dir:SIDES.includes(o.dir)?o.dir:'fundos'}:null}).filter(Boolean),
    /* piscinas: água cavada no chão, com fundo e laterais de azulejo */
    pools:list(g.pools,10).map(o=>{const r=box(o);return r?{...r,depth:int(o.depth,1,8,2)}:null}).filter(Boolean),
    /* objetos com lugar na planta: casinhas de kit, árvores no alto, boias, guarda-sóis… */
    props:list(g.props,80).map(o=>{const r=box(o),h=int(o&&o.h,1,MAXZ);if(!r||!h)return null;
      const kit=own(KITS,o.item)?KITS[o.item]:null, ref=kit?null:findItem(o.item,o.name);
      return {...r,z:int(o.z,0,MAXZ,0),h,item:slug(o.item)||'objeto',kit:kit?o.item:null,ref,name:kit?kit[0]:ref?ITEMS[ref][0]:txt(o.name,60)||'Objeto pronto',
        shape:SHAPES.includes(o.shape)?o.shape:kit?kit[5]:ref?'objeto':'caixa',color:colorId(o.color,kit?kit[6]:o.shape==='arvore'?'green':'white')}}).filter(Boolean),
    ground:{
      areas:list(gr.areas,80).map(a=>{if(!Array.isArray(a)||!['sand','stone','floor','water','tile'].includes(a[0]))return null;const x=span([a[1],a[2]],w-1),y=span([a[3],a[4]],d-1);return x&&y?[a[0],...x,...y]:null}).filter(Boolean),
      lowwalls:list(gr.lowwalls,20).map(l=>{const y=int(l&&l.y,0,d-1),s=list(l&&l.segments,20).map(v=>span(v,w-1)).filter(Boolean);return y!==null&&s.length?{y,segments:s,h:int(l.h,1,4,1),color:colorId(l.color,'white')}:null}).filter(Boolean),
      fences:list(gr.fences,20).map(l=>{const y=int(l&&l.y,0,d-1),s=list(l&&l.segments,20).map(v=>span(v,w-1)).filter(Boolean);return y!==null&&s.length?{y,segments:s}:null}).filter(Boolean),
      trees:list(gr.trees,100).map(t=>{if(!Array.isArray(t))return null;const x=span([t[0],t[1]],w-1),y=span([t[2],t[3]],d-1);return x&&y?[...x,...y]:null}).filter(Boolean)
    }
  };
}

/* ---------- modelo em blocos ---------- */
const cache=new WeakMap();
function world(b){
  if(cache.has(b))return cache.get(b);
  const g=b.geo, v=new Map(), tint=new Map(), prop=new Map(), K=(x,y,z)=>x+','+y+','+z;
  const set=(x,y,z,t,c)=>{const k=K(x,y,z);v.set(k,t);c?tint.set(k,c):tint.delete(k)};
  const skipped=(x,y,z)=>g.skip.some(s=>x>=s.x[0]&&x<=s.x[1]&&y>=s.y[0]&&y<=s.y[1]&&z>=s.z[0]&&z<=s.z[1]);
  g.walls.forEach(w=>{for(let x=w.x0;x<=w.x1;x++)for(let y=w.y0;y<=w.y1;y++)
    if(x===w.x0||x===w.x1||y===w.y0||y===w.y1)for(let z=w.z;z<w.z+w.h;z++)if(!skipped(x,y,z))set(x,y,z,'wall',w.color||b.look.wall)});
  g.inner.forEach(w=>{for(let x=w.x0;x<=w.x1;x++)for(let y=w.y0;y<=w.y1;y++)for(let z=w.z;z<w.z+w.h;z++)
    if(!v.has(K(x,y,z)))set(x,y,z,'inner',w.color||b.look.inner)});
  g.roofs.forEach(r=>[0,1].forEach(k=>{for(let x=r.x0+k;x<=r.x1-k;x++)for(let y=r.y0+k;y<=r.y1-k;y++)set(x,y,r.z+k,'roof')}));
  g.eaves.forEach(e=>{for(let x=e.x[0];x<=e.x[1];x++)for(let y=e.y[0];y<=e.y[1];y++)set(x,y,e.z,'roof')});
  const free=(x,y,z,t,c)=>{if(v.has(K(x,y,z)))return false;set(x,y,z,t,c);return true};
  g.decks.forEach(r=>{for(let x=r.x0;x<=r.x1;x++)for(let y=r.y0;y<=r.y1;y++)free(x,y,r.z,'deck')});
  g.pillars.forEach(([x,y,z0,h])=>{for(let z=z0;z<z0+h;z++)free(x,y,z,'pil')});
  g.stairs.forEach(s=>{
    const alongX=s.dir==='direita'||s.dir==='esquerda', back=s.dir==='esquerda'||s.dir==='fundos';
    const a=alongX?s.x0:s.y0, e=alongX?s.x1:s.y1, n=e-a;
    for(let x=s.x0;x<=s.x1;x++)for(let y=s.y0;y<=s.y1;y++){
      if(s.kind==='mao'){for(let z=s.z0;z<=s.z1;z++)if(v.get(K(x,y,z))!=='wall')set(x,y,z,'ladder');continue}
      const i=back?e-(alongX?x:y):(alongX?x:y)-a, z=n?s.z0+Math.round(i*(s.z1-s.z0)/n):s.z0;
      if(v.get(K(x,y,z))!=='wall')set(x,y,z,'stair');
    }
  });
  g.props.forEach((p,i)=>{
    const cx=(p.x0+p.x1)/2, cy=(p.y0+p.y1)/2, rx=(p.x1-p.x0+1)/2, ry=(p.y1-p.y0+1)/2, trunk=p.shape==='arvore'?Math.floor(p.h/3):0;
    for(let k=0;k<p.h;k++){
      const canopy=p.h-trunk, u=p.shape==='arvore'?(k-trunk+.5)/canopy*2-1:k/p.h, r=Math.sqrt(Math.max(0,1-u*u))+.12;
      for(let x=p.x0;x<=p.x1;x++)for(let y=p.y0;y<=p.y1;y++){
        const dx=(x-cx)/rx, dy=(y-cy)/ry, small=rx<=1&&ry<=1;
        const inside=k<trunk?Math.abs(x-cx)<=.5&&Math.abs(y-cy)<=.5:p.shape==='caixa'||p.shape==='objeto'||small||Math.hypot(dx,dy)<=r;
        if(inside&&free(x,y,p.z+k,'prop',k<trunk?'brown':p.color))prop.set(K(x,y,p.z+k),i);
      }
    }
  });
  g.open.forEach(([t,xr,yr,zr])=>{for(let x=xr[0];x<=xr[1];x++)for(let y=yr[0];y<=yr[1];y++)for(let z=zr[0];z<=zr[1];z++)set(x,y,z,t==='w'?'win':'door')});
  const gr=g.ground, ground=new Map();
  gr.areas.forEach(([t,a,c,d,e])=>{for(let x=a;x<=c;x++)for(let y=d;y<=e;y++)ground.set(x+','+y,t)});
  g.pools.forEach(p=>{for(let x=p.x0;x<=p.x1;x++)for(let y=p.y0;y<=p.y1;y++)ground.set(x+','+y,'pool')});
  const out=new Map();
  gr.lowwalls.forEach(l=>l.segments.forEach(([a,c])=>{for(let x=a;x<=c;x++)for(let z=0;z<l.h;z++){out.set(K(x,l.y,z),'low');tint.set(K(x,l.y,z),l.color)}}));
  gr.fences.forEach(l=>l.segments.forEach(([a,c])=>{for(let x=a;x<=c;x++)out.set(K(x,l.y,0),'fence')}));
  gr.trees.forEach(([a,c,d,e])=>{for(let x=a;x<=c;x++)for(let y=d;y<=e;y++)for(let z=0;z<2;z++)out.set(K(x,y,z),'tree')});
  const height=m=>{let h=0;m.forEach((_,k)=>{h=Math.max(h,+k.split(',')[2]+1)});return h};
  const floors=Math.max(1,height(v));
  const res={v,tint,prop,ground,out,floors,top:Math.max(floors,height(out)),
    get:(x,y,z)=>v.get(K(x,y,z))||out.get(K(x,y,z))};
  cache.set(b,res); return res;
}
function count(b,t){let n=0;world(b).v.forEach(x=>{if(x===t)n++});return n}
/* quantos blocos de reboco de uma cor vão em paredes, divisórias e muros */
function plasterCounts(b,c){
  const w=world(b), n={wall:0,inner:0,low:0};
  w.v.forEach((t,k)=>{if((t==='wall'||t==='inner')&&(w.tint.get(k)||b.look.wall)===c)n[t]++});
  w.out.forEach((t,k)=>{if(t==='low'&&w.tint.get(k)===c)n.low++});
  return n;
}

/* ---------- materiais ---------- */
const VARIANT_GROUP={plaster:'parede',sloped:'telhado',flat:'telhado',fence:'cerca'}, LOOK_MAT={parede:'wallMat',telhado:'roofMat',cerca:'fenceMat'};
/* paredes que já têm cor própria: não pedem tinta */
const NATURAL=/^(wooden|light-wooden|cobblestone|brick|stone-brick|aged-stone|concrete|iron|gold|crystal)-wall$/;
function variantOf(block,id){
  const g=VARIANT_GROUP[block], all=g&&VARIANTS[g]; if(!all||!own(all,id))return null;
  const v=all[id], code=v[v.length-1], name=g==='telhado'?v[block==='flat'?2:1]:v[0];
  if(v.length<2||id==='plaster-wall'||id==='metal-fencing')return null;
  const per=Object.entries(readRecipe(code));
  return {name,per,natural:g==='parede'&&NATURAL.test(id),craft:per.map(([r,n])=>`${n} ${RAW[r][0]}`).join(' + ')+' por lote de 10',note:'Rendimento de 10 por lote: a conferir.',icons:null,out:null,
    ...(g==='parede'?{desc:'Parede'}:{})};
}
const variantFor=(b,block)=>VARIANT_GROUP[block]?b.look[LOOK_MAT[VARIANT_GROUP[block]]]:null;
function makeMat(m){
  const base=BLOCKS[m.block], v=variantOf(m.block,m.variant), k=v?{...base,...v}:base, paint=v&&v.natural?null:m.paint||null;
  const make=m.make, lots=Math.ceil(make/k.yield);
  return {id:m.id,block:m.block,variant:v?m.variant:null,paint,make,calc:m.calc||null,use:m.use||'',
    name:k.name+(k.colorName&&paint?' '+PALETTE[paint].m:''),
    desc:m.desc||k.desc,icon:(k.icons&&own(k.icons,paint)?k.icons[paint]:k.icon),out:k.out||null,
    unit:make===1&&k.unit==='portas'?'porta':k.unit,craft:k.craft,note:m.note||k.note||'',get:k.per.map(([r,n])=>[r,lots*n])};
}
/* quantos blocos o desenho usa, por bloco e cor */
function usage(b){
  const w=world(b), L=b.look, n={}, add=(k,q=1)=>n[k]=(n[k]||0)+q;
  w.v.forEach((t,key)=>{
    const [x,y,z]=key.split(',').map(Number), isRoof=(i,j)=>w.v.get(i+','+j+','+z)==='roof';
    if(t==='wall'||t==='inner')add('plaster:'+(w.tint.get(key)||L.wall));
    else if(t==='win')add('window:'+L.trim);
    else if(t==='door')add('door:'+L.trim,.5);
    else if(t==='deck')add('woodf:');
    else if(t==='ladder')add('ladder:');
    else if(t==='stair')add('steps:');
    else if(t==='pil')add('pillar:'+L.pillar);
    else if(t==='roof')add((isRoof(x-1,y)&&isRoof(x+1,y)&&isRoof(x,y-1)&&isRoof(x,y+1)?'flat:':'sloped:')+L.roof);
  });
  w.out.forEach((t,key)=>{if(t==='low')add('plaster:'+w.tint.get(key));else if(t==='fence')add('fence:')});
  /* piscina: azulejo no fundo e nas laterais */
  b.geo.pools.forEach(p=>{const pw=p.x1-p.x0+1,pd=p.y1-p.y0+1;add('tile:',pw*pd+2*(pw+pd)*p.depth)});
  w.ground.forEach(t=>{if(t==='stone')add('stonef:');else if(t==='tile')add('tile:');else if(t==='floor')add('woodf:')});
  return n;
}
const withSlack=(q,block)=>Math.ceil((block==='door'?q:q*1.05)/BLOCKS[block].yield)*BLOCKS[block].yield;
const plasterUse=(b,c)=>{const n=plasterCounts(b,c);return [n.wall&&'Paredes',n.inner&&'divisórias',n.low&&'muro'].filter(Boolean).join(', ')};
/* sem lista pronta, as quantidades saem do próprio desenho (com 5% de folga) */
function deriveMats(b){
  const USE={window:'Janelas',door:'Portas',pillar:'Colunas',flat:'Topo dos telhados',sloped:'Bordas do telhado',fence:'Cercas',stonef:'Calçada',tile:b.geo.pools.length?'Fundo e laterais da piscina e piso de azulejo':'Piso de azulejo',woodf:b.geo.decks.length?'Plataformas e piso de dentro':'Piso de dentro',ladder:'Escadas de mão',steps:'Escadas de degraus'};
  return Object.entries(usage(b)).map(([key,q])=>{
    const [block,paint]=key.split(':'), k=BLOCKS[block];
    return makeMat({id:paint&&k.colorName?block+'-'+paint:block,block,variant:variantFor(b,block),paint:paint||null,make:withSlack(q,block),
      use:block==='plaster'?plasterUse(b,paint):USE[block],calc:block==='plaster'?'wall':block==='window'?'win':null});
  });
}
/* lista feita à mão + desenho novo: a cor troca; a quantidade só muda onde o desenho mudou */
function nextMats(oldMats,prev,next){
  const before=usage(prev), after=usage(next), L=next.look, out=[];
  const paintOf=m=>['sloped','flat','hipped','valley'].includes(m.block)?L.roof:m.block==='window'||m.block==='door'?L.trim:m.block==='pillar'?L.pillar:m.paint;
  Object.keys(after).filter(k=>k.startsWith('plaster:')).forEach(key=>{
    const c=key.split(':')[1], olds=oldMats.filter(m=>m.block==='plaster'&&m.paint===c), same=before[key]===after[key]&&olds.length;
    if(same)out.push(...olds);
    else out.push({id:olds[0]?olds[0].id:'plaster-'+c,block:'plaster',variant:L.wallMat,paint:c,make:withSlack(after[key],'plaster'),use:plasterUse(next,c),calc:'wall'});
  });
  oldMats.filter(m=>m.block!=='plaster').forEach(m=>{
    const paint=paintOf(m), was=before[m.block+':'+(m.paint||'')]||0, is=after[m.block+':'+(paint||'')]||0;
    out.push({...m,paint,make:is>was&&is>m.make?withSlack(is,m.block):m.make});
  });
  /* bloco que não existia na lista e passou a ser usado */
  Object.keys(after).forEach(key=>{
    const [block,paint]=key.split(':');
    if(block!=='plaster'&&!before[key]&&!oldMats.some(m=>m.block===block))out.push({id:block,block,variant:variantFor(next,block),paint:paint||null,make:withSlack(after[key],block),use:'Parte nova da construção'});
  });
  return out;
}
function autoFacades(g){
  return g.walls.flatMap((w,i)=>[
    ['f','frente','x',w.y1,w.x0,w.x1],['t','fundos','x',w.y0,w.x0,w.x1],
    ['e','lado esquerdo','y',w.x0,w.y0,w.y1],['d','lado direito','y',w.x1,w.y0,w.y1]
  ].map(([s,n,axis,at,from,to])=>({id:'v'+i+s,name:g.walls.length>1?`Volume ${i+1} · ${n}`:n[0].toUpperCase()+n.slice(1),axis,at,from,to,h:w.z+w.h,minz:w.z,photo:0})));
}
function autoSteps(b){
  const g=b.geo, f=world(b).floors, s=[
    ['Preparar','Libere as receitas, junte os materiais, fabrique e pinte os blocos.',null],
    ['Limpar o terreno',`Limpe e nivele ${g.w} × ${g.d} blocos.`,null],
    ['Marcar o contorno','Desenhe as paredes no chão pela camada 1, deixando os vãos de portas e janelas.','1'],
    ['Subir as paredes','Uma camada de cada vez, conferindo nas plantas.',f>1?'2':'1']];
  if(g.decks.length||g.stairs.length)s.push(['Plataformas e escadas','Levante as colunas, faça o piso de cada plataforma e só depois encaixe as escadas. Confira a camada de cada uma nas plantas.',String(Math.min(f,(g.decks[0]?g.decks[0].z:0)+1))]);
  if(g.roofs.length)s.push(['Telhados','Bordas inclinadas e topo com telha plana. Ajuste os cantos no jogo.','t']);
  s.push(['Janelas e portas','Confira cada parede em Fachadas.','f'],['Área externa','Piso, muros, cercas e árvores.','g']);
  if(g.pools.length)s.splice(2,0,['Cavar a piscina',`Marque o retângulo na planta do chão, cave ${g.pools.map(p=>p.depth).join(' e ')} de profundidade, forre o fundo e as laterais com azulejo e encha de água.`,'g']);
  if(g.props.length)s.push(['Objetos da planta','Coloque cada peça onde o número dela aparece na planta. As casinhas prontas são kits da loja do PC.','d']);
  if(b.roomsOwn.length)s.push(['Parte de dentro','Coloque os móveis de cada cômodo pela lista.','d']);
  return s;
}

/* ---------- validação ---------- */
function photoUrl(p){
  if(own(ASSETS.photos,p))return ASSETS.photos[p];
  return typeof p==='string'&&/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+\/=]+$/.test(p)?p:null;
}
function normalize(r){
  const id=slug(r&&r.id);
  if(!id||id==='home'||id==='nova'||!r.geo)return null;
  const geo=cleanGeo(r.geo);
  if(!['walls','roofs','decks','props','pools'].some(k=>geo[k].length))return null;
  const L=r.look||{}, src=r.source;
  const b={id,geo,name:txt(r.name,80)||'Construção sem nome',
    size:txt(r.size,60)||`Terreno ${geo.w}×${geo.d}`,roomsLabel:txt(r.roomsLabel,40),
    photos:list(r.photos,8).map(photoUrl).filter(Boolean),
    source:src&&typeof src.url==='string'&&/^https:\/\/[^\s"'<>\\]+$/.test(src.url)?{url:src.url,label:txt(src.label,60)||'origem'}:null,
    look:{wall:colorId(L.wall,'white'),inner:colorId(L.inner,colorId(L.wall,'white')),roof:colorId(L.roof,'blue'),trim:colorId(L.trim,'white'),pillar:colorId(L.pillar,'white'),
      ...Object.fromEntries(Object.entries(LOOK_MAT).map(([g,k])=>[k,own(VARIANTS[g],L[k])?L[k]:null]))},
    tip:txt(r.tip,500),roomsNote:txt(r.roomsNote,120),
    disclaimer:txt(r.disclaimer,300)||'Medidas e quantidades são estimativas feitas pelas imagens.'};
  /* a marca de cada móvel usa cômodo + item + quantidade: se um ajuste muda a
     quantidade, o móvel volta a ficar pendente; se o ajuste é desfeito, a marca volta */
  const seen={}, itemKey=(room,item,q)=>{const k=`${id}_in_${slug(room).slice(0,16)}-${slug(item).slice(0,16)}-${q}`;seen[k]=(seen[k]||0)+1;return seen[k]>1?`${k}-${seen[k]}`:k};
  b.rooms=list(r.rooms,20).map(room=>Array.isArray(room)?[txt(room[0],80),list(room[1],60).map(e=>{
    if(!Array.isArray(e))return null;
    const [item,q,label]=e, qty=int(q,1,999,1), key=itemKey(room[0],item,qty);
    const ref=findItem(item,label);
    if(ref){const [name,icon,recipe,site,flag]=ITEMS[ref];return [icon,own(ITEMS,item)&&txt(label,80)||name,qty,recipe,key,false,site,flag]}
    return ['unknown',txt(label,80)||txt(item,80)||'Item sem nome',qty,'unknown',key];
  }).filter(Boolean)]:null).filter(Boolean);
  b.roomsOwn=b.rooms;
  if(geo.props.length){
    const all=new Map();
    geo.props.forEach(p=>{const k=p.kit||p.ref||p.item+p.name;all.set(k,{p,q:(all.get(k)||{q:0}).q+1})});
    b.rooms=[...b.rooms,[PROPS_ROOM,[...all.values()].map(({p,q})=>{
      const it=p.ref?ITEMS[p.ref]:null;
      return [it?it[1]:p.kit?'coop':p.shape==='arvore'?'plant':'unknown',p.name,q,it?it[2]:p.kit?KITS[p.kit][1]:p.shape==='arvore'?null:'unknown',itemKey('prontos',p.item,q),!!p.kit,it&&it[3],it&&it[4]];
    })]];
  }
  b.roomsLabel=b.roomsLabel||`${b.roomsOwn.length} ${b.roomsOwn.length===1?'cômodo':'cômodos'}`;
  const ids=new Set();
  const mats=list(r.mats,60).map(m=>{
    const mid=slug(m&&m.id,true), make=int(m&&m.make,1,99999);
    if(!mid||ids.has(mid)||!own(BLOCKS,m.block)||!make)return null;
    ids.add(mid);
    return makeMat({id:mid,block:m.block,variant:m.variant,paint:colorId(m.paint),make,use:txt(m.use,120),desc:txt(m.desc,120),note:txt(m.note,200),
      calc:m.calc==='wall'||m.calc==='win'?m.calc:null});
  }).filter(Boolean);
  b.mats=mats.length?mats:deriveMats(b);
  const facades=list(r.facades,30).map((f,i)=>{
    if(!f||(f.axis!=='x'&&f.axis!=='y'))return null;
    const across=f.axis==='x'?geo.d:geo.w, along=f.axis==='x'?geo.w:geo.d;
    const at=int(f.at,0,across-1), s=span([f.from,f.to],along-1), h=int(f.h,1,MAXZ*2);
    return at!==null&&s&&h?{id:slug(f.id)||'f'+i,name:txt(f.name,90)||'Fachada '+(i+1),axis:f.axis,at,from:s[0],to:s[1],h,minz:int(f.minz,0,h-1,0),photo:int(f.photo,0,7,0)}:null;
  }).filter(Boolean);
  b.facades=facades.length?facades:autoFacades(geo);
  const steps=list(r.steps,30).map(s=>Array.isArray(s)&&txt(s[0])?[txt(s[0],90),txt(s[1],400),typeof s[2]==='string'&&/^(g|t|f|d|[1-9]|[1-4]\d)$/.test(s[2])?s[2]:null]:null).filter(Boolean);
  b.steps=steps.length?steps:autoSteps(b);
  return b;
}
/* uma construção com defeito não derruba as outras */
function loadBuilds(data){
  const all=[];
  (Array.isArray(data)?data:[]).forEach(r=>{try{const b=normalize(r);if(b&&!all.some(x=>x.id===b.id))all.push(b)}catch(e){console.warn('construção ignorada',e)}});
  return all;
}
