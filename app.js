(() => {
  const canvas = document.getElementById("wheel");
  const ctx = canvas.getContext("2d");
  const spinBtn = document.getElementById("spinBtn");
  const statusEl = document.getElementById("status");
  const modal = document.getElementById("modal");
  const prizeImg = document.getElementById("prizeImg");
  const prizeName = document.getElementById("prizeName");

  document.getElementById("title").textContent = SETTINGS.title;
  document.title = SETTINGS.title;

  const N = PRIZES.length;
  const ARC = (Math.PI * 2) / N;
  let rotation = 0;      // current wheel rotation (radians)
  let spinning = false;

  // HiDPI-sharp canvas
  const SIZE = 600;
  const dpr = window.devicePixelRatio || 1;
  canvas.width = SIZE * dpr;
  canvas.height = SIZE * dpr;
  ctx.scale(dpr, dpr);
  const C = SIZE / 2, R = SIZE / 2;

  // Load images (missing images just show text)
  const images = PRIZES.map(p => {
    if (!p.image) return null;
    const img = new Image();
    img.onload = draw;
    img.onerror = () => console.warn("Could not load image:", p.image);
    img.src = p.image;
    return img;
  });

  function draw() {
    ctx.clearRect(0, 0, SIZE, SIZE);
    for (let i = 0; i < N; i++) {
      // slice i starts at the top (-90°) and goes clockwise
      const start = rotation + i * ARC - Math.PI / 2;
      const end = start + ARC;

      ctx.beginPath();
      ctx.moveTo(C, C);
      ctx.arc(C, C, R, start, end);
      ctx.closePath();
      ctx.fillStyle = PRIZES[i].color || (i % 2 ? "#4cc9f0" : "#ffd166");
      ctx.fill();
      ctx.strokeStyle = "rgba(255,255,255,.8)";
      ctx.lineWidth = 3;
      ctx.stroke();

      // content of the slice, oriented outward
      ctx.save();
      ctx.translate(C, C);
      ctx.rotate(start + ARC / 2 + Math.PI / 2);

      const img = images[i];
      const imgSize = Math.min(R * 0.32, R * ARC * 0.55);
      if (img && img.complete && img.naturalWidth) {
        const ratio = img.naturalWidth / img.naturalHeight;
        const w = ratio >= 1 ? imgSize : imgSize * ratio;
        const h = ratio >= 1 ? imgSize / ratio : imgSize;
        ctx.drawImage(img, -w / 2, -R * 0.55 - h / 2, w, h);
      }

      ctx.fillStyle = "#1d1d45";
      ctx.font = `bold ${Math.max(14, Math.min(26, 160 / N + 6))}px system-ui, sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(PRIZES[i].label, 0, -R * 0.85, R * ARC * 0.8);
      ctx.restore();
    }
  }

  // Pick the winner first (respects weights), then rotate to it
  function pickWinner() {
    const weights = PRIZES.map(p => (p.weight ?? 1));
    const total = weights.reduce((a, b) => a + b, 0);
    let r = Math.random() * total;
    for (let i = 0; i < N; i++) {
      if ((r -= weights[i]) < 0) return i;
    }
    return N - 1;
  }

  const easeOut = t => 1 - Math.pow(1 - t, 4);
  const TWO_PI = Math.PI * 2;

  function spinsUsed() { return +localStorageGet("spinsUsed") || 0; }

  function spin() {
    if (spinning) return;
    if (SETTINGS.maxSpinsPerUser > 0 && spinsUsed() >= SETTINGS.maxSpinsPerUser) {
      statusEl.textContent = "You've used all your spins. Thanks for playing!";
      return;
    }

    spinning = true;
    spinBtn.disabled = true;
    statusEl.textContent = "Spinning…";

    const winner = pickWinner();
    // random spot inside the winning slice (not exactly on an edge)
    const offset = (0.15 + Math.random() * 0.7) * ARC;
    const target = (TWO_PI - (winner * ARC + offset)) % TWO_PI;
    const current = ((rotation % TWO_PI) + TWO_PI) % TWO_PI;
    const delta = ((target - current) + TWO_PI) % TWO_PI;

    const startRot = rotation;
    const totalRot = SETTINGS.minFullTurns * TWO_PI + delta;
    const startTime = performance.now();

    function frame(now) {
      const t = Math.min(1, (now - startTime) / SETTINGS.spinDurationMs);
      rotation = startRot + totalRot * easeOut(t);
      draw();
      if (t < 1) requestAnimationFrame(frame);
      else finish(winner);
    }
    requestAnimationFrame(frame);
  }

  function finish(i) {
    spinning = false;
    spinBtn.disabled = false;
    localStorageSet("spinsUsed", spinsUsed() + 1);

    const p = PRIZES[i];
    statusEl.textContent = `You got: ${p.label}`;
    prizeName.textContent = p.label;
    prizeImg.src = p.image || "";
    modal.classList.remove("hidden");
  }

  function localStorageGet(k) { try { return localStorage.getItem(k); } catch { return null; } }
  function localStorageSet(k, v) { try { localStorage.setItem(k, v); } catch {} }

  spinBtn.addEventListener("click", spin);
  document.getElementById("closeBtn").addEventListener("click", () => modal.classList.add("hidden"));
  modal.addEventListener("click", e => { if (e.target === modal) modal.classList.add("hidden"); });

  draw();
})();
