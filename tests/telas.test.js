/* Abre o app num navegador de verdade, no celular e no computador, e usa as telas
   principais. O Firebase e a IA são de mentira (falso-firebase.js): nada vai para a
   internet nem gasta cota. Se algo quebrar, mostra onde e guarda um print em tests/falhas. */
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { chromium } from 'playwright-core';

const TIPOS = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg' };
const regras = JSON.parse(fs.readFileSync('firebase.json', 'utf8')).hosting.headers.filter(r => r.source === '/').flatMap(r => r.headers);
const servidor = http.createServer((req, res) => {
  const url = new URL(req.url, 'http://x').pathname;
  if (url === '/__/firebase/init.json') return res.end('{"apiKey":"fake","projectId":"demo-pokopia","appId":"1:1:web:1","authDomain":"demo"}');
  const arquivo = url === '/vendor/firebase.js' ? 'tests/falso-firebase.js' : path.join('public', url === '/' ? 'index.html' : url);
  if (!fs.existsSync(arquivo)) { res.writeHead(404); return res.end(); }
  /* mesma política de segurança do site publicado */
  if (url === '/') regras.forEach(h => res.setHeader(h.key, h.value));
  res.setHeader('Content-Type', TIPOS[path.extname(arquivo)] || 'application/octet-stream');
  res.end(fs.readFileSync(arquivo));
});

async function abrirNavegador() {
  if (process.env.NAVEGADOR) return chromium.launch({ executablePath: process.env.NAVEGADOR });
  for (const channel of ['chrome', 'msedge']) try { return await chromium.launch({ channel }); } catch { /* tenta o próximo */ }
  return null;
}

let falhas = 0, atual = '', feito = '';
async function parte(nome, tamanho, usar) {
  const ctx = await navegador.newContext({ viewport: tamanho, serviceWorkers: 'block' });
  await ctx.route(u => u.hostname !== '127.0.0.1', r => r.fulfill({ body: '', contentType: 'text/css' }));
  const pg = await ctx.newPage(), erros = [];
  pg.setDefaultTimeout(10000);
  pg.on('pageerror', e => erros.push('erro no código: ' + e.message));
  pg.on('console', m => m.text().includes('Content Security Policy') && erros.push('bloqueado pela segurança: ' + m.text()));
  const t = {
    pg, H: 'text=Minhas construções',
    ir: async h => { await pg.goto(ORIGEM + '/#' + h); await pg.waitForTimeout(150); },
    texto: (s = '#app') => pg.innerText(s),
    banco: () => pg.evaluate(() => JSON.parse(localStorage.getItem('fakedb'))),
    /* o desenho 3D tem que ter tinta, não só existir */
    tem3D: () => pg.evaluate(() => { const c = document.getElementById('iso'); if (!c) return false; const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 3; i < d.length; i += 40) if (d[i]) n++; return n > d.length / 40 * .2; }),
    async ok(oque, certo) {
      atual = oque;
      if (!await certo) throw new Error('não aconteceu o esperado');
      if (await pg.evaluate(() => document.documentElement.scrollWidth > innerWidth)) throw new Error('a tela ficou mais larga que o aparelho');
      if (erros.length) throw new Error(erros.join(' | '));
      console.log(`OK   ${nome}: ${oque}`); atual = ''; feito = oque;
    },
    pedir: async (texto, modelo = 'principal') => { await pg.fill('#pedido', texto); await pg.click('[data-act="ajustar"]'); await pg.click('.modelo.' + modelo); },
    async nova() {
      await t.ir('nova'); await pg.setInputFiles('#arquivos', 'public/assets/futaba.jpg'); await pg.waitForSelector('.thumbs img');
      await pg.click('[data-act="analisar"]'); await pg.click('.modelo.principal'); await pg.waitForSelector('[data-act="salvar"]'); await pg.waitForTimeout(150);
    }
  };
  try {
    atual = 'entrar';
    await pg.goto(ORIGEM); await pg.waitForSelector('text=Entrar com Google');
    await pg.evaluate(() => { localStorage.setItem('fakedb', JSON.stringify({ 'allow/eu@exemplo.com': { ok: true } })); window.__email = 'eu@exemplo.com'; });
    await pg.click('#gate .btn'); await pg.waitForSelector(t.H);
    await usar(t);
    await t.ok('tudo o que foi gravado cabe nas regras do banco', pg.evaluate(() => !window.__ruleBreaks.length));
  } catch (e) {
    falhas++;
    const foto = `tests/falhas/${nome}.png`;
    fs.mkdirSync('tests/falhas', { recursive: true });
    await pg.screenshot({ path: foto }).catch(() => {});
    console.log(`\nQUEBROU  ${nome}: ${atual || 'logo depois de "' + feito + '"'}\n         ${[e.message.split('\n')[0], ...erros].join('\n         ')}\n         print: ${foto}\n`);
  }
  await ctx.close();
}

