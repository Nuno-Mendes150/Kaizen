# Hunter Assistant — protótipo inicial

Este é um protótipo web instalável (PWA), pensado para ser testado num Android.

## O que já funciona
- Interface de assistente.
- Comandos escritos sem Internet depois de a aplicação ter sido carregada e guardada em cache.
- Resposta por voz através da síntese de voz do navegador, se existir uma voz instalada.
- Reconhecimento de voz através da API do navegador quando suportada e online.
- Horas, data, cálculos simples e notas locais.
- Indicador de ligação e cache offline da aplicação.

## Limitações importantes
Este protótipo **ainda não é um assistente completo nem tem reconhecimento de voz offline**. O reconhecimento de voz do navegador pode depender de serviços online e varia conforme o navegador/dispositivo. Para voz realmente offline, controlo mais profundo do Android e IA local, a próxima etapa deve ser uma aplicação Android nativa em Kotlin, integrando um motor offline como Vosk e, se o telefone suportar, um modelo de linguagem local.

## Testar diretamente no Android
1. Extrai o ZIP no telefone.
2. Para teste local, abre `index.html` num navegador. Algumas funções PWA, como o service worker, exigem HTTPS ou localhost; abrir o ficheiro diretamente não ativa o modo instalável/offline completo.
3. Para ter o modo PWA completo, publica os ficheiros num repositório GitHub e ativa GitHub Pages.
4. Abre o endereço HTTPS do GitHub Pages no Chrome Android e escolhe o menu ⋮ > Adicionar ao ecrã inicial / Instalar aplicação.
5. Abre uma vez com Internet para carregar os ficheiros. Depois testa o modo avião para confirmar as funções locais.

## Publicar pelo telefone no GitHub
1. Entra em https://github.com e cria uma conta, se ainda não tiveres.
2. Cria um repositório público chamado `hunter-assistant`.
3. Carrega os ficheiros desta pasta para a raiz do repositório (`index.html`, `style.css`, `app.js`, `manifest.webmanifest`, `sw.js` e `README.md`).
4. No repositório, abre Settings > Pages.
5. Em Build and deployment, escolhe Deploy from a branch, seleciona `main` e `/ (root)`, e guarda.
6. Aguarda a publicação. O GitHub mostrará o endereço do site.
7. Abre esse endereço HTTPS no Chrome Android e instala/adiciona ao ecrã inicial.

## Segurança
Não coloques palavras-passe, chaves privadas ou tokens de serviços de IA no JavaScript público. Para ligar uma IA online será necessário um servidor/backend seguro ou um serviço com autenticação apropriada.
