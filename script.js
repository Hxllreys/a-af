// --- CİHAZ / EKRAN TİPİ GÖSTERGESİ ---
const deviceBadge = document.getElementById("deviceBadge");

function updateDeviceBadge() {
  if (!deviceBadge) return;
  const w = window.innerWidth;
  if (w >= 1025) {
    deviceBadge.textContent = "Akıllı Tahta / Geniş Ekran Modu";
  } else if (w > 720) {
    deviceBadge.textContent = "Tablet Düzeni";
  } else {
    deviceBadge.textContent = "Mobil Düzen";
  }
}

updateDeviceBadge();
window.addEventListener("resize", updateDeviceBadge);

// --- SEKME GEÇİŞLERİ ---
const tabBtns = document.querySelectorAll(".tab-btn");
const slides = document.querySelectorAll(".slide");
let currentTab = 0;

function switchTab(index) {
  if (index < 0 || index >= slides.length) return;
  currentTab = index;
  tabBtns.forEach((btn, i) => btn.classList.toggle("active", i === index));
  slides.forEach((s, i) => s.classList.toggle("active", i === index));
  if (currentTab === 2) {
    renderScene();
  }
}

tabBtns.forEach((btn) => {
  btn.addEventListener("click", () => switchTab(Number(btn.dataset.tab)));
});

// Tam Ekran
document.getElementById("fullscreenBtn").addEventListener("click", () => {
  if (!document.fullscreenElement) {
    document.documentElement.requestFullscreen().catch(() => {});
  } else {
    document.exitFullscreen().catch(() => {});
  }
});

// --- TEST ETKİLEŞİMİ ---
document.querySelectorAll(".opt-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    const parent = btn.parentElement;
    parent.querySelectorAll(".opt-btn").forEach((b) => {
      b.classList.remove("correct", "wrong");
      if (b.dataset.correct === "true") b.classList.add("correct");
    });
    if (btn.dataset.correct !== "true") {
      btn.classList.add("wrong");
    }
  });
});

// --- 2 ATLI VS ÇEVGEN SİMÜLASYONU ---
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const keys = {};
let botEnabled = false;
let scoreRed = 0;
let scoreBlue = 0;
let goalBannerTimer = 0;
let goalText = "";
let lastFrameTime = performance.now();

const redHorse = { x: 220, y: 240, vx: 0, vy: 0, dir: 1, swing: 0 };
const blueHorse = { x: 780, y: 240, vx: 0, vy: 0, dir: -1, swing: 0 };
const ball = { x: 500, y: 240, vx: 0, vy: 0, r: 14 };

function createHorseImage(coatColor, riderColor, accentColor) {
  const svg = `
  <svg xmlns="http://www.w3.org/2000/svg" width="120" height="96" viewBox="0 0 120 96">
    <ellipse cx="58" cy="84" rx="34" ry="7" fill="rgba(0,0,0,0.65)"/>
    <path d="M35 62 L26 82 M45 64 L42 84 M72 62 L78 83 M82 60 L92 80" stroke="#e4e4e7" stroke-width="5" stroke-linecap="round"/>
    <path d="M26 44 Q10 42 12 64 Q18 58 28 54" fill="#a1a1aa"/>
    <ellipse cx="58" cy="52" rx="30" ry="16" fill="${coatColor}" stroke="#ffffff" stroke-width="2.5"/>
    <path d="M78 46 L94 24 L108 32 L100 42 L86 54 Z" fill="${coatColor}" stroke="#ffffff" stroke-width="2.5"/>
    <path d="M78 42 Q84 28 93 23" stroke="#ffffff" stroke-width="4" stroke-linecap="round"/>
    <rect x="49" y="22" width="18" height="24" rx="6" fill="${riderColor}" stroke="#ffffff" stroke-width="2"/>
    <circle cx="58" cy="14" r="8" fill="#f4f4f5" stroke="#09090b" stroke-width="1.5"/>
    <path d="M49 12 Q58 2 67 12 Z" fill="${accentColor}" stroke="#09090b" stroke-width="1.5"/>
  </svg>`;
  const img = new Image();
  img.onload = () => {
    if (currentTab === 2) renderScene();
  };
  img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  return img;
}

const redHorseImg = createHorseImage("#7f1d1d", "#ef4444", "#ffffff");
const blueHorseImg = createHorseImage("#1e3a8a", "#60a5fa", "#ffffff");

function resetPositions() {
  redHorse.x = 220; redHorse.y = 240; redHorse.vx = 0; redHorse.vy = 0; redHorse.dir = 1;
  blueHorse.x = 780; blueHorse.y = 240; blueHorse.vx = 0; blueHorse.vy = 0; blueHorse.dir = -1;
  ball.x = 500; ball.y = 240; ball.vx = 0; ball.vy = 0;
}