await new Promise(r => servidor.listen(0, '127.0.0.1', r));
const ORIGEM = 'http://127.0.0.1:' + servidor.address().port;
const navegador = await abrirNavegador();
if (!navegador) {
  console.log('Não achei o Chrome nem o Edge: as telas NÃO foram testadas.');
  process.exit(process.env.CI ? 1 : 0);
}

await parte('acesso', { width: 390, height: 844 }, async t => {
  await t.pg.click('[data-act="sair"]'); await t.pg.waitForSelector('text=Entrar com Google');
  await t.pg.evaluate(() => { window.__email = 'estranho@exemplo.com'; }); await t.pg.click('#gate .btn');
  await t.pg.waitForSelector('text=Sem acesso');
  await t.ok('quem não está na lista não entra', t.pg.isHidden('#app'));
});

await parte('celular', { width: 390, height: 844 }, async t => {
  const { pg } = t;
  await t.ok('início mostra a Escola Futaba', (await t.texto()).includes('Escola Futaba'));
  for (const [tela, palavra] of [['resumo', 'Lista de materiais'], ['materiais', 'Plaster wall'], ['plantas', 'Projeto em 3D'], ['passos', 'Subir as paredes'], ['dentro', 'Sala de aula 1'], ['conferir', 'Pedir ajuste']]) {
    await t.ir('futaba-' + tela); await t.ok('abre ' + tela, (await t.texto()).includes(palavra));
  }
  await t.ir('futaba-plantas'); await t.ok('3D desenhado', t.tem3D());
  await pg.click('[data-layer="4"]'); await t.ok('troca de camada', (await t.texto()).includes('Camada 4'));
  await pg.click('[data-plan="fachada"]'); await t.ok('fachadas', (await t.texto()).includes('66 blocos de janela'));
  await t.ir('futaba-materiais'); await pg.click('[data-open="m:wallp"]'); await pg.click('.panel .node'); await pg.waitForTimeout(100);
  await t.ok('marca uma etapa e guarda na conta', Object.keys((await t.banco())['users/eu/estado/progresso'].marcas).some(k => k.startsWith('futaba_wallp_')));
  await pg.click('.panel .x');
  await t.ir('nova'); await pg.setInputFiles('#arquivos', 'package.json'); await pg.waitForTimeout(150);
  await t.ok('recusa arquivo que não é foto nem vídeo', (await t.texto()).includes('Só aceito fotos'));
  await t.nova(); await t.ok('analisa a foto e mostra para conferir', await t.tem3D() && (await t.texto()).includes('Salvar construção'));
  await t.pedir('me conta uma piada'); await pg.waitForSelector('.msg');
  await t.ok('pedido fora do jogo é barrado', (await t.texto('.msg')).includes('Só ajusto'));
  await pg.fill('#pedido', 'coloque uma torre, uma piscina no pátio e mais duas portas'); await pg.click('[data-act="ajustar"]');
  const tempo = () => pg.evaluate(() => previsao('principal', { kind: 'ajustar', imagens: 0, texto: pedido, planta: 0 })), dificil = await tempo();
  await t.ok('mostra as duas IAs com o tempo de cada uma', /Helium[\s\S]*≈ 2 minutos[\s\S]*Lite[\s\S]*≈ 50 segundos/.test(await t.texto('.escolha')) && !(await t.texto('.escolha')).includes('por dia'));
  await pg.fill('#pedido', 'telhado azul'); await t.ok('pedido simples tem previsão menor, e mudar o texto refaz a escolha', await tempo() < dificil / 2 && await pg.locator('.escolha').count() === 0);
  await t.pedir('mais uma janela'); await pg.waitForSelector('.hist');
  await t.ok('ajuste aparece no histórico', (await t.texto('.hist')).includes('Janelas'));
  await pg.click('[data-act="desfazer"]'); await pg.waitForTimeout(150); await t.ok('desfaz o ajuste', await pg.locator('.hist').count() === 0);
  /* a IA manda só o que mudou; o resto da planta tem que continuar lá */
  const antes = await pg.evaluate(() => { const g = current().b.geo; return [g.open.length, g.roofs.length, g.walls.length]; });
  await t.pedir('coloque uma janelinha'); await pg.waitForSelector('.hist'); const depois = await pg.evaluate(() => { const g = current().b.geo; return [g.open.length, g.roofs.length, g.walls.length]; });
  await t.ok('resposta parcial não apaga o resto', depois[0] === antes[0] + 1 && depois[1] === antes[1] && depois[2] === antes[2]);
  await pg.click('[data-act="desfazer"]'); await pg.waitForTimeout(150);
  await t.pedir('coloque uma claraboia'); await pg.waitForSelector('.msg');
  await t.ok('só o plano, sem a mudança: avisa e deixa tentar de novo', (await t.texto('.msg')).includes('incompleta') && await pg.isVisible('.modelo.principal')); await pg.click('[data-act="desistir"]');
  /* demorado: ninguém troca a IA sozinho */
  await pg.evaluate(() => { window.__lento = 600000; }); await t.pedir('mais uma janela'); await pg.waitForSelector('.wait');
  await t.ok('mostra a previsão e o relógio', (await t.texto('.wait')).includes('Previsão: 1 minuto') && await pg.isHidden('[data-act="usar-reserva"]'));
  await pg.evaluate(() => { espera.desde -= 600000; }); await pg.waitForSelector('[data-act="usar-reserva"]');
  await t.ok('10 minutos depois continua com a IA escolhida', (await t.texto('.wait')).includes('com o Helium') && await pg.evaluate(() => !window.__calls.some(c => c.templateId.includes('-lite-'))));
  await pg.click('[data-act="usar-reserva"]'); await pg.waitForSelector('.hist'); await pg.evaluate(() => { window.__lento = 0; });
  await t.ok('só troca quando a pessoa pede', (await t.texto()).includes('feito pelo Lite') && await pg.locator('.wait').count() === 0);
  await pg.click('[data-act="desfazer"]'); await pg.waitForTimeout(150);
  await pg.evaluate(() => { window.__fail = 'quotadia'; }); await t.pedir('mais uma janela'); await pg.waitForSelector('.msg');
  await t.ok('sem cota: avisa a hora e devolve a escolha', /Sem cota hoje[\s\S]*Volta às \d\d:\d\d/.test(await t.texto('.modelo.principal')) && await pg.inputValue('#pedido') === 'mais uma janela');
  await pg.evaluate(() => { window.__fail = null; }); await pg.click('.modelo.reserva'); await pg.waitForSelector('.hist'); await t.ok('e o Lite faz o pedido', (await t.texto()).includes('feito pelo Lite'));
  await pg.click('[data-act="salvar"]'); await pg.waitForSelector('text=Lista de materiais');
  await pg.click('[data-act="renomear"]'); await pg.fill('#nome', 'Minha casa'); await pg.click('[data-act="salvar-nome"]');
  await t.ok('troca o nome', await t.texto('.hero h1') === 'Minha casa');
  await pg.click('[data-act="excluir"]'); await pg.click('[data-act="desfazer-exclusao"]'); await pg.waitForTimeout(150);
  await t.ok('desfaz a exclusão', (await t.texto()).includes('Minha casa') && await pg.locator('.trash').count() === 0);
  await pg.click('text=Minha casa'); await pg.click('[data-act="excluir"]'); await pg.click('.trash'); await pg.click('[data-act="restaurar"]');
  await pg.waitForSelector('.hero h1'); await t.ok('restaura de Excluídas', await t.texto('.hero h1') === 'Minha casa');
  await pg.click('[data-act="excluir"]'); await pg.click('.trash'); await pg.click('[data-act="excluir-agora"]');
  await t.ok('apagar de vez pede confirmação', (await t.texto()).includes('Toque de novo')); await pg.click('[data-act="excluir-agora"]'); await pg.waitForTimeout(150);
  await t.ok('apaga de vez do banco', !Object.keys(await t.banco()).some(k => k.includes('/obras/obra')));
  await t.ir('home'); await pg.reload(); await pg.waitForSelector(t.H); await t.ok('abre de novo depois de tudo isso', (await t.texto()).includes('Escola Futaba'));
});

