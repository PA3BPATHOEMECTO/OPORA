(() => {
  const canvas = document.getElementById('living-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let width = 0;
  let height = 0;
  let dpr = 1;
  let time = 0;
  let pointerX = 0.5;
  let pointerY = 0.35;
  let targetX = 0.5;
  let targetY = 0.35;
  let isPaused = false;
  let calmBoost = 0;
  const ripples = [];

  const motes = Array.from({ length: 34 }, (_, i) => ({
    x: (i * 0.293) % 1,
    y: (i * 0.618) % 1,
    r: 1.1 + (i % 3) * 0.75,
    vx: (i % 2 === 0 ? 1 : -1) * (0.00004 + (i % 5) * 0.000012),
    vy: -0.00006 - (i % 4) * 0.000015,
    phase: i * 0.9
  }));

  const palettes = {
    light: {
      base: '#F4F2ED',
      orbs: [
        { r: 205, g: 221, b: 213, a: 0.65, radius: 0.54, speed: 0.00045, phase: 0.0 },
        { r: 235, g: 221, b: 203, a: 0.60, radius: 0.50, speed: 0.00037, phase: 2.1 },
        { r: 218, g: 225, b: 217, a: 0.52, radius: 0.58, speed: 0.00031, phase: 4.2 }
      ],
      cursorGlow: 'rgba(138, 98, 64, 0.075)',
      ribbon: 'rgba(36, 71, 59, 0.065)',
      astrolabe: 'rgba(138, 98, 64, 0.08)',
      mote: 'rgba(36, 71, 59, 0.22)',
      ripple: 'rgba(36, 71, 59, 0.14)'
    },
    dark: {
      base: '#111110',
      orbs: [
        { r: 30, g: 49, b: 42, a: 0.62, radius: 0.55, speed: 0.00042, phase: 0.4 },
        { r: 48, g: 38, b: 29, a: 0.55, radius: 0.50, speed: 0.00034, phase: 2.5 },
        { r: 26, g: 35, b: 33, a: 0.52, radius: 0.60, speed: 0.00028, phase: 4.6 }
      ],
      cursorGlow: 'rgba(201, 164, 126, 0.08)',
      ribbon: 'rgba(124, 168, 150, 0.065)',
      astrolabe: 'rgba(201, 164, 126, 0.085)',
      mote: 'rgba(201, 164, 126, 0.25)',
      ripple: 'rgba(124, 168, 150, 0.16)'
    }
  };

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  window.addEventListener('resize', resize, { passive: true });
  window.addEventListener('pointermove', (e) => {
    targetX = e.clientX / Math.max(width, 1);
    targetY = e.clientY / Math.max(height, 1);
  }, { passive: true });

  window.addEventListener('pointerdown', (e) => {
    if (ripples.length > 5) ripples.shift();
    ripples.push({
      x: e.clientX,
      y: e.clientY,
      born: performance.now()
    });
  }, { passive: true });

  document.addEventListener('visibilitychange', () => {
    isPaused = document.hidden;
  });

  window.setLivingCanvasCalm = (active) => {
    calmBoost = active ? 1 : 0;
  };

  function render(now) {
    if (!isPaused) {
      time += 16;
      pointerX += (targetX - pointerX) * 0.045;
      pointerY += (targetY - pointerY) * 0.045;

      const theme = document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
      const pal = palettes[theme];

      ctx.fillStyle = pal.base;
      ctx.fillRect(0, 0, width, height);

      const maxDim = Math.max(width, height);

      // 1. Органические световые поля
      pal.orbs.forEach((orb, idx) => {
        const t = time * orb.speed + orb.phase;
        const driftX = Math.sin(t) * 0.20 + Math.cos(t * 0.65) * 0.09 + (pointerX - 0.5) * (0.09 + idx * 0.03);
        const driftY = Math.cos(t * 0.85) * 0.18 + Math.sin(t * 0.55) * 0.08 + (pointerY - 0.5) * (0.09 + idx * 0.03);

        const cx = width * (0.5 + driftX);
        const cy = height * (0.45 + driftY);
        const breathe = 1 + Math.sin(time * 0.0014 + idx) * (0.05 + calmBoost * 0.08);
        const r = maxDim * orb.radius * breathe;

        const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
        grad.addColorStop(0, `rgba(${orb.r}, ${orb.g}, ${orb.b}, ${orb.a})`);
        grad.addColorStop(0.55, `rgba(${orb.r}, ${orb.g}, ${orb.b}, ${orb.a * 0.38})`);
        grad.addColorStop(1, `rgba(${orb.r}, ${orb.g}, ${orb.b}, 0)`);

        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, width, height);
      });

      // 2. Мягкое световое пятно за курсором
      const px = pointerX * width;
      const py = pointerY * height;
      const pGrad = ctx.createRadialGradient(px, py, 0, px, py, maxDim * 0.28);
      pGrad.addColorStop(0, pal.cursorGlow);
      pGrad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = pGrad;
      ctx.fillRect(0, 0, width, height);

      // 3. Архитектурные вращающиеся дуги астролябии в правом верхнем углу
      ctx.save();
      ctx.translate(width * 0.86, height * 0.18);
      ctx.strokeStyle = pal.astrolabe;
      ctx.lineWidth = 1;
      for (let ring = 0; ring < 3; ring++) {
        const radius = 90 + ring * 58;
        const rot = time * (0.00012 * (ring % 2 === 0 ? 1 : -1)) + ring;
        ctx.beginPath();
        ctx.arc(0, 0, radius, rot, rot + Math.PI * 1.35);
        ctx.stroke();
      }
      ctx.restore();

      // 4. Плавные шёлковые волны
      ctx.save();
      ctx.strokeStyle = pal.ribbon;
      ctx.lineWidth = 1.3;
      for (let w = 0; w < 4; w++) {
        ctx.beginPath();
        const baseY = height * (0.24 + w * 0.19);
        const amp = 28 + w * 11;
        const freq = 0.0017 - w * 0.00022;
        const phase = time * (0.00055 + w * 0.00014) + w * 1.35;

        for (let x = -40; x <= width + 40; x += 26) {
          const y = baseY + Math.sin(x * freq + phase) * amp + Math.cos(x * freq * 0.55 - phase * 0.7) * (amp * 0.45);
          if (x === -40) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
      ctx.restore();

      // 5. Парящие световые частицы
      ctx.save();
      ctx.fillStyle = pal.mote;
      motes.forEach((m) => {
        m.x = (m.x + m.vx + 1) % 1;
        m.y = (m.y + m.vy + 1) % 1;
        const mx = m.x * width + Math.sin(time * 0.001 + m.phase) * 14;
        const my = m.y * height;
        const alpha = 0.45 + 0.55 * Math.sin(time * 0.002 + m.phase);
        ctx.globalAlpha = alpha;
        ctx.beginPath();
        ctx.arc(mx, my, m.r, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.restore();

      // 6. Волна отклика при клике
      for (let i = ripples.length - 1; i >= 0; i--) {
        const rp = ripples[i];
        const age = (now - rp.born) / 1100;
        if (age >= 1) {
          ripples.splice(i, 1);
          continue;
        }
        const easeOut = 1 - Math.pow(1 - age, 3);
        ctx.save();
        ctx.strokeStyle = pal.ripple;
        ctx.globalAlpha = 1 - age;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(rp.x, rp.y, 12 + easeOut * 130, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
    }

    requestAnimationFrame(render);
  }

  resize();
  requestAnimationFrame(render);
})();
