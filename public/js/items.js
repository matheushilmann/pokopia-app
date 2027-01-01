/* ===================== ITENS DO JOGO =====================
   Lista de móveis, objetos e decoração, conferida com pokopiaworld.org.
   Cada linha: nome no jogo | nome em português | receita.
   Receita em siglas (ver MAT_CODE). Sem receita: vem de missão, loja ou relíquia.
   "~" = conteúdo pago Bubbly Basin   "!" = item de evento
   O primeiro campo de cada grupo é o desenho usado na lista.
   ========================================================= */
const MAT_CODE={lu:'lumber',pm:'pm',ir:'ingot',io:'iore',go:'gold',cu:'copper',gl:'glass',tw:'twine',fl:'fluff',pa:'paper',st:'stone',cl:'clay',le:'leaf',vi:'vine',sk:'stick',lg:'slog',li:'lime',wf:'wild',sg:'seaglass',gs:'glow',cf:'crystal',br:'brick',co:'concrete',bs:'bsand',sh:'shell',sp:'pearl',ss:'starrock',wp:'waste',va:'ash',gm:'mush',tk:'tinka',sr:'strings',af:'armor',ng:'trash',so:'stsoil',bl:'bleppa',bc:'bchesto',bw:'brawst',ba:'baspear',bp:'bpecha',bu:'blum'};
/* materiais que só os itens daqui usam */
Object.entries({iore:['Iron ore','ore'],slog:['Small log','log'],lime:['Limestone','stone'],wild:['Wildflowers','i_flor'],seaglass:['Sea glass fragments','glass'],glow:['Glowing stone','stone'],crystal:['Crystal fragment','glass'],pearl:['Shiny pearl','i_bola'],starrock:['Star-spotted rock','stone'],mush:['Glowing mushrooms','plant'],tinka:['Tinkagear','ingot'],strings:['Strange strings','twine'],armor:['Armor fragment','ingot'],trash:['Nonburnable garbage','box'],stsoil:['Striped soil','clay'],bleppa:['Leppa Berry','i_bola'],bchesto:['Chesto Berry','blue'],brawst:['Rawst Berry','i_bola'],baspear:['Aspear Berry','yellow'],bpecha:['Pecha Berry','pink'],blum:['Lum Berry','i_bola']})
  .forEach(([id,[name,icon]])=>{RAW[id]=[name,icon,'Como conseguir: a conferir no jogo.'];GET[id]=[n=>`Juntar ${n} ${name}`,()=>'Como conseguir: a conferir no jogo']});

