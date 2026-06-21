// YouTube Speed Control — popup
//
// Lê/escreve a velocidade em chrome.storage.sync e avisa a aba ativa do
// YouTube para aplicar imediatamente.

const STORAGE_KEY = "playbackRate";
const DEFAULT_RATE = 1.0;
const MIN_RATE = 0.1;
const MAX_RATE = 16;

const slider = document.getElementById("slider");
const exact = document.getElementById("exact");
const display = document.getElementById("display");
const presetButtons = document.querySelectorAll(".presets button");

// Garante um número válido dentro dos limites; retorna null se inválido.
function clampRate(value) {
  const rate = Number(value);
  if (!Number.isFinite(rate)) return null;
  return Math.min(MAX_RATE, Math.max(MIN_RATE, rate));
}

// Atualiza todos os controles da UI para refletir a velocidade dada.
function renderControls(rate) {
  display.textContent = rate.toFixed(2);
  exact.value = rate;
  // O slider só vai até 4x; valores maiores ficam fixados no máximo dele.
  slider.value = Math.min(Number(slider.max), rate);
}

// Salva a velocidade e manda aplicar na aba ativa.
function setRate(rate) {
  const clamped = clampRate(rate);
  if (clamped === null) return;
  renderControls(clamped);
  chrome.storage.sync.set({ [STORAGE_KEY]: clamped });

  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    const tab = tabs[0];
    if (!tab || !tab.id) return;
    chrome.tabs.sendMessage(
      tab.id,
      { type: "SET_RATE", rate: clamped },
      // Ignora erro quando a aba ativa não é YouTube (sem content script).
      () => void chrome.runtime.lastError
    );
  });
}

// Carrega o valor salvo ao abrir o popup.
chrome.storage.sync.get({ [STORAGE_KEY]: DEFAULT_RATE }, (result) => {
  renderControls(clampRate(result[STORAGE_KEY]) ?? DEFAULT_RATE);
});

slider.addEventListener("input", () => setRate(slider.value));
exact.addEventListener("input", () => setRate(exact.value));
presetButtons.forEach((btn) =>
  btn.addEventListener("click", () => setRate(btn.dataset.rate))
);
