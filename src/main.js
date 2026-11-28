// Entry point loaded by index.html as <script type="module">.

import { start } from "./app.js";

start();

// Offline support. Service workers need http(s); skip quietly elsewhere.
if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("sw.js").catch(error => console.warn("Offline cache unavailable:", error.message));
  });
}
