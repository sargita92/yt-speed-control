# YouTube Speed Plugin — Design

**Data:** 2026-06-21

## Objetivo

Extensão de navegador (Edge/Chrome) para controlar a velocidade de reprodução
de vídeos do YouTube, resolvendo duas dores:

1. **Persistência:** a velocidade escolhida não pode ser perdida ao trocar de aba
   ou de vídeo. Deve ser **global e permanente** — vale para todos os vídeos,
   sempre, até o usuário mudar (incluindo após fechar e reabrir o navegador).
2. **Acima de 2x:** furar o limite de 2x imposto pela interface do YouTube,
   aplicando `playbackRate` diretamente no elemento `<video>`.

## Plataforma

- Manifest V3. Edge e Chrome são ambos Chromium, então uma única extensão roda
  nos dois sem código específico por navegador.
- Sem backend, sem build step, sem dependências externas. JavaScript puro.

## Componentes

### 1. `manifest.json`
- Manifest V3.
- Permissão: `storage`.
- Content script injetado em `https://*.youtube.com/*`, rodando em `document_idle`.
- Declara o popup (`action.default_popup`).

### 2. `content.js` (núcleo da lógica)
Responsável por aplicar e **manter** a velocidade no elemento `<video>`.

- Ao carregar: lê a velocidade salva de `chrome.storage.sync` (padrão `1.0`) e
  aplica no vídeo atual.
- **Reaplica** a velocidade quando:
  - `ratechange` dispara (YouTube ou usuário mexeu na velocidade nativa);
  - `yt-navigate-finish` dispara (navegação SPA para outro vídeo);
  - `visibilitychange` volta a ficar visível (retorno de aba);
  - o elemento `<video>` é recriado (detectado por `MutationObserver` leve no
    container do player).
- Escuta mensagens do popup (`chrome.runtime.onMessage`) para aplicar uma nova
  velocidade imediatamente, sem recarregar a página.
- Guard anti-loop: ao setar `playbackRate` programaticamente, ignora o
  `ratechange` resultante para não entrar em laço.

### 3. `popup.html` + `popup.js`
- **Slider** de `0.25x` a `4x`, passo `0.25`.
- **Campo numérico** para digitar qualquer valor exato (ex: `2.75`), permitindo
  ultrapassar o slider quando desejado.
- Botões de preset rápido: `1x`, `1.5x`, `2x` (atalho de conveniência; baixo custo).
- Exibe a velocidade atual.
- Ao mudar: salva em `chrome.storage.sync` e envia mensagem para a aba ativa do
  YouTube aplicar na hora.

## Fluxo de dados

```
popup (slider/campo/preset)
   │  salva
   ▼
chrome.storage.sync  ──── sincroniza entre dispositivos do usuário
   │  lê
   ▼
content.js  ── aplica em <video>.playbackRate
   ▲
   └── reaplica em: ratechange / yt-navigate-finish / visibilitychange / recriação do vídeo
```

## Casos de borda

- **Trocar de vídeo (SPA):** reaplicado via `yt-navigate-finish`.
- **Trocar de aba e voltar:** reaplicado via `visibilitychange`.
- **Nova aba do YouTube:** content script roda em cada aba, lê o mesmo valor salvo.
- **YouTube recria o player:** `MutationObserver` reanexa os listeners e reaplica.
- **Áudio acima de ~4x:** o YouTube tende a mutar o áudio; o vídeo ainda acelera.
  Comportamento esperado, documentado no popup se necessário.
- **Estado inicial sem valor salvo:** padrão `1.0x`.

## Testes

Validação manual (não há backend para teste automatizado):

1. Abrir um vídeo, definir `2.5x` no popup → vídeo acelera além de 2x.
2. Trocar de aba e voltar → velocidade mantida.
3. Ir para o próximo vídeo → velocidade mantida.
4. Abrir uma nova aba do YouTube → velocidade aplicada automaticamente.
5. Fechar e reabrir o navegador → velocidade mantida (persistência).
6. Digitar `2.75` no campo numérico → valor exato aplicado.

## Fora de escopo (YAGNI)

- Atalhos de teclado, overlay sobre o vídeo, velocidade por vídeo/canal.
- Suporte a outros sites de vídeo além do YouTube.
- Build tooling / frameworks.