function swingMallet(horse) {
  horse.swing = 10;
  const hitX = horse.x + horse.dir * 38;
  const hitY = horse.y + 10;
  const dx = ball.x - hitX;
  const dy = ball.y - hitY;
  const dist = Math.hypot(dx, dy);
  if (dist < 66) {
    const angle = Math.atan2(dy, dx);
    ball.vx = Math.cos(angle) * 9.5 + horse.dir * 3.2;
    ball.vy = Math.sin(angle) * 9.5;
  }
}

window.addEventListener("keydown", (e) => {
  keys[e.code] = true;
  if (currentTab === 2) {
    if (["Space", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.code)) {
      e.preventDefault();
    }
    if (e.code === "Space") swingMallet(redHorse);
    if (e.code === "Enter") swingMallet(blueHorse);
  } else {
    if (e.code === "ArrowRight") switchTab(currentTab + 1);
    if (e.code === "ArrowLeft") switchTab(currentTab - 1);
  }
});

window.addEventListener("keyup", (e) => {
  keys[e.code] = false;
});

document.querySelectorAll("[data-key]").forEach((btn) => {
  const k = btn.dataset.key;
  const press = (e) => { e.preventDefault(); keys[k] = true; };
  const release = (e) => { e.preventDefault(); keys[k] = false; };
  btn.addEventListener("mousedown", press);
  btn.addEventListener("mouseup", release);
  btn.addEventListener("mouseleave", release);
  btn.addEventListener("touchstart", press);
  btn.addEventListener("touchend", release);
});

document.querySelectorAll("[data-shoot]").forEach((btn) => {
  const action = (e) => {
    e.preventDefault();
    if (btn.dataset.shoot === "red") swingMallet(redHorse);
    else swingMallet(blueHorse);
  };
  btn.addEventListener("mousedown", action);
  btn.addEventListener("touchstart", action);
});

document.getElementById("toggleBotBtn").addEventListener("click", (e) => {
  botEnabled = !botEnabled;
  e.target.textContent = `Bot Rakip: ${botEnabled ? "AÇIK" : "KAPALI"}`;
});

document.getElementById("resetMatchBtn").addEventListener("click", () => {
  scoreRed = 0;
  scoreBlue = 0;
  document.getElementById("scoreRed").textContent = "0";
  document.getElementById("scoreBlue").textContent = "0";
  resetPositions();
  renderScene();
});

function updateSimulation(dt) {
  const step = Math.min(dt, 0.05) * 60;
  const accel = 0.34 * step;
  const maxSpeed = 5.2;
  const friction = Math.pow(0.89, step);

  if (keys["KeyW"]) redHorse.vy -= accel;
  if (keys["KeyS"]) redHorse.vy += accel;
  if (keys["KeyA"]) { redHorse.vx -= accel; redHorse.dir = -1; }
  if (keys["KeyD"]) { redHorse.vx += accel; redHorse.dir = 1; }

  if (botEnabled) {
    const targetX = ball.x + 35;
    const targetY = ball.y;
    const dx = targetX - blueHorse.x;
    const dy = targetY - blueHorse.y;
    const d = Math.hypot(dx, dy);
    if (d > 10) {
      blueHorse.vx += (dx / d) * 0.25 * step;
      blueHorse.vy += (dy / d) * 0.25 * step;
      blueHorse.dir = dx < 0 ? -1 : 1;
    }
    if (Math.hypot(ball.x - blueHorse.x, ball.y - blueHorse.y) < 58 && blueHorse.swing === 0) {
      blueHorse.dir = -1;
      swingMallet(blueHorse);
    }
  } else {
    if (keys["ArrowUp"]) blueHorse.vy -= accel;
    if (keys["ArrowDown"]) blueHorse.vy += accel;
    if (keys["ArrowLeft"]) { blueHorse.vx -= accel; blueHorse.dir = -1; }
    if (keys["ArrowRight"]) { blueHorse.vx += accel; blueHorse.dir = 1; }
  }

  [redHorse, blueHorse].forEach((h) => {
    const speed = Math.hypot(h.vx, h.vy);
    if (speed > maxSpeed) {
      h.vx = (h.vx / speed) * maxSpeed;
      h.vy = (h.vy / speed) * maxSpeed;
    }
    h.vx *= friction;
    h.vy *= friction;
    h.x += h.vx * step;
    h.y += h.vy * step;
    h.x = Math.max(65, Math.min(canvas.width - 65, h.x));
    h.y = Math.max(55, Math.min(canvas.height - 55, h.y));
    if (h.swing > 0) h.swing = Math.max(0, h.swing - step);

    const dist = Math.hypot(ball.x - h.x, ball.y - h.y);
    if (dist < 40) {
      const ang = Math.atan2(ball.y - h.y, ball.x - h.x);
      ball.vx += Math.cos(ang) * 0.9 * step;
      ball.vy += Math.sin(ang) * 0.9 * step;
    }
  });

  const ballFriction = Math.pow(0.962, step);
  ball.vx *= ballFriction;
  ball.vy *= ballFriction;
  ball.x += ball.vx * step;
  ball.y += ball.vy * step;

  if (ball.y < 30) { ball.y = 30; ball.vy *= -0.8; }
  if (ball.y > canvas.height - 30) { ball.y = canvas.height - 30; ball.vy *= -0.8; }

  const inGoalMouth = ball.y > 165 && ball.y < 315;

  if (ball.x < 42) {
    if (inGoalMouth) {
      scoreBlue++;
      document.getElementById("scoreBlue").textContent = scoreBlue;
      goalText = "GÖK ATLI GOL ATTI";
      goalBannerTimer = 90;
      resetPositions();
    } else {
      ball.x = 42;
      ball.vx *= -0.8;
    }
  }

  if (ball.x > canvas.width - 42) {
    if (inGoalMouth) {
      scoreRed++;
      document.getElementById("scoreRed").textContent = scoreRed;
      goalText = "KIZIL ATLI GOL ATTI";
      goalBannerTimer = 90;
      resetPositions();
    } else {
      ball.x = canvas.width - 42;
      ball.vx *= -0.8;
    }
  }

  if (goalBannerTimer > 0) goalBannerTimer = Math.max(0, goalBannerTimer - step);
}

