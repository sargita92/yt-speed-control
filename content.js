// YouTube Speed Control — content script
//
// Keeps the user's chosen playback speed, reapplying it whenever YouTube tries
// to reset it (switching videos, switching tabs, player recreation). Applies
// directly to <video>.playbackRate, breaking past the native 2x UI cap.

const STORAGE_KEY = "playbackRate";
const DEFAULT_RATE = 1.0;

let desiredRate = DEFAULT_RATE;
// Anti-loop flag: when we set playbackRate programmatically, the resulting
// "ratechange" event must be ignored so we don't reapply in a loop.
let applyingProgrammatically = false;

// Applies the desired speed to the current <video> element, if present.
function applyRate() {
  const video = document.querySelector("video");
  if (!video) return;
  if (video.playbackRate === desiredRate) return;
  applyingProgrammatically = true;
  video.playbackRate = desiredRate;
  // Release the flag on the next tick, after ratechange has fired.
  setTimeout(() => {
    applyingProgrammatically = false;
  }, 0);
}

// Attaches the ratechange listener to the video (idempotent via dataset flag).
function attachToVideo(video) {
  if (!video || video.dataset.ytscBound === "1") return;
  video.dataset.ytscBound = "1";
  video.addEventListener("ratechange", () => {
    if (applyingProgrammatically) return;
    // YouTube (or the user via the native menu) changed the speed — reapply.
    applyRate();
  });
  applyRate();
}

// Watches the DOM to reattach when YouTube recreates the <video> element.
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

// Loads the saved speed and starts.
function init() {
  chrome.storage.sync.get({ [STORAGE_KEY]: DEFAULT_RATE }, (result) => {
    desiredRate = result[STORAGE_KEY];
    // Attach (if not already) and ALWAYS reapply. On a fresh tab the <video>
    // may appear before this async read finishes; in that case the video is
    // already "bound" with the default rate, so we must force a reapply here
    // with the saved value now loaded.
    const video = document.querySelector("video");
    if (video) attachToVideo(video);
    applyRate();
  });

  observePlayer();

  // YouTube SPA navigation to another video.
  document.addEventListener("yt-navigate-finish", () => {
    const video = document.querySelector("video");
    if (video) attachToVideo(video);
    applyRate();
  });

  // Returning to the tab.
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) applyRate();
  });
}

// Messages from the popup to apply a new speed immediately.
chrome.runtime.onMessage.addListener((message) => {
  if (message && message.type === "SET_RATE") {
    desiredRate = message.rate;
    applyRate();
  }
});

// Stay in sync if the speed is changed in another tab.
chrome.storage.onChanged.addListener((changes, area) => {
  if (area === "sync" && changes[STORAGE_KEY]) {
    desiredRate = changes[STORAGE_KEY].newValue;
    applyRate();
  }
});

init();