await parte('computador', { width: 1440, height: 900 }, async t => {
  const { pg } = t;
  await pg.click('.build'); await pg.waitForSelector('.mesa');
  await t.ok('passos, 3D e materiais na mesma tela', await t.tem3D() && await pg.isVisible('.steps .now') && await pg.isVisible('.mats'));
  await pg.click('.ref'); await t.ok('foto original abre no meio', (await pg.locator('.pic img').boundingBox()).width > 600);
  await pg.click('.steps .now [data-stepdone]'); await pg.click('.mats .ck');
  await t.ok('marca passo e material com a foto aberta', await pg.isVisible('.pic') && await pg.locator('.steps .done').count() === 1 && await pg.locator('.mats .done').count() === 1);
  await pg.click('.ref'); await pg.click('[data-desk="cut:2"]'); await t.ok('3D até a camada 2', (await t.texto('.tools')).includes('até a camada 2'));
  await pg.click('[data-desk="stage:camada"]'); await t.ok('camadas', pg.isVisible('.flat svg'));
  await pg.click('[data-desk="stage:fachada"]'); await t.ok('fachadas', (await t.texto('.walls')).includes('66 blocos de janela'));
  await pg.click('[data-desk="stage:camada"]'); await pg.click('[data-layer="3"]'); await pg.waitForTimeout(100);
  const em = (x, y) => pg.evaluate(([x, y]) => { const s = document.querySelector('svg.grade'), p = s.createSVGPoint(); p.x = (x - .5) * CEL; p.y = (y - .5) * CEL; const q = p.matrixTransform(s.getScreenCTM()); return [q.x, q.y]; }, [x, y]);
  await pg.mouse.move(...await em(1, 1)); await t.ok('mouse mostra a posição e o que há ali', (await t.texto('[data-pos]')).includes('x1, y1') && (await t.texto('[data-pos]')).includes('parede'));
  await pg.mouse.click(...await em(6, 13)); await pg.mouse.click(...await em(13, 18)); await t.ok('marca uma área', (await t.texto('.posicao')).includes('x6 a 13, y13 a 18') && (await t.texto('.posicao')).includes('8 × 6'));
  await pg.click('[data-grade="usar"]'); await t.ok('a posição vai para o pedido', await pg.inputValue('#pedido') === '(x6 a 13, y13 a 18, camada 3) ');
  await pg.keyboard.type('mais uma janela de 8 x 6'); await pg.click('[data-act="ajustar"]'); await pg.click('.modelo.principal'); await pg.waitForSelector('.hist');
  await t.ok('a IA recebe na contagem dela, e o histórico mostra o pedido', await pg.evaluate(() => window.__calls.at(-1).vars.pedido === '(x=5 a x=12, y=12 a y=17, camada z=2) mais uma janela de 8 x 6' && lastVersion('futaba').note.modelo === 'gemini-helium') && (await t.texto('.hist q')).includes('x6 a 13'));
  await pg.fill('#pedido', 'me conta uma piada'); await pg.click('[data-act="ajustar"]'); await pg.click('.modelo.principal'); await pg.waitForSelector('.ask .msg');
  await t.ok('pedido que falhou fica anotado', pg.evaluate(() => lastVersion('futaba').falhas[0].motivo === 'fora_do_jogo')); await pg.click('[data-act="desfazer"]'); await pg.waitForTimeout(100);
  for (const aba of ['col', 'pin', 'mov', 'fab']) { await pg.click(`[data-desk="right:${aba}"]`); await t.ok('aba de material ' + aba, await pg.locator('.mats li').count() > 0); }
  await pg.click('.mt'); await t.ok('receita do material', pg.isVisible('.panel')); await pg.keyboard.press('Escape');
  await pg.fill('#pedido', 'telhado verde'); await pg.click('[data-act="ajustar"]'); await t.ok('escolha da IA no computador', pg.isVisible('.ask .modelo.reserva')); await pg.click('[data-act="desistir"]');
  await t.nova(); await t.ok('conferir antes de salvar', (await t.texto()).includes('Em conferência')); await pg.click('[data-act="salvar"]'); await pg.waitForSelector('.steps');
  await pg.setViewportSize({ width: 1024, height: 700 }); await pg.waitForTimeout(200);
  await pg.fill('#pedido', 'telhado verde'); await pg.click('[data-act="ajustar"]'); await t.ok('botões da IA cabem numa janela pequena', pg.evaluate(() => { const r = document.querySelector('.stage').getBoundingClientRect(); return [...document.querySelectorAll('.modelo')].every(m => m.getBoundingClientRect().right <= r.right); }));
  await t.ok('cabe numa janela pequena', pg.evaluate(() => document.documentElement.scrollHeight <= innerHeight));
});

