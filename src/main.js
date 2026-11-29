// Entry point loaded by index.html as <script type="module">.

import { start } from "./app.js";
import { startSync } from "./sync.js";
import { route } from "./router.js";

start();
// When signed in through the Worker, merge this browser's progress with the
// learner's account, then redraw the current screen with the merged copy.
startSync().then(synced => { if (synced) route(false); }).catch(() => {});

// Offline support. Service workers need http(s); skip quietly elsewhere.
if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("sw.js").catch(error => console.warn("Offline cache unavailable:", error.message));
  });
}
