// The slide-level source register is large, so it is never part of the first
// page load. Views that need it call loadRegister(); the module is fetched
// once and cached (and the service worker keeps it for offline use).

let cached = null;
let pending = null;

export const registerIfLoaded = () => cached;

export function loadRegister() {
  if (cached) return Promise.resolve(cached);
  pending ??= import("../data/source-register.js")
    .then(module => (cached = module.register))
    .catch(error => {
      pending = null;
      throw error;
    });
  return pending;
}

// The full master register, including review fields the browser module omits.
// Only the SME review export needs this.
export async function loadMasterRegister() {
  const response = await fetch(new URL("../data/source-coverage-register.json", import.meta.url));
  if (!response.ok) throw Error("Could not load the master register (" + response.status + ").");
  return response.json();
}
