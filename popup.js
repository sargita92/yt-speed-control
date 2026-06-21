// YouTube Speed Control — popup
//
// Reads/writes the speed in chrome.storage.sync and tells the active YouTube
// tab to apply it immediately.

const STORAGE_KEY = "playbackRate";
const DEFAULT_RATE = 1.0;
const MIN_RATE = 0.1;
const MAX_RATE = 16;

const slider = document.getElementById("slider");
const exact = document.getElementById("exact");
const display = document.getElementById("display");
const presetButtons = document.querySelectorAll(".presets button");

// Ensures a valid number within bounds; returns null if invalid.
function clampRate(value) {
  const rate = Number(value);
  if (!Number.isFinite(rate)) return null;
  return Math.min(MAX_RATE, Math.max(MIN_RATE, rate));
}

// Updates all UI controls to reflect the given speed.
function renderControls(rate) {
  display.textContent = rate.toFixed(2);
  exact.value = rate;
  // The slider only goes up to 4x; larger values are pinned to its max.
  slider.value = Math.min(Number(slider.max), rate);
}

// Saves the speed and tells the active tab to apply it.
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
      // Ignore the error when the active tab isn't YouTube (no content script).
      () => void chrome.runtime.lastError
    );
  });
}

// Loads the saved value when the popup opens.
chrome.storage.sync.get({ [STORAGE_KEY]: DEFAULT_RATE }, (result) => {
  renderControls(clampRate(result[STORAGE_KEY]) ?? DEFAULT_RATE);
});

slider.addEventListener("input", () => setRate(slider.value));
exact.addEventListener("input", () => setRate(exact.value));
presetButtons.forEach((btn) =>
  btn.addEventListener("click", () => setRate(btn.dataset.rate))
);
