/* Testa as regras no emulador do Firestore: npm run test:rules (precisa de Java 25+) */
import fs from 'node:fs';
import { initializeTestEnvironment, assertSucceeds, assertFails } from '@firebase/rules-unit-testing';
import { doc, getDoc, getDocs, setDoc, updateDoc, deleteDoc, deleteField, collection, serverTimestamp, writeBatch } from 'firebase/firestore';

const env = await initializeTestEnvironment({
  projectId: 'demo-pokopia',
  firestore: { rules: fs.readFileSync('firestore.rules', 'utf8') }
});
await env.clearFirestore();
await env.withSecurityRulesDisabled(async c => {
  for (const e of ['ana@exemplo.com', 'bia@exemplo.com', 'naoverificado@exemplo.com'])
    await setDoc(doc(c.firestore(), 'allow', e), { ok: true });
});

const as = (uid, email, verified = true) =>
  env.authenticatedContext(uid, { email, email_verified: verified }).firestore();
const ana = as('ana', 'ana@exemplo.com'), bia = as('bia', 'bia@exemplo.com');
const fora = as('zed', 'estranho@exemplo.com'), semVerificar = as('nv', 'naoverificado@exemplo.com', false);
const anon = env.unauthenticatedContext().firestore();

const obra = (extra = {}) => ({ draft: true, fotos: 1, versions: ['{}'], updatedAt: serverTimestamp(), ...extra });
const foto = 'data:image/jpeg;base64,AAAA';
const O = (db, uid = 'ana', id = 'obraabc123') => doc(db, 'users', uid, 'obras', id);
const F = (db, n = '0', uid = 'ana') => doc(db, 'users', uid, 'obras', 'obraabc123', 'fotos', n);
const P = (db, uid = 'ana') => doc(db, 'users', uid, 'estado', 'progresso');

const marcas = n => Object.fromEntries(Array.from({ length: n }, (_, i) => ['m' + i, true]));
const casos = [
  ['sem login não lê', () => assertFails(getDoc(P(anon)))],
  ['sem login não escreve', () => assertFails(setDoc(O(anon), obra()))],
  ['fora da lista não lê', () => assertFails(getDoc(P(fora, 'zed')))],
  ['fora da lista não escreve', () => assertFails(setDoc(O(fora, 'zed'), obra()))],
  ['e-mail não verificado não entra', () => assertFails(setDoc(O(semVerificar, 'nv'), obra()))],
  ['vê se o próprio e-mail está na lista', () => assertSucceeds(getDoc(doc(ana, 'allow', 'ana@exemplo.com')))],
  ['não vê o e-mail dos outros', () => assertFails(getDoc(doc(ana, 'allow', 'bia@exemplo.com')))],
  ['não lista os e-mails', () => assertFails(getDocs(collection(ana, 'allow')))],
  ['ninguém se adiciona à lista', () => assertFails(setDoc(doc(fora, 'allow', 'estranho@exemplo.com'), { ok: true }))],
  ['guarda o progresso', () => assertSucceeds(setDoc(P(ana), { marcas: { a: true } }, { merge: true }))],
  ['progresso com muitas marcas', () => assertSucceeds(setDoc(P(ana), { marcas: marcas(4000) }))],
  ['progresso tem limite de marcas', () => assertFails(setDoc(P(ana), { marcas: marcas(9001) }))],
  ['progresso sem campo extra', () => assertFails(setDoc(P(ana), { marcas: {}, x: 1 }))],
  ['outra pessoa não lê o progresso', () => assertFails(getDoc(P(bia)))],
  ['outra pessoa não escreve', () => assertFails(setDoc(O(bia), obra()))],
  ['cria construção', () => assertSucceeds(setDoc(O(ana), obra()))],
  ['ajuste da Futaba', () => assertSucceeds(setDoc(O(ana, 'ana', 'futaba'), obra({ draft: false })))],
  ['lista as próprias construções', () => assertSucceeds(getDocs(collection(ana, 'users', 'ana', 'obras')))],
  ['id inválido', () => assertFails(setDoc(O(ana, 'ana', 'qualquer'), obra()))],
  ['campo extra', () => assertFails(setDoc(O(ana), obra({ x: 1 })))],
  ['versões demais', () => assertFails(setDoc(O(ana), obra({ versions: Array(16).fill('{}') })))],
  ['fotos demais', () => assertFails(setDoc(O(ana), obra({ fotos: 7 })))],
  ['data inventada', () => assertFails(setDoc(O(ana), obra({ updatedAt: new Date(0) })))],
  ['manda para Excluídas', () => assertSucceeds(updateDoc(O(ana), { deletedAt: serverTimestamp(), updatedAt: serverTimestamp() }))],
  ['data de exclusão inventada', () => assertFails(updateDoc(O(ana), { deletedAt: new Date(0), updatedAt: serverTimestamp() }))],
  ['outra pessoa não exclui', () => assertFails(updateDoc(O(bia), { deletedAt: serverTimestamp(), updatedAt: serverTimestamp() }))],
  ['outra pessoa não restaura', () => assertFails(updateDoc(O(bia), { deletedAt: deleteField(), updatedAt: serverTimestamp() }))],
  ['restaura', () => assertSucceeds(updateDoc(O(ana), { deletedAt: deleteField(), updatedAt: serverTimestamp() }))],
  ['guarda foto', () => assertSucceeds(setDoc(F(ana), { data: foto }))],
  ['foto grande demais', () => assertFails(setDoc(F(ana), { data: foto + 'A'.repeat(260000) }))],
  ['só JPEG', () => assertFails(setDoc(F(ana), { data: 'data:text/html;base64,AAAA' }))],
  ['no máximo 6 fotos', () => assertFails(setDoc(F(ana, '6'), { data: foto }))],
  ['outra pessoa não vê a foto', () => assertFails(getDoc(F(bia)))],
  ['coleção desconhecida', () => assertFails(setDoc(doc(ana, 'outra', 'x'), { a: 1 }))],
  ['apaga de vez: construção, 6 fotos e progresso juntos', () => {
    const b = writeBatch(ana);
    for (let i = 0; i < 6; i++) b.delete(F(ana, String(i)));
    b.delete(O(ana));
    b.set(P(ana), { marcas: { m0: deleteField(), m1: deleteField() } }, { merge: true });
    return assertSucceeds(b.commit());
  }],
  ['cria de novo', () => assertSucceeds(setDoc(O(ana), obra()))],
  ['apaga a própria foto', () => assertSucceeds(deleteDoc(F(ana)))],
  ['apaga a própria construção', () => assertSucceeds(deleteDoc(O(ana)))]
];
let falhas = 0;
for (const [nome, rodar] of casos) {
  try { await rodar(); console.log('OK   ' + nome); }
  catch (e) { falhas++; console.log('FALHA ' + nome + ' — ' + e.message); }
}
await env.cleanup();
process.exit(falhas ? 1 : 0);
