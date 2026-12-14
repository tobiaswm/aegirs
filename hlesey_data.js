// Hlésey: versleutelde inhoud + ontsleutelen 
const HLESEY_DATA = "BRGG2ZuU+9JBZHXPQqWagrmtNAR9O9bA3j8KDwubq/sutb5m3V+rvxA1+PHKUPjYClSXb+Wi8LJshV0DrJGxjFm9QjccW/d2wSTEkedw7/ffwx+LTLfmIvjTuQw9E/mck9vjDuykNJJmns42crxRB3OwSv253t+yKYBRi2oX1j2MMdlrb+BKdYbjHXCtJguJGdJHLc6xNQ00QnJwr69f3J2qtmBE6aoN0NCeaJlQ2zMfPG3FeBUZ148oxKu+qACka85imf0OYCIOec+z1jLTs//pkOOwqwDQHPVXVETmx8u4x+oc119bfw4to32KemIAON1IYaggdQkUGFSRAKh8L9L7jmPFYk1a2ZzaVJey64kthf3az8yUU7MTKvMkhDpR+mOLpQ==//u4MUtp6NZckV6DjKCoXmhh8zp9xh7eEMzq";
// hierboven paste je je versleutelde key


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