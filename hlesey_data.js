// Hlésey: versleutelde inhoud + ontsleutelen 
const HLESEY_DATA = "IkGm2QZtSjkP0v3IIsp419aEiSlhlQbr6qplwcSzuCFbSRqC4nn184ktqj6eCamR0rfyHIktSyW10bHOqMjToUWdU4fcPY3UMMCCjA0gWsPPQr9r7B3sQBL5suAr//u4MUtp6NZckV6DjKCoXmhh8zp9xh7eEMzq";
// hierboven paste je alles


function normalizeCode(code) {
  return code.trim().toLowerCase();
}

async function decryptHlesey(code) {
  const bytes = Uint8Array.from(atob(HLESEY_DATA), (ch) => ch.charCodeAt(0));
  const salt = bytes.slice(0, 16);
  const iv = bytes.slice(16, 28);
  const data = bytes.slice(28);

  const baseKey = await crypto.subtle.importKey(
    "raw", new TextEncoder().encode(normalizeCode(code)), "PBKDF2", false, ["deriveKey"]
  );
  const key = await crypto.subtle.deriveKey(
    { name: "PBKDF2", salt, iterations: 600000, hash: "SHA-256" },
    baseKey, { name: "AES-GCM", length: 256 }, false, ["decrypt"]
  );
  const plain = await crypto.subtle.decrypt({ name: "AES-GCM", iv }, key, data);
  return new TextDecoder().decode(plain);
}