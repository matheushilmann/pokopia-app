/* Valores públicos (podem ficar no repositório). Nada secreto entra aqui. */
export const CONFIG = {
  // chave de SITE do reCAPTCHA Enterprise (App Check). É pública; a secreta nunca é usada no app.
  recaptchaSiteKey: '6LdtNVUuAAAAACpCK4o4AfjIlSMSm3kkyxz7kc5O',
  /* Modelos do Gemini. É aqui que se troca: depois rode `npm run templates` e publique.
     Para experimentar um modelo novo sem mexer no site, escreva o nome dele em `teste`
     e compare em "Testar IA". Vazio = nenhum em teste. */
  modelos: { principal: 'gemini-helium', reserva: 'gemini-3.5-flash-lite', teste: '' },
  templateAnalisar: 'pokopia-analisar-v1',
  templateAjustar: 'pokopia-ajustar-v1',
  // modelo reserva: usado quando o principal está sem cota ou sobrecarregado
  templateAnalisarLite: 'pokopia-analisar-lite-v1',
  templateAjustarLite: 'pokopia-ajustar-lite-v1',
  templateAnalisarTeste: 'pokopia-analisar-teste',
  templateAjustarTeste: 'pokopia-ajustar-teste'
};