const ITEM_LINES={
i_boia:`Swim ring|boia|!
Big swim ring|boia grande|!
Inflatable boat|bote ou cama inflável|2pm
Beach volleyball set|kit de vôlei de praia, com bola e rede|!
Party ball|bola de festa|1pa+1vi~
Canoe|canoa|2lu
Bouncy blue bathtub|banheira azul|
Floating lantern|lanterna flutuante|!
Floating logs|troncos flutuantes|2lg+1vi~
Inflatable Sudowoodo|Sudowoodo inflável|`,
i_sol:`Beach parasol|guarda-sol|2lu+2tw
Deck chair|espreguiçadeira|2pm
Beach chair|cadeira de praia|2lu+2tw
Resort hammock|rede de descanso|2lu+2tw+2vi
Sand toys|balde, pá e rastelo de areia|1pm+1bs~
Sandpile|monte de areia com buraco|1bs+1sg+1sh~
Cooler|caixa térmica|!
Ship's Wheel|leme de navio|1ir+1lu
Fishing rod|vara de pescar|
Picnic blanket|toalha de piquenique|
Picnic basket|cesta de piquenique|1sk+1vi
Lunch box|lancheira|
Camping Chair|cadeira de acampamento|
Sleeping Bag|saco de dormir|`,
chair:`Straw stool|banquinho de palha|1le
Berry chair|cadeira de fruta|1bl+1pm+1tw+1cu
Simple cushion|almofada simples|1tw+1fl
Log chair|cadeira de tronco|1lg
Plain stool|banquinho simples|1lu+1tw
Resort Stool|banquinho resort|1lu+1fl+1vi
Stylish stool|banquinho elegante|1tw+1lu
Industrial chair|cadeira industrial|1ir+1lu
Waterproof seat|assento à prova d'água|1pm
Wooden stool|banquinho de madeira|1lu
Iron chair|cadeira de ferro|1ir
Public seat|assento público|1pm
Soft seat|assento macio|1pm+1fl
Resort Chair|cadeira resort|1lu+1fl+1vi
Chic chair|cadeira chique|1lu+1fl
Fancy chair|cadeira estofada|1tw+1fl
Antique Chair|cadeira antiga|1lu+1fl+1go
Spectator chair|cadeira alta de arquibancada ou salva-vidas|2ir
Luxury chair|cadeira de luxo|2li+1go+1fl
Garden chair|cadeira de jardim|2io
Folding chair|cadeira dobrável|1ir+1tw
Cute chair|cadeira fofa|1pm+1lu+1tw
Pop art chair|cadeira pop art|1pm+1tw
Gaming chair|cadeira gamer|1pm+1go
Step stool|escadinha de apoio|1ir
Seashell seat|assento de concha|1fl+1sh+1sp~
Marine chair|cadeira marinha|2ss~
Ornate chair|cadeira ornamentada|1lu+1go~
Flower cushion|almofada de flor|`,
i_sofa:`Box Sofa|pufe quadrado|1tw+1fl
Wooden bench|banco de madeira|2lu
Stone Bench|banco de pedra|2st
Plain sofa|sofá simples|1lu+1fl
Resort sofa|sofá resort|2lu+1fl+2vi
Chic sofa|sofá chique|2lu+2fl
Antique sofa|sofá antigo|2lu+1fl+2go
Iron bench|banco de ferro|2ir+1lu
Industrial bench|banco industrial|2ir+1lu
Luxury sofa|sofá de luxo|4li+2go+1fl
Garden bench|banco de jardim|3io
Cute sofa|sofá fofo|2lu+2fl
Pop art sofa|sofá pop art|2lu+1fl
Poké Ball Sofa|sofá de Poké Bola|2pm+2ir+2fl
Pikachu sofa|sofá do Pikachu|
Marine sofa|sofá marinho|1sh+1sp+1tw~`,
i_cama:`Log Bed|cama de tronco|2lg+2tw+2fl
Mini Plain Bed|caminha simples|1lu+1fl
Resort bed|cama resort|2lu+2fl+2vi
Iron bed|cama de ferro|2ir+2fl
Straw bed|cama de palha|2le
Pop art bed|cama pop art|2pm+2fl
Poké Ball bed|cama de Poké Bola|2fl
Berry bed|cama de fruta|2bp+2pm+2fl+2cu
Wooden Bed|cama de madeira|2lu+2le
Plain bed|cama simples|2lu+2fl
Guest-room bed|cama de hóspedes|2lu+2fl
Antique bed|cama antiga|2lu+2fl+2go
Industrial bed|cama industrial|2ir+2fl+2lu
Luxury bed|cama de luxo|4li+2go+2fl
Cute bed|cama fofa|3lu+3fl
Gaming bed|cama gamer|2pm+2fl+2go
Naptime bed|cama de soneca|
Starry-sky bed|cama de céu estrelado|
Ornate bed|cama ornamentada|1lu+1tw+1go~
Cushion bed|cama almofada|2fl+1tw~
Sand bed|cama de areia|!`,
table:`Straw table|mesa de palha|1le+1st
Log table|mesa de tronco|1lg
Side table|mesinha lateral redonda|1ir+1st
Garden table|mesa de jardim|2io
Wall-mounted table|mesa de parede|1lu+1ir
Pokémon Center counter|balcão do Centro Pokémon|1pm
Kitchen table|mesa de cozinha|1pm
Push cart|carrinho de empurrar|1go+1lu
Exhibition stand|pedestal de exposição|1st+1lu
Mysterious pedestal|pedestal misterioso|
Plain stand|aparador simples|2lu+1tw
Iron stand|aparador de ferro|2ir
Food counter|barraca de comida|2lu+2tw
Plain table|mesa simples|1lu+2tw
Antique table|mesa antiga|2lu+1tw+1io
Industrial desk|escrivaninha industrial|2ir+1lu
Iron table|mesa de ferro|2ir
Study desk|escrivaninha|2lu
Cute table|mesa fofa|2lu+1tw
Resort table|mesa resort|2lu+2tw+2vi
Chic table|mesa chique|2lu+2tw
Pop art table|mesa pop art|2pm
Poké Ball table|mesa de Poké Bola|2pm+2ir
Berry table|mesa de fruta|2ba+1pm+1tw+1cu
Stone table|mesa de pedra|3st
Luxury table|mesa de luxo|4li+2go
Office table|mesa de reunião|2pm+2gl
Avalugg Table|mesa Avalugg|
Flower table|mesa de flor|
Cloud table|mesa de nuvem|
Marine table|mesa marinha|1ss+1sh~
Ornate stand|aparador ornamentado|1lu+1go~
Ornate table|mesa ornamentada|1lu+1go~`,
dresser:`Storage Box|caixa de armazenar|1lu
Wall storage box|caixa de parede|2pm
Big storage box|caixa grande|3pm
Plain chest|baú simples|1lu+1tw
Office Cabinet|armário de escritório|1pm
Gaming fridge|frigobar gamer|1pm+1go+1gl
Poké Ball Chest|baú de Poké Bola|1pm+1ir
Berry Case|porta-frutas|
Antique chest|baú antigo|2lu+1tw+1io
Plain closet|guarda-roupa simples|2lu+1tw
Office locker|armário de vestiário|2pm
Antique closet|guarda-roupa antigo|2lu+1tw+2io
Antique dresser|penteadeira antiga|2lu+1tw+2io+1gl
Luxury dresser|penteadeira de luxo|4li+2go+1gl
Star closet|guarda-roupa de estrela|
Star-shaped dresser|penteadeira de estrela|
Dining cabinet|cristaleira|1lu+1gl+1cl
Big treasure chest|baú do tesouro grande|1lu+1io~
Worn treasure chest|baú do tesouro velho|~
Marine chest|baú marinho|1ss+1sp+1sh~
Marine closet|guarda-roupa marinho|1ss+1sp+1sh~
Marine dresser|penteadeira marinha|1ss+1sp+1sh~
Safe|cofre|3ir+3pm~
Toolbox|caixa de ferramentas|1io+1pm~`,
shelf:`Office shelf|estante de escritório|2pm+2gl
Polygonal Shelf|estante geométrica|
Iron rack|prateleira de ferro|2ir+1lu
CD rack|estante de CDs|1lu+1pm
Magazine rack|revisteiro|2lu+2pa
Decorative bookshelf|prateleira com livros|1lu+1pa
Decorative storage shelf|prateleira com potes|1lu+1gl
Decorative plant shelf|prateleira com plantas|1lu+1le
Shop display case|vitrine de loja|1gl+1pm+1ir~
Shop shelf|prateleira de loja|2pm~
Shop fridge|geladeira de loja|2pm+1gl~
Ornate decorative shelf|prateleira ornamentada|1lu+1go+1sp~
Decorative shop shelf|prateleira decorativa de loja|1ir+1pm~
Towel rack|toalheiro|1tw+1ir`,
i_luz:`Campfire|fogueira pequena|1sk+1st
Torch|tocha|1sk+1le
Slender candle|vela fina|1sk+1st
Eerie Candle|vela sinistra|
Wall torch|tocha de parede|1lu+1st+1ir
Firepit|braseiro|1ir+1sk
Bonfire|fogueira grande|8lu
Stone fireplace|lareira de pedra|2br+2st+2sk
Mushroom streetlight|poste de cogumelo|2lu+1gm
Town Streetlight|poste de rua|2io
Harbor streetlight|poste do porto|1io+1st+1sg
Chic streetlight|poste chique|1io+1cf
Double streetlight|poste duplo|2ir+1gl
Dangling streetlight|poste pendente|1io+1sg~
Pearl streetlight|poste de pérola|1sp+1io~
Broken streetlight|poste quebrado|
Mushroom lamp|luminária de cogumelo|1gm+1sk
Plain lamp|abajur simples|1lu+1tw
Desk light|luminária de mesa|1pm+1ir+1lu
Poké Ball light|luz de Poké Bola|1pm+1gl
Berry table lamp|abajur de fruta|1bw+1pm+1tw+1cu
Cute lamp|abajur fofo|1pm+1lu+1tw+1gl
Poké Ball lamp|abajur de Poké Bola|1pm+1gl
Jirachi lamp|luminária do Jirachi|
Luxury lamp|abajur de luxo|2li+1go
Garden light|luz de jardim|1io+1gl
Lantern|lanterna|1ir+1gl
Oil Lantern|lampião|
Seedot Lamp|luminária Seedot|
Mirror ball|globo de espelhos|1go+1cf
Wall light|luz de parede|1pm
Shell lamp|luminária de concha|1sh+1sg
Fluorescent light|lâmpada fluorescente|1pm+1gl
Gaming light|luz gamer|1pm+1go+1gl
Resort light|luz resort|1io+1vi+1sg
String lights|cordão de luzes|2sg+2io
Pop art lamp|luminária pop art|1pm+1tw
Berry hanging lamp|pendente de fruta|1bc+1pm+1tw+1cu
Surface light|luz redonda embutida em parede, piso ou piscina|1gl
Spotlight|refletor|1sg+1io
Antique chandelier|lustre antigo|1lu+1tw+1io+1gl
Lampion|lanterna de papel|1sp+1lu~
Cursola light|luz de Cursola|~
Chain lamp|luminária de corrente|2io+1gl~
Pathway light (line)|luz de caminho, linha|1pm+1sg~
Pathway light (single)|luz de caminho|1pm+1sg~
Model planet|planeta luminoso|1pm`,
plant:`Leafy plant|planta folhosa em vaso|
Pitcher-plant pot|vaso de planta carnívora|
Tall potted plant|planta alta em vaso|
Flat-leaf plant|planta de folha larga|
Twisted potted plant|planta de tronco trançado|
Chansey plant|planta Chansey|3le+3sk
Wall plant|planta de parede|~
Vine wall decoration|trepadeira de parede|1le+1vi
Berry wall decoration|enfeite de parede de fruta|1bu+1pm+1tw+1cu
Wreath|guirlanda de porta|1le+1vi+1sk
Large palm tree|palmeira ou coqueiro|
Pointy tree|pinheiro|
Leppa tree|árvore frutífera|
Adorable hedge|arbusto fofo|
Healthy hedge|arbusto verde|
Damp hedge|arbusto úmido|
Stylish hedge|arbusto elegante|
Square plant|planta quadrada|
Tall grass|capim alto|
Dense vines|cipós|
Duckweed|planta aquática|
Fern|samambaia|
Moss|musgo|
Lush seaweed|alga|~
Ripe watermelon plant|pé de melancia|~`,
i_flor:`Small vase|vasinho de flores|1cl+1wf
Extravagant flowers|arranjo de flores|1cl+1wf
Wall-mounted flowers|flores de parede|1lu+1wf
Garden flowers|flores de jardim com suporte|2io+1wf
Planter|floreira|1br+1st
Wavy-pattern planter|floreira ondulada|1pm~
Flower garland|guirlanda de flores|
Flower backpack|mochila de flores|
Wildflowers|flores silvestres|
Seashore flowers|flores de praia|
Mountain flowers|flores da montanha|
Skyland flowers|flores do céu|
Beautiful flower|flor bonita|
Cute flower|flor fofa|
Elegant flower|flor elegante|
Robust flower|flor robusta|
Dandy flowers|flores charmosas|
Seabed flowers|flores do fundo do mar|~`,
i_comida:`Wooden plate|prato de madeira|1lu
Plate|prato|1cl
Offering dish|prato de oferenda|
Party platter|bandeja de festa|1ir
Mug|caneca|1cl
Table setting|jogo de mesa|1cl+1tw
Flowery table setting|jogo de mesa florido|
Paper Party cups|copos de festa|1pa
Pizza|pizza|1pm
Fried potatoes|batata frita|1pm
Soda float|refrigerante com sorvete|1pm
Afternoon tea set|chá da tarde|1pm
Chocolate cookies|biscoitos de chocolate|1pm
Sandwiches|sanduíches|1pm
Shaved ice|raspadinha|1pm
Ribbon cake|bolo com laço|1pm
Berry basket|cesta de frutas|1bc+1bw+1bp+1ba+1bu
Teaware set|jogo de chá|1cl+1lu~
Decorative plates|pratos decorativos|1cl+1lu~
Juice trio|trio de sucos|
Hoppip water bottle|garrafinha Hoppip|
Watermelon slice|fatia de melancia|~`,
i_cozinha:`Modern sink|pia moderna|1pm
Cooking stove|fogão|1pm
Microwave oven|micro-ondas|1pm
Refrigerator|geladeira|2pm
Bread oven|forno de pão|2st+2lg+4va
Cooking pot|panela|2cu
Stylish cooking pot|panela elegante|1pm+1gl+1ir
Frying pan|frigideira|2cu
Stylish frying pan|frigideira elegante|1pm+1gl+1ir
Cutting board|tábua de corte|2lu
Camping Cooking Pot|panela de acampamento|
Blender|liquidificador|2pm~
Cash register|caixa registradora|1io
Vending machine|máquina de bebidas|2cu+2pm+2gl`,
i_banho:`Shower|chuveiro|2io
Bathtub|banheira|2pm
Bathtime set|kit de banho|1pm
Cleaning supplies|kit de limpeza|1pm
Washing machine|máquina de lavar|1pm
Wall mirror|espelho de parede|1gl
Large mirror|espelho grande|2ir+2fl+2lu
Wiggly mirror|espelho ondulado|
Hot-spring spout|bica de água termal|1lu
Water basin|tina de água|2lu+2vi
Horsea fountain|fonte Horsea|
Gyarados fountain|fonte Gyarados|~
Sprinkler|irrigador|1io
Mini floodgate|comporta pequena|1io`,
i_tec:`Fan|ventilador|1ir
Air conditioner|ar-condicionado|1pm
Ceiling fan|ventilador de teto|1pm+1ir+1lu
Large ventilation fan|exaustor grande|2pm+2ir
Printer|impressora|2pm
Tablet|tablet|1pm+1gl
Cell phone|celular|1pm+1gl
Laptop|notebook|1pm+1gl
Computer|computador|2pm+2gl
Gaming PC|PC gamer|2pm+2gl
Wall monitor|monitor de parede|2pm+2gl
Servers|servidores|4pm~
Arcade machine|fliperama|
Game Boy system|Game Boy|1pm
Humidifier|umidificador|1pm+1gl
Funky diffuser|difusor|
Microscope|microscópio|1pm+1gl
Science experiment|experimento de ciência|1pm+1gl
Jumbled cords|cabos embolados|1pm+1cu
Control unit|painel de controle|1pm+1gl+1ir
Digital Camera|câmera digital|
Security camera|câmera de segurança|
Telescope|telescópio|
Bubble machine|máquina de bolhas|1io~
Mini generator|gerador pequeno|1pm
Utility Pole|poste de energia|2io+2st
Floor switch|interruptor de chão|1pm+1gs
Wall switch|interruptor de parede|1pm+1ir`,
i_som:`Tabletop Mic|microfone de mesa|1pm
Standing mic|microfone de pé|1pm+1ir
Big drum|tambor grande|1pm+1ir
Cool electric guitar|guitarra|1sr+1lu+1pm
Cool bass guitar|baixo|1sr+1lu+1pm
Audio mixer|mesa de som|1ir+1gl+1pm+1lu
Speaker|caixa de som|1pm+1ir
Music box|caixinha de música|1lu+1go~
Harp|harpa|1lu+1tw+1go~
Chimecho wind chime|sino dos ventos|~
Small stage|palco pequeno|2ir+2gs`,
i_brinq:`Toy blocks|blocos de brinquedo|1lu
Pinwheels|cataventos de papel|1sk+1vi+1wp
Tire toy|brinquedo de pneu|1pm
Concrete pipe|tubo de concreto|2co
Punching bag|saco de pancada|1tw+1vi+1io+1bs
Punching game|máquina de soco|2pm
Boo-in-the-box|caixa surpresa|
Wobbuffet Wobbler|João-bobo Wobbuffet|
Bike|bicicleta|
Photo cutout board|painel de foto com buraco|
Cannon|canhão|1ir+1lu+1vi
Cloud cannon|canhão de nuvem|
Party bunting|bandeirinhas|2tw
Hanging banner|faixa pendurada|1tw
Model space shuttle|ônibus espacial em miniatura|
Spaceship|nave espacial|
Spacesuit|traje espacial|`,
i_boneco:`Eevee doll|boneco Eevee|
Pikachu doll|boneco Pikachu|
Clefairy doll|boneco Clefairy|
Arcanine doll|boneco Arcanine|
Dragonite doll|boneco Dragonite|
Ditto doll|boneco Ditto|
Substitute doll|boneco Substitute|
Starmie Doll|boneco Starmie|~
Castform weather charm|amuleto Castform|
Munna Bank|cofrinho Munna|`,
i_estatua:`Auspicious Armor|armadura da sorte|1af+1ir
Malicious Armor|armadura maligna|1af+1ir
Mysterious statue|estátua misteriosa|
Fiery Magby statue|estátua Magby|
Gym emblem statue|estátua do emblema do ginásio|
Primarina statue|estátua Primarina|~
Garden Ornament|enfeite de jardim|
Gravestone|lápide|2st
Crystal ball|bola de cristal|3gl+1tw
Decorative Poké Ball|Poké Bola decorativa|
Decorative Great Ball|Great Ball decorativa|1pm+1ir~
Sparkling jewelry|joias|1sp+1sh~
Bottled ship|navio na garrafa|1lu+1gl~
Jump Rope Trophy|troféu de pular corda|
Jewel Wall Decoration|enfeite de parede de joia|`,
i_placa:`Arrow sign|placa de seta|1lu
Menu board|quadro de cardápio|1lu+1io
Sign|placa|1lu
Signpost|placa em poste|1ir
Information board|painel de informações|2pm+1lu
Raichu sign|placa do Raichu|
Hanging sign|placa pendurada de loja|2lu+1io~
Stone sign|placa de pedra|2st+1io~
Slim information board|painel fino|1io+1pm~
Café sign|placa de café|~
Restaurant sign|placa de restaurante|~
Supermarket sign|placa de mercado|~
Gift shop sign|placa de loja de presentes|~
Whiteboard|quadro branco|1ir+1pm
Traffic cone|cone de trânsito|1pm
Ditto Flag|bandeira Ditto|1sk+1tw+1bl`,
i_quadro:`Photo frame|porta-retrato|1pa+1lu
Wall photo frame|porta-retrato de parede|1pa+1lu
Hanging scroll|pergaminho de parede|2pa
Blank canvas|tela em branco|1pa+1lu
Painting (landscape)|quadro de paisagem|
Painting (portrait)|quadro de retrato|
Painting (still life)|quadro de natureza-morta|
Frame|moldura|1lu
Standing frame|moldura de pé|2lu~
Beach poster|pôster de praia|1pa~
Ocean poster|pôster do oceano|1pa
Town map|mapa da cidade|
Star wall decoration|estrela de parede|
Alarm Clock|despertador|1io
Antique clock|relógio antigo|2lu+1tw+1io+1gl
Berry clock|relógio de fruta|
Rowlet clock|relógio Rowlet|
Moon clock|relógio de lua|
Wall clock|relógio de parede|1pm+1gl~`,
book:`Book|livro|1pa
Book pile|pilha de livros|
Book stack|livros empilhados|1pa~
Papers|papéis|1pa
Newspaper|jornal|1pa
Notepad|bloco de notas|1pa
Letter|carta|1pa
Fancy Pen|caneta chique|1pm`,
i_tapete:`Small narrow rug|tapete estreito pequeno|1tw+1fl
Poké Ball Doormat|capacho de Poké Bola|2tw
Ditto rug|tapete Ditto|3tw
Slowpoke rug|tapete Slowpoke|
Charizard Rug|tapete Charizard|
Small square rug|tapete quadrado pequeno|2tw+2fl
Small round rug|tapete redondo pequeno|2tw+2fl
Oblong rug|tapete oval|3tw+3fl
Rattan Rug|tapete de palha|3tw+3fl
Large round rug|tapete redondo grande|3tw+3fl
Poké Ball Mat|tapete de Poké Bola|1tw+1fl
Large narrow rug|tapete estreito grande|3tw+3fl
Large square rug|tapete quadrado grande|3tw+3fl
Lace rug|tapete de renda|3tw+3fl~
Soft mat|tatame macio|4tw+4fl~
Star mat|tapete de estrela|`,
box:`Wooden crate|caixote de madeira|1lu
Worn wooden crate|caixote velho|1lu
Barrel|barril|1lu+1ir
Small garbage can|lixeira pequena|1pm
Garbage bin|lixeira de rua|1io
Recycling Bin|lixeira de reciclagem|1cu
Garbage bags|sacos de lixo|1ng
Mailbox|caixa de correio|2ir
Metal drum|tambor de metal|1io
Cart|carroça|3lu
Wheelbarrow|carrinho de mão|2ir+1so+1st
Railway track|trilho de trem|1ir+1st
Handcar|vagonete|2cu`,
i_ferram:`Workbench|bancada|2st
Community Box|caixa comunitária|2lu
Smelting furnace|fornalha|4io+4st
Concrete mixer|betoneira|2ir
Excavation tools|ferramentas de escavação|1ir+1lu
Wall-mounted tools|ferramentas de parede|1io+1pm~
Construction supplies|material de construção|2ir
Iron pipes|canos de ferro|2ir
Tires|pneus|1pm
Sandbags|sacos de areia|1cl+1tw
Sewer-hole cover|tampa de bueiro|1ir
Fire hydrant|hidrante|1ir
First aid kit|kit de primeiros socorros|1pm
Knitting supplies|cesta de lã e tricô|1tw+1fl
Weather vane|cata-vento de telhado|1ir
Perch|poleiro|2lg+1le
Wooden birdhouse|casinha de passarinho|2lu+1le`,
i_estrut:`Glossy awning|toldo listrado brilhante|2tw
Scale awning|toldo de escamas|1st+1br~
Curved eave|beiral curvo|4pm
Large wooden door|porta grande de madeira|2lu
Wooden Gate|portão de madeira|2lu
Iron gate|portão de ferro|2ir
Swinging doors|porta vaivém|2lu
Shutter|porta de enrolar|2ir
Simple curtain (left)|cortina|1tw
Decorative cloth|tecido decorativo|1fl+1tw~
House partition|biombo|1tw
Wooden partition|divisória de madeira|2lu
Netting|rede de pesca|1vi+1tw~
Arch bridge|ponte em arco|2st
Bridge planks|tábuas de ponte|1lu
Stepping stones|pedras de caminho|3st
Iron scaffold|andaime|2ir
Arched barrier|barra curva de metal, usada como escada de piscina|2io
Handrail|corrimão dourado|2lu+2go
Wooden handrail|corrimão de madeira|2lu
Harbor pole|poste de cais com corda|2io+2vi
Roof support|pergolado de madeira|2lu
Wooden beam|viga de madeira|2lu~
Rope|corda|2vi
Metal chain|corrente|2ir
Magikarp decoration|enfeite Magikarp de telhado|1go+1cl
Submarine window|janela redonda de navio|2ir+1gl~`,
stone:`Large boulder|pedra grande|
Mossy boulder|pedra com musgo|
Driftwood|madeira da praia|
White driftwood|madeira branca da praia|~
Small coral|coral pequeno|~
Tall coral|coral alto|~
Colorful corals|corais coloridos|~
Crystal cluster|cristais|
Hay pile|fardo de feno|2le`
};
/* de onde vêm os ids antigos (já usados nas construções salvas) */
const OLD_SLUG={table:'wooden-table',chair:'plain-chair',minibookcase:'mini-bookcase',bookcase:'bookcase',pencilholder:'pencil-holder',cutedresser:'cute-dresser',cdplayer:'cd-player',metronome:'metronome',calendar:'wall-calendar',balloons:'balloons',sink:'sink',toilet:'toilet',counter:'counter',officedesk:'office-desk',officechair:'office-chair',tv:'television',book:'open-book',corkboard:'corkboard',boxes:'cardboard-boxes',slide:'slide',sandbox:'sandbox',bell:'bell'};
const plainText=s=>String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const siteSlug=s=>plainText(s).replace(/['’.]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const readRecipe=s=>s?Object.fromEntries(s.split('+').map(p=>{const m=p.match(/^(\d+)([a-z]+)$/);return [MAT_CODE[m[2]],+m[1]]})):null;
ITEMS.metronome[2]={pm:1}; ITEMS.metronome[4]='dlc'; ITEMS.corkboard[2]={lumber:4,paper:1};
Object.entries(OLD_SLUG).forEach(([id,s])=>{ITEMS[id][3]=s});
Object.entries(ITEM_LINES).forEach(([icon,lines])=>lines.split('\n').forEach(line=>{
  const [en,pt,raw]=line.split('|'), flag=/~$/.test(raw)?'dlc':/!$/.test(raw)?'evento':null, id=siteSlug(en);
  if(!ITEMS[id])ITEMS[id]=[`${en} (${pt})`,icon,readRecipe(raw.replace(/[~!]$/,'')),id,flag];
}));
/* acha o item mesmo que a IA escreva o nome em vez do id */
const ITEM_INDEX=new Map();
Object.entries(ITEMS).forEach(([id,[name]])=>{
  const m=name.match(/^(.*?) \((.*)\)$/), add=s=>{const k=plainText(s).replace(/[^a-z0-9]/g,'');if(k.length>2&&!ITEM_INDEX.has(k))ITEM_INDEX.set(k,id)};
  add(id); if(m){add(m[1]);add(m[2])}
});
const findItem=(...names)=>{
  for(const n of names){if(typeof n!=='string'||!n)continue;if(Object.prototype.hasOwnProperty.call(ITEMS,n))return n;const id=ITEM_INDEX.get(plainText(n).replace(/[^a-z0-9]/g,''));if(id)return id}
  return null;
};
/* materiais de parede, telhado e cerca: [nome, receita de um lote de 10] */
const VARIANTS={
  parede:{'plaster-wall':['Plaster wall','1sh'],'wooden-wall':['Wooden Wall','2lu'],'light-wooden-wall':['Light wooden wall','2lu'],'painted-wall':['Painted wall','2lu'],'cloth-wall':['Cloth wall','2tw'],'modern-wall':['Modern wall','2st'],'cobblestone-wall':['Cobblestone wall','2st'],'brick-wall':['Brick wall','2br'],'stone-brick-wall':['Stone brick wall','2br'],'aged-stone-wall':['Aged-stone wall','2st'],'concrete-wall':['Concrete wall','2co'],'rough-wall':['Rough wall','2co'],'striped-wall':['Striped wall','2cu'],'iron-wall':['Iron wall','2ir'],'gold-wall':['Gold wall','1go'],'crystal-wall':['Crystal wall','2cf'],'square-tiling':['Square tiling','2st'],'mosaic-tiling':['Mosaic tiling','2st'],'gradient-wall-upper':['Gradient wall (upper)','2st']},
  telhado:{telha:['telha de barro'],pedra:['telha de pedra','Sloped stone roof','Flat stone roof','2st'],tijolo:['telha de tijolo','Pitched brick roof','Flat brick roof','2br'],lona:['lona de tenda','Sloped tent roof','Flat tent roof','2tw'],ondulado:['telha ondulada arredondada','Sloped wavy roof','Flat wavy roof','1st+1br'],escama:['telha de escama','Sloped scale roof','Flat scale roof','1st+1br']},
  cerca:{'metal-fencing':['Metal fencing','2ir'],'wooden-fencing':['Wooden fencing','2lu'],'pointed-wooden-fencing':['Pointed wooden fencing','2lu'],'stone-fencing':['Stone fencing','2st'],'wooden-enclosure':['Wooden enclosure','2lu'],'boat-railing':['Boat railing','2lu+2io'],'grate-fencing':['Grate fencing','2io']}
};
/* desenhos simples, feitos para o app, para os grupos sem ícone próprio */
const ITEM_SVG={
  i_boia:'<circle cx="24" cy="24" r="17" fill="#fff"/><path d="M24 7a17 17 0 0 1 12 5l-7 7a7 7 0 0 0-5-2zM24 41a17 17 0 0 1-12-5l7-7a7 7 0 0 0 5 2z" fill="#e8736c"/><circle cx="24" cy="24" r="7" fill="#8ccdf3"/>',
  i_sol:'<path d="M6 22a18 15 0 0 1 36 0z" fill="#ffc3da"/><path d="M16 22a8 15 0 0 1 16 0z" fill="#fff"/><path d="M24 22v20M16 42h16"/>',
  i_sofa:'<path d="M9 22v-6a5 5 0 0 1 5-5h20a5 5 0 0 1 5 5v6" fill="#ffc3da"/><path d="M5 24a4 4 0 0 1 8 0v5h22v-5a4 4 0 0 1 8 0v12H5z" fill="#ea9ac4"/><path d="M10 36v4M38 36v4"/>',
  i_cama:'<path d="M6 12v28M42 26v14M6 34h36" /><path d="M6 24h36v10H6z" fill="#8ccdf3"/><rect x="9" y="18" width="12" height="7" rx="3" fill="#fff"/>',
  i_luz:'<path d="M24 6a12 12 0 0 1 7 22v4H17v-4a12 12 0 0 1 7-22z" fill="#ffd85c"/><path d="M18 37h12M20 42h8"/>',
  i_flor:'<path d="M24 24v18M24 34c-6 0-8-3-8-6M24 36c6 0 8-3 8-6"/><circle cx="24" cy="10" r="5" fill="#ffc3da"/><circle cx="17" cy="15" r="5" fill="#ffc3da"/><circle cx="31" cy="15" r="5" fill="#ffc3da"/><circle cx="20" cy="22" r="5" fill="#ffc3da"/><circle cx="28" cy="22" r="5" fill="#ffc3da"/><circle cx="24" cy="17" r="4" fill="#ffd85c"/>',
  i_comida:'<path d="M6 26h36a18 14 0 0 1-36 0z" fill="#fff"/><path d="M12 26a12 11 0 0 1 24 0z" fill="#f0a457"/><path d="M19 11c-2-3 2-4 0-7M28 11c-2-3 2-4 0-7"/>',
  i_cozinha:'<path d="M8 20h30v14a6 6 0 0 1-6 6H14a6 6 0 0 1-6-6z" fill="#b9b9bd"/><path d="M5 20h36M38 25h6M18 14h10"/>',
  i_banho:'<path d="M6 25h36v4a11 11 0 0 1-11 11H17A11 11 0 0 1 6 29z" fill="#fff"/><path d="M11 25V11a4 4 0 0 1 8 0M14 40l-2 4M34 40l2 4"/><path d="M26 18v2M32 15v2M34 20v1" stroke="#4f8fc4"/>',
  i_tec:'<rect x="6" y="9" width="36" height="24" rx="3" fill="#575259"/><rect x="10" y="13" width="28" height="16" fill="#8ccdf3"/><path d="M24 33v6M15 40h18"/>',
  i_som:'<path d="M18 34V12l20-4v22"/><circle cx="13" cy="34" r="5" fill="#ea9ac4"/><circle cx="33" cy="30" r="5" fill="#ea9ac4"/>',
  i_brinq:'<rect x="7" y="24" width="15" height="15" fill="#8ccdf3"/><rect x="26" y="24" width="15" height="15" fill="#ffd85c"/><rect x="16" y="8" width="15" height="15" fill="#ffc3da"/>',
  i_boneco:'<circle cx="14" cy="13" r="5" fill="#c9a389"/><circle cx="34" cy="13" r="5" fill="#c9a389"/><circle cx="24" cy="21" r="12" fill="#c9a389"/><path d="M14 31a11 11 0 0 0 20 0" fill="#c9a389"/><circle cx="20" cy="20" r="1"/><circle cx="28" cy="20" r="1"/><path d="M21 26q3 2 6 0"/>',
  i_estatua:'<path d="M10 42h28v-6H10z" fill="#b9b9bd"/><path d="M17 36c0-9 3-11 3-16h8c0 5 3 7 3 16z" fill="#d5d5d8"/><circle cx="24" cy="13" r="7" fill="#d5d5d8"/>',
  i_placa:'<path d="M24 26v17"/><path d="M7 9h27l8 8-8 8H7z" fill="#c9a389"/><path d="M13 17h16"/>',
  i_quadro:'<rect x="7" y="9" width="34" height="30" fill="#ffd85c"/><rect x="12" y="14" width="24" height="20" fill="#fff"/><path d="M12 32l8-9 6 6 4-4 6 7" fill="#8cc26a"/>',
  i_tapete:'<rect x="6" y="14" width="36" height="20" rx="3" fill="#ea9ac4"/><rect x="11" y="18" width="26" height="12" rx="2" fill="#fff"/><path d="M6 18H3M6 24H3M6 30H3M42 18h3M42 24h3M42 30h3"/>',
  i_ferram:'<path d="M30 8a9 9 0 0 0-8 12L8 34l6 6 14-14a9 9 0 0 0 12-10l-6 5-6-5z" fill="#b9b9bd"/>',
  i_estrut:'<path d="M8 42V16a16 12 0 0 1 32 0v26" fill="none"/><path d="M8 42h8V20M40 42h-8V20M16 20h16" /><path d="M5 42h38"/>',
  i_bola:'<circle cx="24" cy="24" r="14" fill="#f2bcd8"/><path d="M17 20a8 8 0 0 1 6-5" stroke="#fff"/>'
};
