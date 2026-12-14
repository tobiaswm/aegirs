//  Hlésey 
// Paste hieronder de versleutelde tekst uit hlesey.html (tussen de aanhalingstekens)
// #region Versleutelde data
const HLESEY_DATA = "H5uvF2jDG4v/2ho1bZhbLWAgR7ubf70uElh8TgPbQ4JS8dsM/ihr6DyWJMvfKsajrnGFNDbj9N0+IIZhNwEK0Qddfz1F9xOl8BMl67y0ywmeqXNTpnXVeyy/kMofmunK7FgGTCLFvpX3YCa3JAYPOwMnsbYvWwbeDjrEJdwAcKiJCKjKgXn9bNQKXEiZZ6dKkJ3k4N2iMo1gmFNjmOOX7hs3NuA8pXyWhasJ5RwHbsljGQwDHLNzKOTUawFqR1LN4+nWlEBFI6pSGGqQ85P1MtkxJwZRcojHMEDlfHSaKIeMbBuUNI5apWnoMsm6sXMwSB5VACxSThJoKyGJfqLm7H3i386cWlzgk9324ULbR44u/fCLoBbVc3hdiJMExnL5EnKM5UonbfbpoYddQfN/kPtR/C38/w3Kw8eUd1C4xuv+2p8bitp7vmpexTyVQfuMPJ8XuiiZnAQnKLaAyjzmFp7Hc3Tec1hU2JfsvSOLGJ11q2YDjuKj1KLHximm+ejVaPQz0muypIC7xA18+g85Xe0b25xnfRJ8+2ZNR84=";
// #endregion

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
      window.location.href = "hlesey.html";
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