function drawField() {
  ctx.fillStyle = "#111317";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.strokeStyle = "rgba(255, 255, 255, 0.08)";
  ctx.lineWidth = 1.5;
  for (let x = 0; x < canvas.width; x += 50) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, canvas.height); ctx.stroke();
  }
  for (let y = 0; y < canvas.height; y += 50) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(canvas.width, y); ctx.stroke();
  }

  ctx.strokeStyle = "rgba(255, 255, 255, 0.75)";
  ctx.lineWidth = 4;
  ctx.strokeRect(40, 20, canvas.width - 80, canvas.height - 40);

  ctx.beginPath();
  ctx.moveTo(canvas.width / 2, 20);
  ctx.lineTo(canvas.width / 2, canvas.height - 20);
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(canvas.width / 2, canvas.height / 2, 70, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = "rgba(96, 165, 250, 0.25)";
  ctx.fillRect(6, 165, 34, 150);
  ctx.strokeStyle = "#60a5fa";
  ctx.lineWidth = 4;
  ctx.strokeRect(6, 165, 34, 150);

  ctx.fillStyle = "rgba(248, 113, 113, 0.25)";
  ctx.fillRect(canvas.width - 40, 165, 34, 150);
  ctx.strokeStyle = "#f87171";
  ctx.lineWidth = 4;
  ctx.strokeRect(canvas.width - 40, 165, 34, 150);
}

function drawHorse(horse, img) {
  ctx.save();
  ctx.translate(horse.x, horse.y);
  ctx.scale(horse.dir, 1);

  ctx.save();
  const angle = horse.swing > 0 ? -0.9 : 0.35;
  ctx.rotate(angle);
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(8, -8);
  ctx.lineTo(36, 36);
  ctx.lineTo(48, 34);
  ctx.stroke();
  ctx.restore();

  if (img.complete && img.naturalWidth > 0) {
    ctx.drawImage(img, -64, -54, 128, 102);
  }
  ctx.restore();
}

function drawBall() {
  ctx.save();
  ctx.shadowColor = "rgba(255, 255, 255, 0.9)";
  ctx.shadowBlur = 18;
  ctx.beginPath();
  ctx.arc(ball.x, ball.y, ball.r, 0, Math.PI * 2);
  ctx.fillStyle = "#ffffff";
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = "#09090b";
  ctx.stroke();
  ctx.restore();
}

function renderScene() {
  drawField();
  drawBall();
  drawHorse(redHorse, redHorseImg);
  drawHorse(blueHorse, blueHorseImg);

  if (goalBannerTimer > 0) {
    ctx.fillStyle = "rgba(5, 5, 6, 0.92)";
    ctx.fillRect(240, 195, 520, 80);
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 3;
    ctx.strokeRect(240, 195, 520, 80);
    ctx.fillStyle = "#ffffff";
    ctx.font = "700 28px -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(goalText, canvas.width / 2, 244);
  }
}

function gameLoop(now) {
  const dt = (now - lastFrameTime) / 1000;
  lastFrameTime = now;
  if (currentTab === 2) {
    updateSimulation(dt);
    renderScene();
  }
  requestAnimationFrame(gameLoop);
}

renderScene();
requestAnimationFrame(gameLoop);