await parte('testar-ia', { width: 390, height: 844 }, async t => {
  const { pg } = t;
  await t.ok('conta comum não vê a página', !(await t.texto()).includes('Testar IA'));
  await t.ir('prova'); await t.ok('nem pelo endereço', (await t.texto()).includes('Minhas construções'));
  await pg.evaluate(() => { const d = JSON.parse(localStorage.getItem('fakedb')); d['allow/eu@exemplo.com'].admin = true; localStorage.setItem('fakedb', JSON.stringify(d)); });
  await t.ir('home'); await pg.reload(); await pg.waitForSelector('text=Testar IA'); await pg.click('text=Testar IA'); await pg.waitForSelector('.placar');
  await pg.evaluate(async () => {
    const raw = baseRaw('futaba');
    provaGap = 0; window.__boaIA = { futaba: toAI(normalize(raw), raw), outro: toParts([await provaFoto('prova/outro-jogo.jpg')])[0].contents };
  });
  await pg.click('[data-prova="tudo:"]'); await pg.waitForFunction(() => !prova.caso && document.querySelectorAll('.pontos').length === CASOS.length, null, { timeout: 30000 });
  const erradas = await pg.locator('.pontos .nao').allInnerTexts();
  await t.ok('resposta boa passa em todos os casos' + (erradas.length ? ' (' + erradas + ')' : ''), !erradas.length);
  await pg.evaluate(() => { marcarFiel('futaba', true); reload(); render(); }); await pg.click('[data-prova="ex:"]');
  const comEx = async caso => { await pg.click(`[data-prova="caso:${caso}"]`); await pg.waitForFunction(() => !prova.caso); return pg.evaluate(() => (window.__calls.at(-1).vars.exemplos || []).length); };
  await t.ok('com exemplos: ajuda nos outros casos, mas não cola no próprio', await comEx('piscina') === 1 && await comEx('futaba') === 0 && (await t.texto('.placar')).includes('Principal com exemplos'));
  await pg.evaluate(() => { resetBase('futaba'); reload(); render(); }); await pg.waitForTimeout(100);
  await t.ok('não cria construção', !Object.keys(await t.banco()).some(k => k.includes('/obras/')));
  /* o caso do Helium: sem foto nenhuma, a IA inventa uma casa */
  await pg.evaluate(() => { window.__boaIA = null; }); await pg.click('[data-prova="caso:vazio"]'); await pg.waitForFunction(() => !prova.caso);
  await t.ok('IA que inventa casa sem foto é reprovada', (await t.texto('.caso')).includes('0 de 3'));
  await pg.evaluate(() => { window.__fail = 'quota'; }); await pg.click('[data-prova="tudo:"]'); await pg.waitForSelector('.msg');
  await t.ok('sem cota: para e avisa, sem reprovar', (await t.texto('.msg')).includes('limite gratuito'));
});

