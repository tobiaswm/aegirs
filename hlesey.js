//  Hlésey 
// Paste hieronder de versleutelde tekst uit hlesey.html (tussen de aanhalingstekens)
const HLESEY_DATA = "BRGG2ZuU+9JBZHXPQqWagrmtNAR9O9bA3j8KDwubq/sutb5m3V+rvxA1+PHKUPjYClSXb+Wi8LJshV0DrJGxjFm9QjccW/d2wSTEkedw7/ffwx+LTLfmIvjTuQw9E/mck9vjDuykNJJmns42crxRB3OwSv253t+yKYBRi2oX1j2MMdlrb+BKdYbjHXCtJguJGdJHLc6xNQ00QnJwr69f3J2qtmBE6aoN0NCeaJlQ2zMfPG3FeBUZ148oxKu+qACka85imf0OYCIOec+z1jLTs//pkOOwqwDQHPVXVETmx8u4x+oc119bfw4to32KemIAON1IYaggdQkUGFSRAKh8L9L7jmPFYk1a2ZzaVJey64kthf3az8yUU7MTKvMkhDpR+mOLpQ==//u4MUtp6NZckV6DjKCoXmhh8zp9xh7eEMzq";
//  Ontsleutelen  
async function decryptHlesey(code) {
  const bytes = Uint8Array.from(atob(HLESEY_DATA.trim()), (ch) => ch.charCodeAt(0));
  const baseKey = await crypto.subtle.importKey(
    "raw", new TextEncoder().encode(code.trim().toLowerCase()), "PBKDF2", false, ["deriveKey"]
  );
  const key = await crypto.subtle.deriveKey(
    { name: "PBKDF2", salt: bytes.slice(0, 16), iterations: 600000, hash: "SHA-256" },
    baseKey, { name: "AES-GCM", length: 256 }, false, ["decrypt"]
  );
  const plain = await crypto.subtle.decrypt({ name: "AES-GCM", iv: bytes.slice(16, 28) }, key, bytes.slice(28));
  return new TextDecoder().decode(plain);
}


// Homepage
const hleseyForm = document.getElementById("hlesey-form");

if (hleseyForm) {
  const hleseyInput = document.getElementById("hlesey-code");
  const hleseyError = document.getElementById("hlesey-error");

  hleseyForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    hleseyInput.disabled = true;
    try {
      await decryptHlesey(hleseyInput.value);          
      try { sessionStorage.setItem("hleseyCode", hleseyInput.value); } catch (err) {}
      window.location.href = "/hlesey";
    } catch (err) {
      console.log("Hlésey:", err);                     
      hleseyError.hidden = false;
      hleseyForm.classList.remove("shake");
      void hleseyForm.offsetWidth;
      hleseyForm.classList.add("shake");
      hleseyInput.disabled = false;
      hleseyInput.select();
    }
  });
}


//  Hlésey-pagina: inhoud tonen, of terug naar de homepage 
const hleseyContent = document.getElementById("hlesey-content");

if (hleseyContent && !hleseyForm) {
  (async () => {
    let code = null;
    try { code = sessionStorage.getItem("hleseyCode"); } catch (e) {}
    try {
      if (!code) throw new Error("geen code");
      hleseyContent.innerHTML = await decryptHlesey(code);
      document.body.style.visibility = "visible";
    } catch (e) {
      window.location.replace("/");
    }
  })();

  const leave = document.getElementById("hlesey-leave");
  if (leave) leave.addEventListener("click", () => {
    try { sessionStorage.removeItem("hleseyCode"); } catch (e) {}
  });
}