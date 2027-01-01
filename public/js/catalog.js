/* ===================== CATÁLOGO =====================
   Fonte única de blocos, itens, receitas e cores. Uma construção só aponta
   para os ids daqui: receita nunca vem dos dados da construção.
   ==================================================== */
/* materiais de base: nome, ícone e como conseguir */
const RAW={
  shell:['Seashell','shell','Procure nas praias.'],
  clay:['Squishy clay','clay','Use Rock Smash nos blocos de argila: na caverna ao norte de Withered Wasteland (onde está o Onix) e em Bleak Beach.'],
  stone:['Stone','stone','Pegue do chão ou use Rock Smash em blocos de pedra natural.'],
  lumber:['Lumber','lumber','Use Cut em árvores para ter Small logs e entregue a um Pokémon com Chop (ex.: Scyther ou Pinsir). Cada tora rende 5.'],
  glass:['Glass','glass','Na fornalha (Smelting Furnace) com um Pokémon Burn (ex.: Charmander). 1 areia (Sand), Volcanic ash ou Sandstone vira 1 Glass. Areia: Rock Smash no chão de praias como Bleak Beach.'],
  ingot:['Iron ingot','ingot','Funda Iron ore na fornalha.'],
  twine:['Twine','twine','Destrua lixo de tecido; Pokémon do tipo Bug também produzem.'],
  paper:['Paper','paper','Um Pokémon com Recycle transforma Wastepaper em Paper.'],
  waste:['Wastepaper','waste','Encontrado em áreas como Sparkling Skylands e Palette Town.'],
  pm:['Pokémetal','pm','Funda Pokémetal fragments na fornalha (há também na loja).'],
  fluff:['Fluff','fluff','Na loja; Pokémon com Litter também deixam cair.'],
  bsand:['Beach sand','sand','Areia fina das praias.'],
  copper:['Copper ingot','ingot','Funda Copper ore na fornalha.'],
  gold:['Gold ingot','ingot','Funda Gold ore na fornalha.'],
  stick:['Sturdy stick','log','Como conseguir: a conferir no jogo.'],
  leaf:['Leaf','plant','Como conseguir: a conferir no jogo.'],
  vine:['Vine rope','twine','Como conseguir: a conferir no jogo.'],
  brick:['Brick','clay','Como conseguir: a conferir no jogo.'],
  ash:['Volcanic ash','sand','Como conseguir: a conferir no jogo.'],
  concrete:['Concrete','stone','Como conseguir: a conferir no jogo.']
};
/* título e detalhe da etapa de juntar material */
const GET={
  shell:[n=>`Coletar ${n} Seashells`,()=>'Nas praias'],
  clay:[n=>`Coletar ${n} Squishy clay`,()=>'Rock Smash em blocos de argila'],
  stone:[n=>`Coletar ${n} Stone`,()=>'Do chão ou com Rock Smash'],
  lumber:[n=>`Preparar ${n} Lumber`,n=>`${Math.ceil(n/5)} Small logs num Pokémon com Chop`],
  glass:[n=>`Fundir ${n} Glass`,n=>`${n} areia (Sand) na fornalha`],
  ingot:[n=>`Fundir ${n} Iron ingot`,n=>`${n} Iron ore na fornalha`],
  twine:[n=>`Juntar ${n} Twine`,()=>'Do lixo de tecido ou com Pokémon do tipo Bug'],
  paper:[n=>`Preparar ${n} Paper`,()=>'Wastepaper num Pokémon com Recycle'],
  waste:[n=>`Juntar ${n} Wastepaper`,()=>'Em Sparkling Skylands e Palette Town'],
  pm:[n=>`Fundir ${n} Pokémetal`,()=>'Pokémetal fragments na fornalha'],
  fluff:[n=>`Juntar ${n} Fluff`,()=>'Na loja ou com Pokémon com Litter'],
  bsand:[n=>`Coletar ${n} Beach sand`,()=>'Nas praias'],
  copper:[n=>`Fundir ${n} Copper ingot`,()=>'Copper ore na fornalha'],
  gold:[n=>`Fundir ${n} Gold ingot`,()=>'Gold ore na fornalha'],
  ...Object.fromEntries(['stick','leaf','vine','brick','ash','concrete'].map(r=>[r,[n=>`Juntar ${n} ${RAW[r][0]}`,()=>'Como conseguir: a conferir no jogo']]))
};
/* blocos que se fabricam. per: material gasto a cada lote de `yield` unidades */
const PC='Receita na loja do PC em ';
const BLOCKS={
  plaster:{name:'Plaster wall',desc:'Parede de reboco',icon:'plaster',icons:{yellow:'plastery',pink:'plasterp'},out:'plaster',colorName:true,unit:'blocos',yield:10,per:[['shell',1]],craft:'1 Seashell rende 10 blocos'},
  window:{name:'Glass window',desc:'Janela de vidro',icon:'window',unit:'blocos',yield:10,per:[['glass',2],['lumber',2]],craft:'2 Glass + 2 Lumber rendem 10',note:PC+'Sparkling Skylands, nível ambiental 5.'},
  door:{name:'Simple door',desc:'Porta com visor, 1 × 2',icon:'door',unit:'portas',yield:1,per:[['glass',1],['ingot',2]],craft:'1 Glass + 2 Iron ingot fazem 1 porta',note:PC+'Sparkling Skylands, nível ambiental 5.'},
  sloped:{name:'Sloped tiled roof',desc:'Telha inclinada',icon:'sloped',unit:'blocos',yield:10,per:[['clay',2]],craft:'2 Squishy clay rendem 10',note:PC+'Withered Wasteland, nível ambiental 5.'},
  flat:{name:'Flat tiled roof',desc:'Telha plana',icon:'flat',unit:'blocos',yield:10,per:[['clay',2]],craft:'2 Squishy clay rendem 10'},
  hipped:{name:'Tiled hipped roof',desc:'Canto de fora',icon:'hipped',unit:'blocos',yield:10,per:[['clay',2]],craft:'2 Squishy clay rendem 10'},
  valley:{name:'Tiled roof valley',desc:'Canto de dentro',icon:'valley',unit:'blocos',yield:10,per:[['clay',2]],craft:'2 Squishy clay rendem 10'},
  pillar:{name:'Wooden pillar',desc:'Base, meio e topo',icon:'pillar',unit:'peças (10 de cada)',yield:30,per:[['lumber',6]],craft:'2 Lumber rendem 10 de cada parte'},
  stonef:{name:'Stone flooring',desc:'Piso de pedra',icon:'floor',unit:'blocos',yield:10,per:[['stone',2]],craft:'2 Stone rendem 10'},
  tile:{name:'Square tiling',desc:'Azulejo',icon:'floor',unit:'blocos',yield:10,per:[['stone',2]],craft:'2 Stone rendem 10',note:'Rendimento de 10 por lote: a conferir.'},
  woodf:{name:'Wooden flooring',desc:'Piso de madeira',icon:'floorw',unit:'blocos',yield:10,per:[['lumber',2]],craft:'2 Lumber rendem 10'},
  fence:{name:'Metal fencing',desc:'Cerca de metal',icon:'fence',unit:'blocos',yield:10,per:[['ingot',2]],craft:'2 Iron ingot rendem 10',note:PC+'Sparkling Skylands, nível ambiental 2.'},
  ladder:{name:'Wooden ladder',desc:'Escada de mão',icon:'ladder',unit:'peças',yield:5,per:[['lumber',2]],craft:'2 Lumber rendem 5',note:PC+'Withered Wasteland, nível ambiental 4.'},
  steps:{name:'Wooden steps',desc:'Degraus',icon:'ladder',unit:'peças',yield:5,per:[['lumber',2]],craft:'2 Lumber rendem 5',note:'A receita vem de um pedido do Slowpoke, em Withered Wasteland.'}
};
/* tintas com forma de obter conferida */
const PAINT={
  yellow:['Amarelo','yellow','Aspear Berry (fruta amarela)'],
  blue:['Azul','blue','Chesto Berry (fruta azul)'],
  pink:['Rosa','pink','Pecha Berry (fruta rosa)'],
  white:['Branco','white','Bônus raro de Leppa, Chesto ou Lum, ou compre em Palette Town nível 5']
};
/* cores que o desenho sabe usar (nem todas têm tinta conferida) */
const color=(m,f,fill,alt,line,solid,dark)=>({m,f,fill,alt,line,solid,dark});
const PALETTE={
  yellow:color('amarelo','amarela','#f6dc80','#f9e8a8','#b8901c','#e8c24a','#8a6c10'),
  blue:color('azul','azul','#4f8fc4','#86b9df','#2f6f9f','#4f8fc4','#24557a'),
  pink:color('rosa','rosa','#ea9ac4','#f2bcd8','#c8336d','#d9607c','#8f2f48'),
  white:color('branco','branca','#eeeeee','#ffffff','#8d8577','#d8d8d8','#77716a'),
  red:color('vermelho','vermelha','#d9685c','#e79a90','#a63a30','#c65145','#7e2a22'),
  green:color('verde','verde','#8cc26a','#b3da99','#4f8a32','#6fa84e','#3a6624'),
  brown:color('marrom','marrom','#b08060','#c9a389','#7a5033','#966a4c','#573822'),
  orange:color('laranja','laranja','#f0a457','#f6c48f','#bb6d1d','#dd8a36','#8a4e10'),
  purple:color('roxo','roxa','#a98bc9','#c6b0dd','#74539b','#8e6db4','#523a70'),
  gray:color('cinza','cinza','#b9b9bd','#d5d5d8','#77777d','#9d9da3','#55555b'),
  black:color('preto','preta','#575259','#7b757d','#2b272e','#45404a','#1c191e')
};
/* casinhas prontas (kits da loja do PC): [nome, receita, largura, profundidade, altura, formato, cor no desenho] */
const KITS={
  leafden:['Leaf den (toca de folhas)',{stick:3,leaf:3},2,2,2,'cupula','green'],
  leafhut:['Leaf hut (cabana de folhas)',{lumber:15,leaf:15},3,3,2,'cupula','green'],
  leafhouse:['Leaf house (casa de folhas)',{lumber:25,leaf:25,stone:25,vine:25},8,6,6,'caixa','green'],
  sandden:['Sand den (toca de areia redonda)',{shell:5,stone:5,bsand:5},2,2,2,'cupula','yellow'],
  sandhut:['Sand hut (cabana de areia redonda)',{shell:10,stone:10,bsand:10},3,3,2,'cupula','yellow'],
  sandcottage:['Sand cottage (chalé de areia)',{stone:20,brick:20,bsand:20,shell:20},5,4,2,'caixa','yellow'],
  sandhouse:['Sand house (casa de areia)',{stone:25,brick:25,shell:25,bsand:25},8,6,6,'caixa','yellow'],
  stoneden:['Stone den (toca de pedra)',{stone:5,ash:10},2,2,2,'cupula','gray'],
  stonecottage:['Stone cottage (chalé de pedra)',{stone:25,brick:25,ingot:25},5,4,2,'caixa','gray'],
  stonehouse:['Stone house (casa de pedra)',{stone:25,brick:25,ingot:25,concrete:25},8,6,6,'caixa','gray'],
  cityden:['City den (toca da cidade)',{pm:5,lumber:5,stone:5},2,2,2,'caixa','white']
};
/* móveis e decoração: [nome, ícone, receita]. receita null = sem receita conferida;
   'exp' = exige o Expansion Pass, receita não conferida */