/* cola ou solta uma foto de verdade, como o navegador faz */
const entregar = (pg, tipo) => pg.evaluate(async tipo => {
  const f = new File([await (await fetch('assets/futaba.jpg')).blob()], 'print.jpg', { type: 'image/jpeg' }), dt = new DataTransfer(); dt.items.add(f);
  if (tipo === 'paste') return document.dispatchEvent(new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true }));
  for (const t of ['dragenter', 'dragover', 'drop']) document.body.dispatchEvent(new DragEvent(t, { dataTransfer: dt, bubbles: true, cancelable: true }));
}, tipo);
await parte('colar-aprovar-copia', { width: 1440, height: 900 }, async t => {
  const { pg } = t, fotos = () => pg.locator('.thumbs img').count();
  await t.ir('nova'); await entregar(pg, 'paste'); await pg.waitForSelector('.thumbs img'); await entregar(pg, 'drop'); await pg.waitForFunction(() => document.querySelectorAll('.thumbs img').length === 2);
  await t.ok('colar e arrastar imagens', await fotos() === 2 && await pg.evaluate(() => !document.body.classList.contains('soltar')));
  await t.ir('home'); await t.ir('nova'); await pg.locator('.thumbs button').first().click(); await pg.click('[data-act="analisar"]'); await pg.click('.modelo.principal'); await pg.waitForSelector('[data-act="salvar"]');
  await t.ok('sem nada aprovado não manda exemplo', pg.evaluate(() => !window.__calls.at(-1).vars.exemplos));
  await pg.click('[data-act="fiel"][data-id="true"]'); await pg.click('[data-act="salvar"]'); await pg.waitForSelector('.steps'); await pg.reload(); await pg.waitForSelector('.steps');
  const id = await pg.evaluate(() => current().b.id);
  await t.ok('aprovação fica guardada', pg.evaluate(i => fiel(i) === true, id));
  await entregar(pg, 'paste'); await pg.waitForSelector('.escolha'); await t.ok('colar na construção vira ideia para o ajuste', pg.evaluate(() => escolha.imagens.length === 1)); await pg.click('[data-act="desistir"]');
  await t.ir('nova'); await pg.evaluate(() => { const c = document.createElement('canvas'); c.width = c.height = 50; c.getContext('2d').fillRect(0, 0, 50, 50); envio.items = [{ url: c.toDataURL('image/jpeg'), kind: 'foto' }]; render(); });
  await pg.click('[data-act="analisar"]'); await pg.click('.modelo.principal'); await pg.waitForSelector('[data-act="salvar"]');
  await t.ok('a aprovada vai de exemplo na próxima', pg.evaluate(() => { const e = window.__calls.at(-1).vars.exemplos; return e.length === 1 && e[0].contents.length > 1000 && JSON.parse(e[0].planta).volumes.length > 0 && Object.keys(e[0]).join() === 'mime_type,contents,planta'; }));
  await pg.click('[data-act="descartar"]'); await pg.click('[data-act="descartar"]'); await pg.waitForSelector(t.H);
  /* cópia: baixa, estraga, restaura */
  await pg.evaluate(i => Cloud.saveMarks({ [i + '_wally_craft']: true }), id); await pg.waitForTimeout(150);
  await t.ir('copia'); const [baixado] = await Promise.all([pg.waitForEvent('download'), pg.click('[data-act="baixar-copia"]')]); const arquivo = await baixado.path();
  await t.ok('baixa a cópia', /^Pokopia - copia .*\.json$/.test(baixado.suggestedFilename()));
  const nome = await pg.evaluate(i => { const n = rawOf(i).name; renameObra(i, 'Estragada'); dropObra('futaba'); reload(); return n; }, id);
  await pg.evaluate(i => { trashObra(i); dropObra(i); reload(); }, id); await pg.waitForTimeout(150);
  await t.ir('home'); await t.ir('copia'); await pg.setInputFiles('#copia', 'package.json'); await pg.waitForSelector('.msg'); await t.ok('recusa arquivo que não é cópia', (await t.texto('.msg')).includes('não é uma cópia'));
  await pg.setInputFiles('#copia', arquivo); await pg.waitForSelector('.lista'); await t.ok('mostra o que falta antes de mexer', await pg.locator('.lista input:checked').count() === 2 && !(await t.banco())['users/eu/obras/' + id]);
  await pg.click('[data-act="fechar-copia"]'); const [janela] = await Promise.all([pg.waitForEvent('filechooser'), pg.click('#copia')]);
  await pg.evaluate(() => render()); await janela.setFiles(arquivo); await pg.waitForSelector('.lista'); await t.ok('a tela mudar com a janela de arquivos aberta não perde o arquivo', pg.locator('.lista input:checked').count());
  await pg.click('[data-act="restaurar-copia"]'); await pg.waitForTimeout(200);
  await t.ok('restaura construção, fotos, progresso e a Futaba', pg.evaluate(([i, n]) => rawOf(i).name === n && fotos[i].length === 1 && checks[i + '_wally_craft'] && BUILDS.length === 2 && fiel(i) === true, [id, nome]));
  await pg.evaluate(i => { renameObra(i, 'Mudei'); reload(); }, id); await pg.waitForTimeout(150); await pg.setInputFiles('#copia', arquivo); await pg.waitForSelector('.lista'); await pg.locator('.lista label', { hasText: 'substituir' }).click(); await pg.click('[data-act="restaurar-copia"]');
  await t.ok('substituir a atual pede confirmação', (await t.texto()).includes('Toque de novo para substituir') && await pg.evaluate(i => rawOf(i).name === 'Mudei', id));
  await pg.click('[data-act="restaurar-copia"]'); await pg.reload(); await pg.waitForSelector('#copia', { state: 'attached' }); await t.ok('e depois volta a da cópia', pg.evaluate(([i, n]) => rawOf(i).name === n, [id, nome]));
});

await navegador.close(); servidor.close();
console.log(falhas ? `\n${falhas} ${falhas === 1 ? 'parte quebrou' : 'partes quebraram'}. Não publique antes de corrigir.` : '\nTodas as telas funcionando.');
process.exit(falhas ? 1 : 0);
