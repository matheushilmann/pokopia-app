/* Confere os textos dos modelos sem internet: formato da resposta e marcações.
   O exemplo de imagens do Firebase usa uma escrita que só o servidor deles lê,
   então a parte de ENTRADA é conferida à parte, no console ("Run prompt test"). */
import fs from 'node:fs';
import assert from 'node:assert';
import { Dotprompt } from 'dotprompt';

const dp = new Dotprompt();
for (const id of ['pokopia-analisar-v1', 'pokopia-ajustar-v1']) {
  const front = fs.readFileSync(`templates/${id}.configuracao.txt`, 'utf8').replace(/input:[\s\S]*?(?=output:)/, '');
  const body = fs.readFileSync(`templates/${id}.comando.txt`, 'utf8');
  const out = await dp.render(front + body, { input: { pedido: 'telhado "verde"', planta: '{"nome":"Casa & cia"}' } });
  const s = out.output.schema;
  assert.equal(out.model, 'gemini-3.8-flash');
  assert.deepEqual(s.required, ['recusa']);
  assert.ok(s.properties.construcao.properties.comodos.items.properties.itens);
  assert.ok(out.messages.some(m => m.role === 'system') && out.messages.some(m => m.role === 'user'));
  if (id.includes('ajustar')) {
    const text = out.messages.flatMap(m => m.content).map(p => p.text || '').join('');
    assert.ok(text.includes('{"nome":"Casa & cia"}') && text.includes('telhado "verde"'));
  }
  console.log('OK   ' + id);
}
