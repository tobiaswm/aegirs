// AEgir login
// ===== Code invullen op de homepage → door naar de Hlésey-pagina =====
const hleseyForm  = document.getElementById("hlesey-form");
const hleseyInput = document.getElementById("hlesey-code");
const hleseyError = document.getElementById("hlesey-error");

hleseyForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  hleseyInput.disabled = true;
  try {
    await decryptHlesey(hleseyInput.value);          // throws if the code is wrong
    try { sessionStorage.setItem("hleseyCode", hleseyInput.value); } catch (err) {}
    window.location.href = "/hlesey";
  } catch (err) {
    hleseyError.hidden = false;
    hleseyForm.classList.remove("shake");
    void hleseyForm.offsetWidth;
    hleseyForm.classList.add("shake");
    hleseyInput.disabled = false;
    hleseyInput.select();
  }
});