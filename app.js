(() => {
  const canvas = document.getElementById("wheel");
  const ctx = canvas.getContext("2d");
  const spinBtn = document.getElementById("spinBtn");
  const statusEl = document.getElementById("status");
  const modal = document.getElementById("modal");
  const prizeImg = document.getElementById("prizeImg");
  const prizeName = document.getElementById("prizeName");

  document.getElementById("title").textContent = SETTINGS.title;
  document.getElementById("subtitle").textContent = SETTINGS.subtitle || "";
  document.title = SETTINGS.title;

  const N = PRIZES.length;
  const TWO_PI = Math.PI * 2;
  const ARC = TWO_PI / N;
  const oneLine = s => s.replace(/\n/g, " ");
  let rotation = 0;
  let spinning = false;
  let bulbPhase = 0;

  // HiDPI-sharp canvas
  const SIZE = 600;
  const dpr = window.devicePixelRatio || 1;
  canvas.width = SIZE * dpr;
  canvas.height = SIZE * dpr;
  ctx.scale(dpr, dpr);
  const C = SIZE / 2;
  const R_OUT = SIZE / 2;        // outer edge of gold rim
  const R = R_OUT * 0.86;        // edge of the coloured slices

  const images = PRIZES.map(p => {
    if (!p.image) return null;
    const img = new Image();
    img.onload = draw;
    img.onerror = () => console.warn("Could not load image:", p.image);
    img.src = p.image;
    return img;
  });

  // Slice i is CENTRED under the pointer when rotation = 0 (like the poster)
  const sliceStart = i => rotation + i * ARC - Math.PI / 2 - ARC / 2;

  function drawRim() {
    const g = ctx.createRadialGradient(C, C, R, C, C, R_OUT);
    g.addColorStop(0, "#8a5a00");
    g.addColorStop(0.25, "#ffd54a");
    g.addColorStop(0.55, "#fff1a8");
    g.addColorStop(0.8, "#e0a400");
    g.addColorStop(1, "#7a4a00");
    ctx.beginPath();
    ctx.arc(C, C, R_OUT, 0, TWO_PI);
    ctx.arc(C, C, R, 0, TWO_PI, true);
    ctx.fillStyle = g;
    ctx.fill();

    const n = SETTINGS.rimBulbs || 24;
    const rb = (R + R_OUT) / 2;
    for (let k = 0; k < n; k++) {
      const a = rotation + (k / n) * TWO_PI;
      const x = C + Math.cos(a) * rb, y = C + Math.sin(a) * rb;
      const on = spinning ? (k + bulbPhase) % 2 === 0 : true;
      // socket
      ctx.beginPath();
      ctx.arc(x, y, 9, 0, TWO_PI);
      ctx.fillStyle = "#8a5200";
      ctx.fill();
      // bulb
      ctx.save();
      ctx.shadowColor = on ? "rgba(255,255,200,1)" : "transparent";
      ctx.shadowBlur = on ? 14 : 0;
      const bg = ctx.createRadialGradient(x - 2, y - 2, 0, x, y, 7);
      bg.addColorStop(0, "#ffffff");
      bg.addColorStop(1, on ? "#ffe066" : "#b08a3a");
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.arc(x, y, 6.5, 0, TWO_PI);
      ctx.fill();
      ctx.restore();
    }
  }

  function draw() {
    ctx.clearRect(0, 0, SIZE, SIZE);
    for (let i = 0; i < N; i++) {
      const start = sliceStart(i);
      const end = start + ARC;

      // slice with a soft shine towards the rim
      ctx.beginPath();
      ctx.moveTo(C, C);
      ctx.arc(C, C, R, start, end);
      ctx.closePath();
      ctx.fillStyle = PRIZES[i].color;
      ctx.fill();
      const shine = ctx.createRadialGradient(C, C, R * 0.2, C, C, R);
      shine.addColorStop(0, "rgba(255,255,255,0)");
      shine.addColorStop(1, "rgba(255,255,255,.18)");
      ctx.fillStyle = shine;
      ctx.fill();
      ctx.strokeStyle = "rgba(255,255,255,.9)";
      ctx.lineWidth = 3;
      ctx.stroke();

      // image + label, upright relative to the outside edge
      ctx.save();
      ctx.translate(C, C);
      ctx.rotate(start + ARC / 2 + Math.PI / 2);

      const img = images[i];
      if (img && img.complete && img.naturalWidth) {
        const box = Math.min(R * 0.36, R * ARC * 0.6);
        const ratio = img.naturalWidth / img.naturalHeight;
        const w = ratio >= 1 ? box : box * ratio;
        const h = ratio >= 1 ? box / ratio : box;
        ctx.drawImage(img, -w / 2, -R * 0.5 - h / 2, w, h);
      }

      const lines = PRIZES[i].label.split("\n");
      const fs = Math.max(14, Math.min(26, 150 / N + 4));
      ctx.font = `900 ${fs}px system-ui, sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.lineJoin = "round";
      const top = -R * 0.83 + ((lines.length > 1) ? 0 : fs * 0.3);
      lines.forEach((line, j) => {
        const y = top + j * fs * 1.05;
        ctx.lineWidth = 5;
        ctx.strokeStyle = "#141a4a";
        ctx.strokeText(line, 0, y, R * ARC * 0.75);
        ctx.fillStyle = "#fff";
        ctx.fillText(line, 0, y, R * ARC * 0.75);
      });
      ctx.restore();
    }
    drawRim();
  }

  function pickWinner() {
    const weights = PRIZES.map(p => (p.weight ?? 1));
    const total = weights.reduce((a, b) => a + b, 0);
    let r = Math.random() * total;
    for (let i = 0; i < N; i++) if ((r -= weights[i]) < 0) return i;
    return N - 1;
  }

  const easeOut = t => 1 - Math.pow(1 - t, 4);
  const mod = (a, m) => ((a % m) + m) % m;
  const spinsUsed = () => +storeGet("spinsUsed") || 0;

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
    // land somewhere inside the winning slice (never exactly on a line)
    const offset = (Math.random() - 0.5) * ARC * 0.7;
    const target = mod(-(winner * ARC + offset), TWO_PI);
    const delta = mod(target - mod(rotation, TWO_PI), TWO_PI);

    const startRot = rotation;
    const totalRot = SETTINGS.minFullTurns * TWO_PI + delta;
    const startTime = performance.now();

    function frame(now) {
      const t = Math.min(1, (now - startTime) / SETTINGS.spinDurationMs);
      rotation = startRot + totalRot * easeOut(t);
      bulbPhase = Math.floor(now / 120);
      draw();
      if (t < 1) requestAnimationFrame(frame);
      else finish(winner);
    }
    requestAnimationFrame(frame);
  }

  function finish(i) {
    spinning = false;
    spinBtn.disabled = false;
    draw();
    storeSet("spinsUsed", spinsUsed() + 1);
    const p = PRIZES[i];
    statusEl.textContent = `You won: ${oneLine(p.label)}`;
    prizeName.textContent = oneLine(p.label);
    prizeImg.src = p.image || "";
    modal.classList.remove("hidden");
  }

  function storeGet(k) { try { return localStorage.getItem(k); } catch { return null; } }
  function storeSet(k, v) { try { localStorage.setItem(k, v); } catch {} }

  spinBtn.addEventListener("click", spin);
  document.getElementById("closeBtn").addEventListener("click", () => modal.classList.add("hidden"));
  modal.addEventListener("click", e => { if (e.target === modal) modal.classList.add("hidden"); });

  draw();
})();
