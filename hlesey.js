// AEgir login
const SECRET_CODE = "medemens";   // dit is de code (hoofdletters maken niet uit)

const form    = document.getElementById("login-form");
const input   = document.getElementById("login-code");
const error   = document.getElementById("login-error");
const login   = document.getElementById("login");
const hlesey  = document.getElementById("hlesey");
const navLink = document.getElementById("nav-login");
const logout  = document.getElementById("logout");

function unlock(scroll) {
  login.hidden = true;
  hlesey.hidden = false;
  navLink.textContent = "Hlesey";
  navLink.setAttribute("href", "#hlesey");
  try { sessionStorage.setItem("hlesey", "open"); } catch (e) {}
  if (scroll) hlesey.scrollIntoView({ behavior: "smooth" });
}

function lock() {
  hlesey.hidden = true;
  login.hidden = false;
  navLink.textContent = "Ægir login";
  navLink.setAttribute("href", "#login");
  try { sessionStorage.removeItem("hlesey"); } catch (e) {}
  login.scrollIntoView({ behavior: "smooth" });
}

form.addEventListener("submit", (e) => {
  e.preventDefault();
  if (input.value.trim().toLowerCase() === SECRET_CODE.toLowerCase()) {
    error.hidden = true;
    input.value = "";
    unlock(true);
  } else {
    error.hidden = false;
    form.classList.remove("shake");
    void form.offsetWidth;            // restart animatie
    form.classList.add("shake");
    input.select();
  }
});

logout.addEventListener("click", lock);

// blijft open 
try {
  if (sessionStorage.getItem("hlesey") === "open") unlock(false);
} catch (e) {}