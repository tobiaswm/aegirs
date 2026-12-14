// Intro pop-up: verschijnt bij het eerste bezoek en bij verversen (zie het script in de head van index.html)
(() => {
  const root = document.documentElement;
  if (!root.classList.contains("intro-open")) return;

  const intro = document.getElementById("intro");

  // de site achter de pop-up is niet te bedienen zolang hij open is
  const behind = [...document.body.children].filter((el) => el !== intro && el.id !== "bee");
  behind.forEach((el) => { el.inert = true; });
  intro.focus();

  function enter() {
    document.removeEventListener("keydown", onKey);
    try { sessionStorage.setItem("introSeen", "1"); } catch (e) {}
    behind.forEach((el) => { el.inert = false; });
    intro.classList.add("intro-closing");
    setTimeout(() => root.classList.remove("intro-open"), 500);   // zelfde tijd als de fade in style.css
  }

  function onKey(e) {
    if (e.key !== "Enter" && e.key !== "Escape") return;
    e.preventDefault();
    enter();
  }

  document.addEventListener("keydown", onKey);
  document.getElementById("intro-enter").addEventListener("click", enter, { once: true });
})();
