const bee = document.getElementById("bee");

// attributen van de bij
const SPEED = 0.06;        // snelheid
const BOB_HEIGHT = 4;      // hoeveel hij op en neer beweegt
const TURN_SPEED = 0.2;   // hoe snel hij draait
const WADDLE_ANGLE = 12;   // hoeveel graden hij heen en weer kantelt
const WADDLE_SPEED = 0.25; // hoe snel het waggelen gaat

let mouseX = window.innerWidth / 2;
let mouseY = window.innerHeight / 2;
let x = mouseX;
let y = mouseY;
let angle = 0;
let time = 0;
let waddleTime = 0;

document.addEventListener("mousemove", (e) => {
  mouseX = e.clientX;
  mouseY = e.clientY;
});

function animate() {
  const dx = mouseX - x; // bij blijft weg van je muis zelf
  const dy = mouseY - y;

  // Gaat geleidelijk naar je muis toe
  x += dx * SPEED;
  y += dy * SPEED;

  // kijkt naar de muis zelf
  const lookX = mouseX - x;
  const lookY = mouseY - y;
  if (Math.hypot(lookX, lookY) > 5) {
    // +90 omdat de png naar boven kijkt
    const target = Math.atan2(lookY, lookX) * 180 / Math.PI + 90;
    const diff = (((target - angle) % 360) + 540) % 360 - 180;
    angle += diff * TURN_SPEED;
  }

  // waggelen is sterker als hij ver weg is, rustig als hij er is
  const distance = Math.hypot(dx, dy);
  const moving = Math.min(distance / 100, 1);
  waddleTime += WADDLE_SPEED;
  const waddle = Math.sin(waddleTime) * WADDLE_ANGLE * moving;

  // Glijd animatie
  time += 0.1;
  const bob = Math.sin(time) * BOB_HEIGHT;

  const half = bee.offsetWidth / 2;
  bee.style.transform =
    `translate(${x - half}px, ${y - half + bob}px) rotate(${angle + waddle}deg)`;

  drawTrail(x, y + bob, angle);

  requestAnimationFrame(animate);
}

// vliegspoor: een dun stippellijntje achter de bij dat langzaam vervaagt
const TRAIL_TIME = 900;      // hoe lang (ms) het spoor blijft staan
const TRAIL_WIDTH = 2;       // dikte van de lijn
const TRAIL_COLOR = "122, 69, 8";   // bruin, als r, g, b

const trailCanvas = document.createElement("canvas");
trailCanvas.style.cssText = "position: fixed; inset: 0; pointer-events: none; z-index: 99;";
const trail = trailCanvas.getContext("2d");
const trailPoints = [];
let trailOn = false;

function sizeTrail() {
  const ratio = window.devicePixelRatio || 1;
  trailCanvas.width = window.innerWidth * ratio;
  trailCanvas.height = window.innerHeight * ratio;
  trail.setTransform(ratio, 0, 0, ratio, 0, 0);
}

// alleen als de bij zichtbaar is (dus niet op telefoons of met 'minder beweging')
if (getComputedStyle(bee).display !== "none") {
  trailOn = true;
  document.body.appendChild(trailCanvas);
  sizeTrail();
  window.addEventListener("resize", sizeTrail);
}

function drawTrail(beeX, beeY, beeAngle) {
  if (!trailOn) return;
  const now = performance.now();

  // het spoor begint bij het achterlijf, niet in het midden van de bij
  const heading = (beeAngle - 90) * Math.PI / 180;
  const tailX = beeX - Math.cos(heading) * 14;
  const tailY = beeY - Math.sin(heading) * 14;
  const last = trailPoints[trailPoints.length - 1];
  if (!last || Math.hypot(tailX - last.x, tailY - last.y) > 2) {
    trailPoints.push({ x: tailX, y: tailY, t: now });
  }
  while (trailPoints.length && now - trailPoints[0].t > TRAIL_TIME) trailPoints.shift();

  trail.clearRect(0, 0, window.innerWidth, window.innerHeight);
  trail.lineWidth = TRAIL_WIDTH;
  trail.lineCap = "round";
  trail.setLineDash([4, 6]);
  let travelled = 0;
  for (let i = 1; i < trailPoints.length; i++) {
    const a = trailPoints[i - 1];
    const b = trailPoints[i];
    const fade = 1 - (now - b.t) / TRAIL_TIME;          // nieuw = donker, oud = weg
    trail.strokeStyle = `rgba(${TRAIL_COLOR}, ${0.55 * fade})`;
    trail.lineDashOffset = -travelled;                  // stippels lopen door over de stukjes
    trail.beginPath();
    trail.moveTo(a.x, a.y);
    trail.lineTo(b.x, b.y);
    trail.stroke();
    travelled += Math.hypot(b.x - a.x, b.y - a.y);
  }
}

animate();

// URL zooi
document.querySelectorAll('a[href^="#"]').forEach((link) => {
  link.addEventListener("click", (e) => {
    const target = document.querySelector(link.getAttribute("href"));
    if (!target) return;
    e.preventDefault();                     
    target.scrollIntoView({ behavior: "smooth" });
  });
});

if (window.location.hash) {
  // eerst zelf naar de section springen, want zonder # doet de browser dat niet meer
  const section = document.getElementById(window.location.hash.slice(1));
  if (section) section.scrollIntoView({ behavior: "instant" });
  history.replaceState(null, "", window.location.pathname);
}

// aegirs.nl/index.html wordt gewoon aegirs.nl
if (window.location.protocol !== "file:" && window.location.pathname.endsWith("/index.html")) {
  history.replaceState(null, "", window.location.pathname.slice(0, -"index.html".length));
}

// op aegirs.nl geen .html in de links en de adresbalk (GitHub Pages snapt dat, een lokale server meestal niet)
if (window.location.hostname === "aegirs.nl") {
  document.querySelectorAll('a[href$=".html"]').forEach((link) => {
    if (link.hostname === window.location.hostname) link.href = link.href.slice(0, -".html".length);
  });
  if (window.location.pathname.endsWith(".html")) {
    history.replaceState(null, "", window.location.pathname.slice(0, -".html".length));
  }
}

// navigatie bar wordt kleiner als je naar beneden scrollt
const navBar = document.querySelector(".nav");
function updateNav() {
  navBar.classList.toggle("nav-small", window.scrollY > 40);
}
window.addEventListener("scroll", updateNav, { passive: true });
updateNav();
