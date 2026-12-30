/* ===================== CONSTRUÇÕES =====================
   Só dados. O desenho é feito pelo app e as receitas vêm do catálogo.
   Coordenadas: x esquerda→direita, y fundos→rua, z camada (0 = térreo).
   open: 'w' = janela, 'd' = porta (1 de largura x 2 de altura).
   ========================================================= */
const TWEET='https://x.com/kjmchn_/status/2135335724455190773';

const FUTABA={
  id:'futaba', name:'Escola Futaba', size:'Terreno 30×30', roomsLabel:'5 cômodos', photos:['futaba'],
  source:{url:TWEET,label:'@kjmchn_'},
  look:{wall:'yellow',roof:'blue',trim:'pink',pillar:'white'},
  tip:'Nas fotos do tweet, o bloco C parece avançar um pouco para dentro do pátio. A planta o deixa alinhado com o B; se quiser mais fiel, puxe a parede da janela grande para a frente.',
  disclaimer:'Medidas e quantidades são estimativas feitas pelas imagens. Fundos, lado direito e a posição das divisórias não aparecem nelas.',
  roomsNote:'Quantidades estimadas pelas fotos e pelo vídeo',
  geo:{
    w:30, d:30,
    walls:[{x0:0,x1:19,y0:0,y1:6,h:5},{x0:20,x1:27,y0:0,y1:13,h:6},{x0:20,x1:29,y0:14,y1:21,h:3}],
    // divisórias dentro de A (posição estimada: não aparece nas imagens)
    inner:[{x0:10,x1:10,y0:1,y1:5,h:3},{x0:14,x1:14,y0:1,y1:5,h:3}],
    // paredes repetidas onde dois volumes se encostam
    skip:[{x:[19,19],y:[1,5],z:[0,4]},{x:[21,27],y:[14,14],z:[0,2]}],
    roofs:[{x0:0,x1:19,y0:0,y1:6,z:5},{x0:20,x1:27,y0:0,y1:13,z:6},{x0:20,x1:29,y0:14,y1:21,z:3}],
    eaves:[{x:[0,19],y:[7,8],z:3},{x:[18,19],y:[9,13],z:3}],
    pillars:[[0,8],[9,8],[18,8],[18,13],[19,13]], pillarH:3,
    // w = janela (Glass window), d = porta (Simple door, 1 de largura x 2 de altura)
    open:[
      ['w',[3,4],[6,6],[0,1]],
      ['w',[6,6],[6,6],[0,1]],['d',[7,7],[6,6],[0,1]],['w',[8,8],[6,6],[0,1]],
      ['w',[11,13],[6,6],[0,1]],
      ['w',[15,15],[6,6],[0,1]],['d',[16,16],[6,6],[0,1]],['w',[17,17],[6,6],[0,1]],
      ['w',[3,4],[6,6],[4,4]],['w',[6,8],[6,6],[4,4]],['w',[11,13],[6,6],[4,4]],['w',[15,17],[6,6],[4,4]],
      ['w',[20,20],[7,9],[1,1]],['d',[20,20],[10,11],[0,1]],['d',[20,20],[12,13],[0,1]],
      ['w',[20,20],[7,9],[4,4]],['w',[20,20],[10,12],[4,4]],
      ['w',[21,26],[13,13],[5,5]],
      ['w',[20,20],[15,19],[0,1]],
      ['w',[21,23],[21,21],[0,1]],['d',[24,25],[21,21],[0,1]],['w',[26,28],[21,21],[0,1]],
      // portas das divisórias
      ['d',[10,10],[3,3],[0,1]],['d',[14,14],[3,3],[0,1]]
    ],
    ground:{
      areas:[['sand',0,19,7,25],['stone',0,29,27,29],['floor',1,19,1,5],['floor',21,26,1,12],['floor',21,28,15,20]],
      lowwalls:[{y:26,segments:[[3,8],[13,16],[19,22],[27,29]],h:2,color:'pink'}],
      fences:[{y:26,segments:[[0,2],[17,18]]}],
      trees:[[0,1,12,12],[0,1,17,17],[0,1,22,22],[18,19,23,24],[21,22,23,24]]
    }
  },
  facades:[
    {id:'a',name:'A · frente (voltada para o pátio)',axis:'x',at:6,from:0,to:19,h:5},
    {id:'bp',name:'B · lado do pátio (fundos → rua)',axis:'y',at:20,from:7,to:13,h:6},
    {id:'bt',name:'B · frente, parte alta (aparece sobre C)',axis:'x',at:13,from:20,to:27,h:6,minz:3},
    {id:'cp',name:'C · lado do pátio (a janela grande)',axis:'y',at:20,from:14,to:21,h:3},
    {id:'cf',name:'C · frente (voltada para a rua)',axis:'x',at:21,from:20,to:29,h:3}
  ],

  /* só o que é próprio desta escola; nome, receita e material gasto vêm do catálogo */
  mats:[
    {id:'wally',block:'plaster',paint:'yellow',make:500,use:'Paredes de A, B, C e divisórias',calc:'wall'},
    {id:'window',block:'window',paint:'pink',make:80,use:'Todas as janelas',calc:'win'},
    {id:'door',block:'door',paint:'pink',make:10,use:'8 portas por fora e 2 nas divisórias'},
    {id:'sloped',block:'sloped',paint:'blue',make:300,use:'Águas do telhado e faixa da varanda'},
    {id:'flat',block:'flat',paint:'blue',make:120,use:'Topo dos telhados'},
    {id:'hipped',block:'hipped',paint:'blue',make:30,use:'Cantos externos'},
    {id:'valley',block:'valley',paint:'blue',make:10,use:'Cantos internos'},
    {id:'wallp',block:'plaster',paint:'pink',make:40,use:'Muro da frente'},
    {id:'pillar',block:'pillar',paint:'white',make:30,use:'5 colunas de 3 blocos'},
    {id:'stonef',block:'stonef',make:90,use:'Calçada 30 × 3'},
    {id:'woodf',block:'woodf',make:210,use:'Salas e ginásio',desc:'Piso escuro de dentro',note:'Pinte num tom escuro, se quiser igual ao vídeo.'},
    {id:'fence',block:'fence',make:10,use:'Vãos do muro'}
  ],

  steps:[
    ['Preparar','Libere as receitas, junte os materiais, fabrique e pinte os blocos.',null],
    ['Limpar o terreno','Limpe e nivele 30 × 30 blocos. Deixe 1 ou 2 de folga em volta.',null],
    ['Marcar o contorno','Desenhe A, B e C no chão pela camada 1, já deixando os vãos de portas e janelas.','1'],
    ['Subir as paredes','Uma camada de cada vez: A vai até a 5, B até a 6, C até a 3. Onde dois volumes se encostam, faça uma parede só.','2'],
    ['Colunas','Monte as 5 colunas (base, meio e topo) na frente de A e de B.','1'],
    ['Faixa da varanda','Na camada 4, coloque 2 fileiras de telha inclinada saindo de A e do lado de B, apoiadas nas colunas.','4'],
    ['Telhados','Comece por C, depois A e por último B. Bordas inclinadas, cantos hipped e valley, suba recuando 1 bloco e feche com telha plana. Alterne dois tons de {roof}.','7'],
    ['Janelas e portas','São 66 blocos de janela e 8 portas por fora. Confira cada parede em Fachadas e pinte de {trim}.','f'],
    ['Divisórias de dentro','Em A, levante 2 paredes de 3 de altura, cada uma com porta, para separar as duas salas e o banheiro.',null],
    ['Área externa','Areia no pátio, muro {low} de 2 de altura, cerca e calçada. Entre C e o muro fica uma faixa de 4 blocos.','g'],
    ['Acabamento','Árvores com frutas vermelhas (2 atrás do muro e 3 à esquerda), trepa-trepa à esquerda, placa no muro e banco no pátio.','g'],
    ['Parte de dentro','Coloque os móveis de cada cômodo pela lista.','d']
  ],

  rooms:[
    ['Sala de aula 1 (bloco A)',[['table',3],['chair',6],['minibookcase',3],['pencilholder',2],['cutedresser',2,'Móvel de gavetas amarelo (ex.: Cute dresser)'],['cdplayer',1],['metronome',1],['clothingrack',1],['darkpiano',1],['calendar',1],['poster',3],['greenboard',1],['plantpot',2]]],
    ['Sala de aula 2 / brinquedos (bloco A)',[['table',2],['chair',4],['trainset',1],['balloons',3],['bookcase',1],['plantpot',1]]],
    ['Banheiro (bloco A)',[['sink',4],['toilet',2,'Toilet (vaso, quantidade estimada)'],['tallplant',2]]],
    ['Ginásio com palco (bloco B)',[['grandpiano',1],['curtain',8,'Simple curtain (cortina vermelha)'],['counter',2,'Counter (púlpito do palco)'],['stageladder',1],['hanginglamp',4]]],
    ['Sala dos professores (bloco C)',[['officedesk',3],['officechair',4,'Office chair (cadeira verde)'],['bookcase',3],['tv',1],['cdplayer',1],['book',4],['corkboard',1],['boxes',1],['tallplant',2]]],
    ['Pátio',[['slide',1],['sandbox',1],['seesaw',1],['bell',1,'Bell (sino na árvore)'],['bench',2,'Bancos baixos amarelos'],['coop',1,'Galinheiro (cerca e telhado verdes)']]]
  ]
};

/* para incluir outra construção, crie o objeto e coloque nesta lista */
const BUILD_DATA=[FUTABA];
