// YouTube Speed Control — content script
//
// Mantém a velocidade de reprodução escolhida pelo usuário, reaplicando-a
// sempre que o YouTube tenta resetá-la (troca de vídeo, troca de aba,
// recriação do player). Aplica diretamente em <video>.playbackRate, furando
// o limite de 2x da interface nativa.

const STORAGE_KEY = "playbackRate";
const DEFAULT_RATE = 1.0;

let desiredRate = DEFAULT_RATE;
// Flag anti-loop: quando setamos playbackRate por código, o evento
// "ratechange" resultante deve ser ignorado para não reaplicar em laço.
let applyingProgrammatically = false;

// Aplica a velocidade desejada no elemento <video> atual, se existir.
function applyRate() {
  const video = document.querySelector("video");
  if (!video) return;
  if (video.playbackRate === desiredRate) return;
  applyingProgrammatically = true;
  video.playbackRate = desiredRate;
  // Libera a flag no próximo tick, após o ratechange disparar.
  setTimeout(() => {
    applyingProgrammatically = false;
  }, 0);
}

// Anexa o listener de ratechange ao vídeo (idempotente via dataset flag).
function attachToVideo(video) {
  if (!video || video.dataset.ytscBound === "1") return;
  video.dataset.ytscBound = "1";
  video.addEventListener("ratechange", () => {
    if (applyingProgrammatically) return;
    // YouTube (ou o usuário pelo menu nativo) mudou a velocidade — reaplica.
    applyRate();
  });
  applyRate();
}

// Observa o DOM para reanexar quando o YouTube recria o elemento <video>.
function observePlayer() {
  const observer = new MutationObserver(() => {
    const video = document.querySelector("video");
    if (video) attachToVideo(video);
  });
  observer.observe(document.documentElement, {
    childList: true,
    subtree: true,
  });
}

// Carrega a velocidade salva e inicia.
function init() {
  chrome.storage.sync.get({ [STORAGE_KEY]: DEFAULT_RATE }, (result) => {
    desiredRate = result[STORAGE_KEY];
    // Anexa (se ainda não anexou) e SEMPRE reaplica. Numa aba nova o <video>
    // pode aparecer antes desta leitura assíncrona terminar; nesse caso o
    // vídeo já está "bound" com a velocidade padrão, então precisamos forçar
    // a reaplicação aqui com o valor salvo já carregado.
    const video = document.querySelector("video");
    if (video) attachToVideo(video);
    applyRate();
  });

  observePlayer();

  // Navegação SPA do YouTube para outro vídeo.
  document.addEventListener("yt-navigate-finish", () => {
    const video = document.querySelector("video");
    if (video) attachToVideo(video);
    applyRate();
  });

  // Retorno de aba.
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) applyRate();
  });
}

// Mensagens do popup para aplicar uma nova velocidade imediatamente.
chrome.runtime.onMessage.addListener((message) => {
  if (message && message.type === "SET_RATE") {
    desiredRate = message.rate;
    applyRate();
  }
});

// Mantém em sincronia se a velocidade for alterada em outra aba.
chrome.storage.onChanged.addListener((changes, area) => {
  if (area === "sync" && changes[STORAGE_KEY]) {
    desiredRate = changes[STORAGE_KEY].newValue;
    applyRate();
  }
});

init();
