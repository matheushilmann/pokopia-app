# Construções no Pokopia

App para celular que transforma fotos e vídeos do Pokémon Pokopia em plantas de construção, com lista de materiais e passo a passo.

## O que faz

- Monta a planta a partir de imagens do jogo, usando o Gemini
- Aceita ajustes por texto, como trocar cores ou acrescentar janelas
- Mostra materiais, como fabricar cada item, plantas por camada e móveis
- Login com Google, restrito às contas liberadas
- Guarda construções e progresso na conta
- Construções excluídas podem ser restauradas por 30 dias
- Construções aprovadas ("Ficou fiel à foto?") servem de exemplo para a IA
- Cópia de segurança: baixa e restaura tudo num arquivo
- Página "Testar IA", só para administradores, que compara modelos com casos fixos

## Tecnologias

HTML, CSS e JavaScript sem framework; Firebase (Hosting, Authentication, Firestore, App Check e AI Logic); esbuild.

## Desenvolvimento

Requer Node.js 24.12 ou mais novo.

```
npm install
npm test             # confere os modelos da IA e abre as telas num navegador de verdade (Chrome ou Edge)
npm run build        # monta public/vendor/firebase.js
npm run test:rules   # testa as regras do banco (requer Java 25)
```

O GitHub Actions roda os testes a cada envio.

Publicação, em um projeto Firebase já configurado:

```
npx firebase deploy --only "hosting,firestore:rules" --project SEU-ID
npx firebase deploy --only "ailogic:templates" --project SEU-ID   # instruções da IA
```

Os testes rodam antes de publicar o site. Se uma tela quebrar, a publicação para.

## Estrutura

| Caminho | Conteúdo |
|---|---|
| `public/` | o app |
| `public/js/catalog.js` | itens, blocos e cores |
| `public/js/data.js` | construções que já vêm no app |
| `src/firebase.js` | funções do Firebase usadas pelo app |
| `templates/` | instruções da IA, geradas por `npm run templates` |
| `firestore.rules` | quem pode ler e gravar no banco |
| `tests/` | testes |

## Aviso

Projeto de fã, sem vínculo com a Nintendo ou a The Pokémon Company. Pokémon Pokopia e suas imagens pertencem aos respectivos donos.
