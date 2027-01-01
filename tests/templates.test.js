/* Confere os textos dos modelos sem internet: formato da resposta e marcações.
   O exemplo de imagens do Firebase usa uma escrita que só o servidor deles lê,
   então a parte de ENTRADA é conferida à parte, no console ("Run prompt test"). */
import fs from 'node:fs';
import assert from 'node:assert';
import { Dotprompt } from 'dotprompt';
import { CONFIG } from '../public/config.js';

const dp = new Dotprompt();

/* O servidor do Firebase recusa o modelo se o esquema não for OpenAPI completo
   ou se exigir um campo que não foi declarado. */
function conferir(s, onde) {
  assert.ok(['object', 'array', 'string', 'integer'].includes(s?.type), `${onde}: falta "type"`);
  if (s.type === 'array') conferir(s.items, `${onde}[]`);
  if (s.type !== 'object') return;
  for (const nome of s.required || []) assert.ok(nome in s.properties, `${onde}: "${nome}" é exigido e não existe`);
  for (const [nome, filho] of Object.entries(s.properties)) conferir(filho, `${onde}.${nome}`);
}
for (const id of ['pokopia-analisar-v1', 'pokopia-ajustar-v1', 'pokopia-analisar-lite-v1', 'pokopia-ajustar-lite-v1']) {
  const [, config, body] = /^---\n([\s\S]*?\n)---\n([\s\S]+)$/.exec(fs.readFileSync(`templates/${id}.prompt`, 'utf8').replace(/\r/g, ''));
  const front = config.replace(/input:[\s\S]*?(?=output:)/, '');
  const out = await dp.render('---\n' + front + '---\n' + body, { input: { catalogo: 'swim-ring = boia', pedido: 'telhado "verde"', planta: '{"nome":"Casa & cia"}' } });
  const s = out.output.schema;
  conferir(s, id);
  assert.equal(Object.keys(s.properties.construcao.properties).length, 19);
  /* na análise a planta vem inteira; no ajuste, só o que mudou */
  assert.equal((s.properties.construcao.required || []).length, id.includes('analisar') ? 19 : 0);
  assert.equal(out.model, id.includes('-lite-') ? CONFIG.modelos.reserva : CONFIG.modelos.principal, id + ': rode npm run templates');
  assert.equal(out.config.thinkingConfig.thinkingLevel, 'medium');
  assert.deepEqual(s.required, id.includes('analisar') ? ['recusa', 'inventario'] : ['recusa', 'inventario', 'construcao']);
  assert.ok(out.messages.some(m => m.content.some(p => (p.text || '').includes('swim-ring = boia'))), id + ': catálogo não entrou');
  assert.ok(s.properties.construcao.properties.comodos.items.properties.itens);
  assert.ok(out.messages.some(m => m.role === 'system') && out.messages.some(m => m.role === 'user'));
  if (id.includes('analisar')) {
    const pedido = async imagens => (await dp.render('---\n' + front + '---\n' + body, { input: { catalogo: '', imagens } })).messages.filter(m => m.role === 'user').flatMap(m => m.content).map(p => p.text || '').join('');
    const sem = await pedido(undefined), com = await pedido([{ mime_type: 'image/jpeg', contents: 'AAAA' }]);
    assert.ok(sem.includes('Nenhuma imagem foi enviada') && !sem.includes('Monte a planta'));
    assert.ok(com.includes('Monte a planta') && !com.includes('Nenhuma imagem'));
  }
  if (id.includes('ajustar')) {
    const text = out.messages.flatMap(m => m.content).map(p => p.text || '').join('');
    assert.ok(text.includes('{"nome":"Casa & cia"}') && text.includes('telhado "verde"'));
  }
  console.log('OK   ' + id);
}
