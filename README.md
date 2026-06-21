# YouTube Speed Control

Extensão para Edge/Chrome que controla a velocidade dos vídeos do YouTube.

## O que ela resolve

- **Persistência:** a velocidade escolhida é **global e permanente** — vale para
  todos os vídeos, sempre. Não se perde ao trocar de aba, trocar de vídeo ou
  reabrir o navegador.
- **Acima de 2x:** fura o limite de 2x da interface do YouTube aplicando a
  velocidade direto no player. Vai até 4x pelo slider, ou qualquer valor exato
  (até 16x) pelo campo numérico.

> Acima de ~4x o YouTube costuma mutar o áudio, mas o vídeo continua acelerando.

## Instalação (modo desenvolvedor)

Funciona igual no Edge e no Chrome (ambos Chromium).

1. Abra a página de extensões:
   - **Chrome:** `chrome://extensions`
   - **Edge:** `edge://extensions`
2. Ative o **Modo do desenvolvedor** (canto da tela).
3. Clique em **Carregar sem compactação** (Edge) / **Load unpacked** (Chrome).
4. Selecione esta pasta (`yt_speed_plugin`).
5. Fixe a extensão na barra para acesso rápido (opcional).

## Uso

1. Abra um vídeo no YouTube.
2. Clique no ícone da extensão.
3. Ajuste pelo **slider** (0.25x–4x), pelos **presets** (1x / 1.5x / 2x) ou
   digite um **valor exato** no campo.

A velocidade é aplicada na hora e mantida automaticamente em todos os vídeos.

## Estrutura

| Arquivo         | Função                                                    |
| --------------- | --------------------------------------------------------- |
| `manifest.json` | Configuração da extensão (Manifest V3).                   |
| `content.js`    | Aplica e reaplica a velocidade no player do YouTube.      |
| `popup.html`    | Interface do popup.                                       |
| `popup.js`      | Lê/salva a velocidade e avisa a aba ativa.                |

Sem dependências, sem build. JavaScript puro.