const ITEMS={
  table:['Wooden table (mesa)','table',{lumber:1}],
  chair:['Plain chair (cadeira)','chair',{lumber:1,twine:1}],
  minibookcase:['Mini bookcase (estante baixa)','shelf',{lumber:1,paper:1}],
  bookcase:['Bookcase (estante)','shelf',{lumber:2,paper:2}],
  pencilholder:['Pencil holder (porta-lápis)','pencil',{clay:1,lumber:1}],
  cutedresser:['Cute dresser (gaveteiro)','dresser',{pm:2,lumber:1,glass:1}],
  cdplayer:['CD player (som)','cd',{pm:1,glass:1,ingot:1}],
  metronome:['Metronome (metrônomo)','metronome','exp'],
  clothingrack:['Clothing rack (arara de roupas)','rack','exp'],
  darkpiano:['Móvel escuro parecido com um piano','piano',null],
  calendar:['Wall calendar (calendário)','calendar',{paper:1,lumber:1}],
  poster:['Pôsteres (qualquer modelo)','poster',{paper:1}],
  greenboard:['Mural verde (parede pintada)','cork',null],
  plantpot:['Planta em vaso','plant',null],
  tallplant:['Planta alta em vaso','plant',null],
  trainset:['Toy train set (trenzinho)','train','exp'],
  balloons:['Balloons (balões)','balloon',{pm:2}],
  sink:['Sink (pia)','sink',{pm:1,clay:1}],
  toilet:['Toilet (vaso)','toilet',{pm:1,clay:1}],
  grandpiano:['Grand piano (piano de cauda)','grand','exp'],
  curtain:['Simple curtain (cortina)','curtain',{twine:1}],
  counter:['Counter (balcão)','counter',{lumber:1}],
  stageladder:['Escada do palco','ladder',null],
  hanginglamp:['Luminárias penduradas','lamp',null],
  officedesk:['Office desk (mesa)','desk',{pm:2}],
  officechair:['Office chair (cadeira)','ochair',{pm:1,fluff:1}],
  tv:['Television (TV)','tv',{pm:2,glass:2}],
  book:['Open book / Book (livros)','book',{paper:1}],
  corkboard:['Corkboard (quadro de avisos)','cork',null],
  boxes:['Cardboard boxes (caixas)','box',{waste:1}],
  slide:['Slide (escorregador)','slide',{pm:5}],
  sandbox:['Sandbox (caixa de areia)','sandbox',{bsand:1,lumber:1}],
  seesaw:['Log seesaw (gangorra)','seesaw','exp'],
  bell:['Bell (sino)','bell',{copper:1,gold:1}],
  bench:['Bancos baixos','bench',null],
  coop:['Galinheiro','coop',null]
};
