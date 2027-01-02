import './styles/main.css';
import { CAPITULOS, PERFIL, VIDEOS } from './data/conteudo.js';

const GALLERY_CHAPTERS = CAPITULOS.filter((c) => c.tipo === 'galeria');

const FOLDERS = [
  ...GALLERY_CHAPTERS.map((cap) => ({
    id: cap.id,
    titulo: cap.titulo,
    subtitulo: cap.subtitulo,
    descricao: cap.descricao,
    tipo: 'fotos',
    countLabel: `${cap.fotos.length} fotos`,
    previews: cap.fotos.slice(0, 3).map((f) => f.w1920 || f.w1024),
    fotos: cap.fotos,
    deco: '/assets/img/elements/lente-3d.webp',
  })),
  {
    id: 'videos',
    titulo: 'Vídeos & Real Time',
    subtitulo: 'Edição de Vídeo & Reels',
    descricao: 'Captação, edição e publicação em tempo real para Stories, ativações de marca, vinhetas e conteúdos para redes sociais.',
    tipo: 'videos',
    countLabel: `${VIDEOS.length} vídeos`,
    previews: VIDEOS.slice(0, 3).map((v) => v.poster?.w1024 || v.poster?.w512 || ''),
    deco: '/assets/img/elements/claquete-3d.webp',
  },
];

let activeFolderId = null;
let lbItems = [];
let lbIndex = 0;
let musicUserMuted = false;
let musicWasPlayingBeforeVideo = false;
let uiAudioCtx = null;

function playUiClick(kind = 'tap') {
  if (musicUserMuted) return;
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    if (!uiAudioCtx) uiAudioCtx = new AudioCtx();
    if (uiAudioCtx.state === 'suspended') uiAudioCtx.resume().catch(() => {});

    const now = uiAudioCtx.currentTime;
    const osc = uiAudioCtx.createOscillator();
    const gain = uiAudioCtx.createGain();

    if (kind === 'shutter') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(760, now);
      osc.frequency.exponentialRampToValueAtTime(320, now + 0.055);
      gain.gain.setValueAtTime(0.06, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.065);
      osc.connect(gain);
      gain.connect(uiAudioCtx.destination);
      osc.start(now);
      osc.stop(now + 0.07);
    } else {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(kind === 'folder' ? 580 : 680, now);
      osc.frequency.exponentialRampToValueAtTime(kind === 'folder' ? 880 : 520, now + 0.045);
      gain.gain.setValueAtTime(0.05, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.055);
      osc.connect(gain);
      gain.connect(uiAudioCtx.destination);
      osc.start(now);
      osc.stop(now + 0.06);
    }
  } catch {
    // Ignore audio context restrictions
  }
}

function initThemeToggle() {
  const btn = document.getElementById('theme-toggle');
  const metaScheme = document.querySelector('meta[name="color-scheme"]');
  const metaThemeColor = document.querySelector('meta[name="theme-color"]');

  const applyTheme = (theme) => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('gl-theme', theme);
    if (metaScheme) metaScheme.setAttribute('content', theme);
    if (metaThemeColor) metaThemeColor.setAttribute('content', theme === 'dark' ? '#160924' : '#f8f3fc');
    if (btn) {
      btn.innerHTML =
        theme === 'dark'
          ? '<i class="fa-solid fa-sun"></i>'
          : '<i class="fa-solid fa-moon"></i>';
    }
  };

  const saved = localStorage.getItem('gl-theme') || 'light';
  applyTheme(saved);

  btn?.addEventListener('click', () => {
    const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    applyTheme(next);
    playUiClick('tap');
  });
}

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function safeHref(url) {
  const raw = String(url ?? '').trim();
  if (raw === '#' || raw.startsWith('/')) return raw;
  try {
    const parsed = new URL(raw, window.location.origin);
    if (['https:', 'http:', 'mailto:'].includes(parsed.protocol)) {
      return parsed.href;
    }
  } catch {
    return '#';
  }
  return '#';
}

function drawPastelButterfly(ctx, b, t) {
  const flap = Math.abs(Math.sin(t * b.flapSpeed + b.phase));
  const wingW = b.size * (0.32 + flap * 0.68);
  const wingH = b.size * 0.92;
  const angle = Math.atan2(b.vy, b.vx) + Math.PI / 2;

  ctx.save();
  ctx.translate(b.x, b.y);
  ctx.rotate(angle);

  // Brilho suave ao redor da borboleta
  ctx.shadowColor = `rgba(${b.tint}, ${b.alpha * 0.9})`;
  ctx.shadowBlur = 10;
  ctx.fillStyle = `rgba(${b.tint}, ${b.alpha})`;

  // Asas superiores
  ctx.beginPath();
  ctx.ellipse(-wingW * 0.56, -wingH * 0.16, wingW * 0.62, wingH * 0.46, -0.35, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(wingW * 0.56, -wingH * 0.16, wingW * 0.62, wingH * 0.46, 0.35, 0, Math.PI * 2);
  ctx.fill();

  // Asas inferiores
  ctx.fillStyle = `rgba(${b.tint}, ${b.alpha * 0.82})`;
  ctx.beginPath();
  ctx.ellipse(-wingW * 0.42, wingH * 0.3, wingW * 0.44, wingH * 0.34, 0.35, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(wingW * 0.42, wingH * 0.3, wingW * 0.44, wingH * 0.34, -0.35, 0, Math.PI * 2);
  ctx.fill();

  // Detalhe luminoso interno nas asas
  ctx.shadowBlur = 0;
  ctx.fillStyle = `rgba(255, 255, 255, ${b.alpha * 0.55})`;
  ctx.beginPath();
  ctx.ellipse(-wingW * 0.5, -wingH * 0.16, wingW * 0.25, wingH * 0.18, -0.35, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(wingW * 0.5, -wingH * 0.16, wingW * 0.25, wingH * 0.18, 0.35, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawSparkle(ctx, x, y, r, alpha) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
  ctx.beginPath();
  ctx.moveTo(0, -r);
  ctx.quadraticCurveTo(0, 0, r, 0);
  ctx.quadraticCurveTo(0, 0, 0, r);
  ctx.quadraticCurveTo(0, 0, -r, 0);
  ctx.quadraticCurveTo(0, 0, 0, -r);
  ctx.fill();
  ctx.restore();
}

// ===== EFEITOS DE FUNDO NO SITE INTEIRO (BORBOLETAS, BOKEH E BRILHOS) =====
function initButterflies() {
  const canvas = document.getElementById('butterflies-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let width = window.innerWidth;
  let height = window.innerHeight;

  const resize = () => {
    width = window.innerWidth;
    height = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();
  window.addEventListener('resize', resize);

  const butterflies = Array.from({ length: 14 }, (_, i) => ({
    x: Math.random() * (width || 1200),
    y: Math.random() * (height || 800),
    vx: (i % 3 === 0 ? -1 : 1) * (0.28 + Math.random() * 0.34),
    vy: -0.18 + Math.random() * 0.36,
    size: 8 + Math.random() * 7,
    phase: Math.random() * Math.PI * 2,
    flapSpeed: 0.09 + Math.random() * 0.05,
    alpha: 0.22 + Math.random() * 0.18,
    tint: i % 2 === 0 ? '236, 72, 153' : '168, 85, 247',
  }));

  const bokehOrbs = Array.from({ length: 18 }, (_, i) => ({
    x: Math.random() * (width || 1200),
    y: Math.random() * (height || 800),
    r: 14 + Math.random() * 34,
    vy: -0.08 - Math.random() * 0.14,
    phase: Math.random() * Math.PI * 2,
    alpha: 0.08 + Math.random() * 0.1,
    tint: i % 2 === 0 ? '244, 114, 182' : '192, 132, 252',
  }));

  const sparkles = Array.from({ length: 16 }, () => ({
    x: Math.random() * (width || 1200),
    y: Math.random() * (height || 800),
    r: 3 + Math.random() * 4.5,
    phase: Math.random() * Math.PI * 2,
    speed: 0.03 + Math.random() * 0.03,
  }));

  let frame = 0;
  function animate() {
    frame++;
    ctx.clearRect(0, 0, width, height);

    bokehOrbs.forEach((o) => {
      o.y += o.vy;
      if (o.y < -60) {
        o.y = height + 60;
        o.x = Math.random() * width;
      }
      const g = ctx.createRadialGradient(o.x, o.y, 0, o.x, o.y, o.r);
      g.addColorStop(0, `rgba(${o.tint}, ${o.alpha})`);
      g.addColorStop(1, `rgba(${o.tint}, 0)`);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(o.x, o.y, o.r, 0, Math.PI * 2);
      ctx.fill();
    });

    sparkles.forEach((s) => {
      const a = Math.max(0, Math.sin(frame * s.speed + s.phase)) * 0.65;
      if (a > 0.05) drawSparkle(ctx, s.x, s.y, s.r, a);
    });

    butterflies.forEach((b) => {
      b.x += b.vx;
      b.y += b.vy + Math.sin(frame * 0.02 + b.phase) * 0.18;
      if (b.x > width + 30) b.x = -30;
      if (b.x < -30) b.x = width + 30;
      if (b.y < -30) b.y = height + 30;
      if (b.y > height + 30) b.y = -30;
      drawPastelButterfly(ctx, b, frame);
    });

    requestAnimationFrame(animate);
  }
  animate();
}

// ===== CENA ANIMADA FIXA NO RODAPÉ DA CAPA (RAPOSINHA + BONEQUINHO TIRANDO FOTO) =====
function initHeroScene() {
  const canvas = document.getElementById('hero-scene-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let width = 0;
  let height = 120;

  const resize = () => {
    const parent = canvas.parentElement;
    if (!parent) return;
    width = parent.clientWidth;
    height = 120;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();
  window.addEventListener('resize', resize);

  const guideButterfly = {
    x: Math.max(180, (width || 1000) * 0.4),
    y: 44,
    vx: 1.15,
    phase: 0,
  };

  const fox = {
    x: Math.max(110, (width || 1000) * 0.25),
    yOffset: 0,
    vy: 0,
    dir: 1,
    jumpCooldown: 75,
  };

  const buddy = {
    x: Math.max(30, (width || 1000) * 0.1),
    dir: 1,
    state: 'run',
    timer: 165,
    flashAlpha: 0,
    flashX: 0,
    flashY: 0,
    sparkleY: 0,
    sparkleAlpha: 0,
  };

  function drawPastelFox(x, groundY, yOffset, dir, t, isJumping) {
    const stride = isJumping ? 0.55 : Math.sin(t * 0.24) * 0.65;
    const wag = Math.sin(t * 0.22) * 0.3;

    ctx.save();
    ctx.translate(x, groundY + yOffset);
    ctx.scale(dir, 1);

    // Sombra suave no chão
    ctx.save();
    ctx.translate(0, -yOffset);
    ctx.fillStyle = 'rgba(147, 51, 234, 0.16)';
    ctx.beginPath();
    ctx.ellipse(0, 14, Math.max(11, 22 + yOffset * 0.25), 4.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Cauda fofa
    ctx.save();
    ctx.translate(-17, -2);
    ctx.rotate(-0.35 + wag);
    ctx.fillStyle = '#f8a491';
    ctx.beginPath();
    ctx.ellipse(-10, -4, 15, 8, -0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff5f7';
    ctx.beginPath();
    ctx.ellipse(-20, -6, 6.5, 5, -0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Perninhas
    ctx.strokeStyle = '#ee8f7f';
    ctx.lineWidth = 4.2;
    ctx.lineCap = 'round';
    [
      [-9, stride * 6],
      [-3, -stride * 6],
      [7, -stride * 6],
      [12, stride * 6],
    ].forEach(([lx, swing]) => {
      ctx.beginPath();
      ctx.moveTo(lx, 5);
      ctx.lineTo(lx + swing * 0.6, 13 - Math.abs(swing) * 0.25);
      ctx.stroke();
    });

    // Corpinho
    ctx.fillStyle = '#f9ad9b';
    ctx.beginPath();
    ctx.ellipse(0, 0, 16.5, 10.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Peitinho creme
    ctx.fillStyle = '#fff6f5';
    ctx.beginPath();
    ctx.ellipse(9, 2, 7.5, 6, 0.2, 0, Math.PI * 2);
    ctx.fill();

    // Cabecinha
    ctx.save();
    ctx.translate(15, -10);
    ctx.rotate(isJumping ? -0.18 : Math.sin(t * 0.12) * 0.06);

    ctx.fillStyle = '#f8a491';
    ctx.beginPath();
    ctx.moveTo(-6, -6);
    ctx.lineTo(-10, -20);
    ctx.lineTo(0, -10);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(2, -7);
    ctx.lineTo(5, -21);
    ctx.lineTo(10, -8);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#f9ad9b';
    ctx.beginPath();
    ctx.ellipse(2, -2, 11.5, 9.8, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#fff6f5';
    ctx.beginPath();
    ctx.ellipse(5, 2, 8.2, 5.6, 0, 0, Math.PI * 2);
    ctx.fill();

    // Bochecha rosada
    ctx.fillStyle = 'rgba(244, 114, 182, 0.35)';
    ctx.beginPath();
    ctx.ellipse(2, 1.5, 3, 2, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#3b1d5e';
    ctx.beginPath();
    ctx.arc(6.2, -3, 1.9, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(12.8, 0.5, 2, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
    ctx.restore();
  }

  function drawPastelBuddy(x, groundY, dir, state, t) {
    const isRunning = state === 'run';
    const stride = isRunning ? Math.sin(t * 0.22) * 7 : 0;
    const bob = isRunning ? Math.abs(Math.sin(t * 0.22)) * -3.5 : 0;
    const hairFlow = isRunning ? Math.sin(t * 0.18) * 3 : Math.sin(t * 0.06) * 1.2;

    ctx.save();
    ctx.translate(x, groundY + bob);
    ctx.scale(dir, 1);

    // Sombra suave no chão
    ctx.fillStyle = 'rgba(147, 51, 234, 0.16)';
    ctx.beginPath();
    ctx.ellipse(0, 14 - bob, 15, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Cabelo longo mel/loiro escuro ondulando atrás
    ctx.fillStyle = '#b9834e';
    ctx.beginPath();
    ctx.moveTo(-4, -27);
    ctx.quadraticCurveTo(-17 - hairFlow * 0.6, -18, -15 - hairFlow, -2);
    ctx.quadraticCurveTo(-12 - hairFlow * 0.5, 4, -5, 1);
    ctx.quadraticCurveTo(-3, -12, -4, -27);
    ctx.fill();

    // Pernas
    ctx.strokeStyle = '#f3c3af';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-3.5, 5);
    ctx.lineTo(-3.5 + stride, 14);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(3.5, 5);
    ctx.lineTo(3.5 - stride, 14);
    ctx.stroke();

    // Shortinho jeans azul claro
    ctx.fillStyle = '#6c91c7';
    ctx.beginPath();
    ctx.roundRect(-8, 1, 16, 7, 3);
    ctx.fill();

    // Regata preta da Gigi
    ctx.fillStyle = '#231b2e';
    ctx.beginPath();
    ctx.roundRect(-7.5, -13, 15, 15, 5);
    ctx.fill();

    // Pescoço e cabecinha
    ctx.fillStyle = '#f9d2c0';
    ctx.beginPath();
    ctx.arc(0, -21, 10.5, 0, Math.PI * 2);
    ctx.fill();

    // Topo e franja do cabelo mel com mecha iluminada
    ctx.fillStyle = '#c8935c';
    ctx.beginPath();
    ctx.arc(-1, -24, 10.8, Math.PI * 0.85, Math.PI * 2.08);
    ctx.fill();
    ctx.fillStyle = '#dfaf78';
    ctx.beginPath();
    ctx.ellipse(-2, -29, 6, 2.2, -0.2, 0, Math.PI * 2);
    ctx.fill();

    // Brinquinhos de coração rosa
    ctx.fillStyle = '#f472b6';
    ctx.beginPath();
    ctx.arc(-4.5, -17.5, 1.8, 0, Math.PI * 2);
    ctx.fill();

    // Bochecha rosada
    ctx.fillStyle = 'rgba(244, 114, 182, 0.42)';
    ctx.beginPath();
    ctx.ellipse(3.5, -18, 2.8, 1.8, 0, 0, Math.PI * 2);
    ctx.fill();

    // Olhinho castanho + sorrisinho
    ctx.fillStyle = '#2b1636';
    ctx.beginPath();
    ctx.arc(5, -20.8, 1.8, 0, Math.PI * 2);
    ctx.fill();

    // Óculos geométricos fininhos (estilo da Gigi)
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(1.8, -23.5, 6.2, 5.2, 1.5);
    ctx.stroke();

    // Braço + Câmera rosa/lilás (levantada quando para pra tirar foto!)
    const camY = isRunning ? -4 : -13.5;
    const camX = isRunning ? 10 : 13.5;

    ctx.strokeStyle = '#f9d2c0';
    ctx.lineWidth = 3.4;
    ctx.beginPath();
    ctx.moveTo(3, -8);
    ctx.lineTo(camX - 2, camY + 1);
    ctx.stroke();

    ctx.fillStyle = '#f472b6';
    ctx.beginPath();
    ctx.roundRect(camX - 4, camY - 4, 12, 8.5, 2.5);
    ctx.fill();
    ctx.fillStyle = '#d8b4fe';
    ctx.beginPath();
    ctx.arc(camX + 2.5, camY, 2.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(camX + 2.5, camY, 1.4, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  let frame = 0;
  function animate() {
    frame++;
    ctx.clearRect(0, 0, width, height);

    const groundY = height - 24;

    guideButterfly.phase += 0.045;
    guideButterfly.x += guideButterfly.vx;
    const edgeMargin = width < 480 ? 34 : 60;
    if (guideButterfly.x > width - edgeMargin) guideButterfly.vx = -Math.abs(guideButterfly.vx);
    if (guideButterfly.x < edgeMargin) guideButterfly.vx = Math.abs(guideButterfly.vx);
    guideButterfly.y = groundY - 52 + Math.sin(guideButterfly.phase) * 16;

    drawPastelButterfly(
      ctx,
      {
        x: guideButterfly.x,
        y: guideButterfly.y,
        vx: guideButterfly.vx,
        vy: Math.cos(guideButterfly.phase) * 0.6,
        size: 11.5,
        phase: 0,
        flapSpeed: 0.18,
        alpha: 0.85,
        tint: '236, 72, 153',
      },
      frame
    );

    const foxOffset = width < 480 ? 32 : 46;
    const targetFoxX = Math.max(24, Math.min(width - 24, guideButterfly.x - Math.sign(guideButterfly.vx) * foxOffset));
    const dxFox = targetFoxX - fox.x;
    fox.dir = dxFox >= 0 ? 1 : -1;
    fox.x = Math.max(24, Math.min(width - 24, fox.x + dxFox * 0.035));

    fox.jumpCooldown--;
    if (fox.jumpCooldown <= 0 && fox.yOffset === 0) {
      fox.vy = -7.2;
      fox.jumpCooldown = 85 + Math.floor(Math.random() * 65);
    }
    if (fox.yOffset < 0 || fox.vy < 0) {
      fox.yOffset += fox.vy;
      fox.vy += 0.38;
      if (fox.yOffset >= 0) {
        fox.yOffset = 0;
        fox.vy = 0;
      }
    }
    drawPastelFox(fox.x, groundY, fox.yOffset, fox.dir, frame, fox.yOffset < -2);

    const buddyFollowDist = width < 480 ? 54 : 86;
    buddy.timer--;
    if (buddy.state === 'run') {
      const targetBuddyX = Math.max(22, Math.min(width - 22, fox.x - fox.dir * buddyFollowDist));
      const dxBuddy = targetBuddyX - buddy.x;
      if (Math.abs(dxBuddy) > 6) {
        buddy.dir = dxBuddy >= 0 ? 1 : -1;
        buddy.x = Math.max(22, Math.min(width - 22, buddy.x + Math.sign(dxBuddy) * Math.min(Math.abs(dxBuddy), 1.45)));
      }
      if (buddy.timer <= 0) {
        buddy.state = 'aim';
        buddy.dir = fox.x >= buddy.x ? 1 : -1;
        buddy.timer = 40;
      }
    } else if (buddy.state === 'aim') {
      buddy.dir = fox.x >= buddy.x ? 1 : -1;
      if (buddy.timer <= 0) {
        buddy.state = 'flash';
        buddy.timer = 24;
        buddy.flashAlpha = 0.95;
        buddy.flashX = buddy.x + buddy.dir * 20;
        buddy.flashY = groundY - 13;
        buddy.sparkleY = groundY - 34;
        buddy.sparkleAlpha = 1;
      }
    } else if (buddy.state === 'flash') {
      if (buddy.timer <= 0) {
        buddy.state = 'run';
        buddy.timer = 170 + Math.floor(Math.random() * 90);
      }
    }

    drawPastelBuddy(buddy.x, groundY, buddy.dir, buddy.state, frame);

    if (buddy.flashAlpha > 0.02) {
      const grad = ctx.createRadialGradient(
        buddy.flashX,
        buddy.flashY,
        2,
        buddy.flashX,
        buddy.flashY,
        48
      );
      grad.addColorStop(0, `rgba(255, 255, 255, ${buddy.flashAlpha})`);
      grad.addColorStop(0.45, `rgba(244, 114, 182, ${buddy.flashAlpha * 0.45})`);
      grad.addColorStop(1, 'rgba(244, 114, 182, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(buddy.flashX, buddy.flashY, 48, 0, Math.PI * 2);
      ctx.fill();
      buddy.flashAlpha *= 0.86;
    }

    if (buddy.sparkleAlpha > 0.04) {
      drawSparkle(ctx, buddy.x + buddy.dir * 16, buddy.sparkleY, 6, buddy.sparkleAlpha);
      buddy.sparkleY -= 0.45;
      buddy.sparkleAlpha *= 0.94;
    }

    requestAnimationFrame(animate);
  }
  animate();
}

function hydrateProfile() {
  const quote = document.getElementById('profile-quote');
  const bio = document.getElementById('profile-bio');
  const edu = document.getElementById('profile-edu');
  const phone = document.getElementById('profile-phone');
  const mail = document.getElementById('profile-mail');

  if (quote) quote.textContent = `“${PERFIL.fraseDestaque}”`;
  if (bio) bio.textContent = PERFIL.bioCurta;
  if (edu) edu.innerHTML = PERFIL.formacao.map((f) => `<li>• ${escapeHtml(f)}</li>`).join('');
  if (phone) phone.textContent = `WhatsApp: ${PERFIL.contatos.whatsappNumero}`;
  if (mail) mail.textContent = `E-mail: ${PERFIL.contatos.email}`;

  const links = {
    'nav-wa': PERFIL.contatos.whatsappUrl,
    'link-whatsapp': PERFIL.contatos.whatsappUrl,
    'link-instagram': PERFIL.contatos.instagramUrl,
    'link-linkedin': PERFIL.contatos.linkedinUrl,
    'footer-wa': PERFIL.contatos.whatsappUrl,
    'footer-ig': PERFIL.contatos.instagramUrl,
    'footer-mail': `mailto:${PERFIL.contatos.email}`,
  };
  Object.entries(links).forEach(([id, href]) => {
    const el = document.getElementById(id);
    if (el) el.href = safeHref(href);
  });
}

function hydrateBentoThumbs() {
  const wrap = document.getElementById('bento-mini-thumbs');
  if (!wrap) return;
  const picks = ['meskla', 'redbull', 'intervencao', 'casamento']
    .map((id) => GALLERY_CHAPTERS.find((c) => c.id === id))
    .filter((c) => c && c.fotos?.length);
  wrap.innerHTML = picks
    .map((c) => `<img src="${c.fotos[0].w1920 || c.fotos[0].w1024}" alt="${c.titulo}" loading="eager" />`)
    .join('');
}

function openLightbox(items, idx) {
  playUiClick('shutter');
  const lb = document.getElementById('lightbox');
  const img = document.getElementById('lb-img');
  const cap = document.getElementById('lb-caption');
  if (!lb || !img || !items.length) return;

  lbItems = items;
  lbIndex = (idx + items.length) % items.length;
  const item = lbItems[lbIndex];

  img.src = item.w1920 || item.w1024 || item.src;
  img.alt = item.alt || item.titulo || '';
  if (cap) cap.textContent = `${lbIndex + 1} / ${lbItems.length}`;

  lb.hidden = false;
  document.body.style.overflow = 'hidden';
}

function closeLightbox() {
  const lb = document.getElementById('lightbox');
  if (!lb) return;
  lb.hidden = true;
  document.body.style.overflow = '';
}

function openVideoModal(video) {
  const modal = document.getElementById('video-modal');
  const player = document.getElementById('vm-player');
  const cat = document.getElementById('vm-cat');
  const title = document.getElementById('vm-title');
  const desc = document.getElementById('vm-desc');
  if (!modal || !player || !video) return;

  const bgMusic = document.getElementById('bg-music');
  if (bgMusic && !bgMusic.paused) {
    musicWasPlayingBeforeVideo = true;
    bgMusic.pause();
    updateMusicUi(false);
  } else {
    musicWasPlayingBeforeVideo = false;
  }

  if (cat) cat.textContent = video.categoriaLabel;
  if (title) title.textContent = video.titulo;
  if (desc) desc.textContent = video.descricao;
  player.src = video.src;
  player.poster = video.poster?.w1024 || video.poster?.w512 || '';
  modal.hidden = false;
  document.body.style.overflow = 'hidden';
  player.play().catch(() => {});
}

function closeVideoModal() {
  const modal = document.getElementById('video-modal');
  const player = document.getElementById('vm-player');
  if (!modal || !player) return;
  player.pause();
  player.removeAttribute('src');
  player.load();
  modal.hidden = true;
  document.body.style.overflow = '';

  const bgMusic = document.getElementById('bg-music');
  if (bgMusic && musicWasPlayingBeforeVideo && !musicUserMuted) {
    bgMusic.play().then(() => updateMusicUi(true)).catch(() => {});
  }
  musicWasPlayingBeforeVideo = false;
}

function updateMusicUi(playing) {
  const btn = document.getElementById('music-toggle');
  const label = document.getElementById('music-label');
  if (btn) {
    btn.classList.toggle('is-playing', playing);
    btn.setAttribute('aria-pressed', String(playing));
  }
  if (label) {
    label.textContent = playing ? 'Música tocando' : 'Tocar música';
  }
}

function initBackgroundMusic() {
  const audio = document.getElementById('bg-music');
  const btn = document.getElementById('music-toggle');
  if (!audio || !btn) return;

  audio.volume = 0.24;

  const tryStart = () => {
    if (musicUserMuted || !audio.paused) return;
    audio.play().then(() => updateMusicUi(true)).catch(() => {});
  };

  // Inicia suavemente na primeira interação na página (política dos navegadores)
  const onFirstGesture = (e) => {
    if (e.target.closest('#music-toggle')) return;
    tryStart();
    window.removeEventListener('pointerdown', onFirstGesture);
    window.removeEventListener('keydown', onFirstGesture);
  };
  window.addEventListener('pointerdown', onFirstGesture, { passive: true });
  window.addEventListener('keydown', onFirstGesture, { passive: true });

  btn.addEventListener('click', () => {
    if (audio.paused) {
      musicUserMuted = false;
      audio.play().then(() => updateMusicUi(true)).catch(() => {});
    } else {
      musicUserMuted = true;
      audio.pause();
      updateMusicUi(false);
    }
  });
}

function renderFoldersGrid() {
  const grid = document.getElementById('folders-grid');
  if (!grid) return;

  grid.innerHTML = FOLDERS.map((folder) => `
    <button
      type="button"
      class="folder-card"
      data-open-folder="${folder.id}"
    >
      <span class="folder-tab">
        <i class="${folder.tipo === 'videos' ? 'fa-solid fa-clapperboard' : 'fa-regular fa-folder'}"></i>
        ${folder.subtitulo}
      </span>
      <div class="folder-body">
        <div class="folder-preview">
          ${folder.previews
            .map(
              (src) => `
            <div class="folder-preview-thumb">
              <img src="${src}" alt="${folder.titulo}" loading="lazy" />
            </div>
          `
            )
            .join('')}
        </div>
        <div class="folder-info">
          <div>
            <h3>${folder.titulo}</h3>
            <p>${folder.tipo === 'videos' ? 'Abrir pasta de vídeos' : 'Abrir pasta de fotos'}</p>
          </div>
          <span class="folder-count">${folder.countLabel}</span>
        </div>
      </div>
    </button>
  `).join('');

  bindFolderTriggers(grid);
}

function openFolderPage(folderId) {
  playUiClick('folder');
  const folder = FOLDERS.find((f) => f.id === folderId);
  if (!folder) return;
  activeFolderId = folderId;

  const homeView = document.getElementById('home-view');
  const folderView = document.getElementById('folder-view');
  if (homeView) homeView.hidden = true;
  if (folderView) folderView.hidden = false;

  renderFolderTabsStrip();
  renderActiveFolderContent(folder);
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function showHomePage(sectionId = null) {
  activeFolderId = null;
  const homeView = document.getElementById('home-view');
  const folderView = document.getElementById('folder-view');
  if (folderView) folderView.hidden = true;
  if (homeView) homeView.hidden = false;

  if (sectionId) {
    setTimeout(() => {
      document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 30);
  } else {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
}

function renderFolderTabsStrip() {
  const strip = document.getElementById('folder-tabs-strip');
  if (!strip) return;

  strip.innerHTML = FOLDERS.map((f) => `
    <button
      type="button"
      class="folder-strip-tab${f.id === activeFolderId ? ' is-active' : ''}"
      role="tab"
      aria-selected="${f.id === activeFolderId}"
      data-switch-folder="${f.id}"
    >
      ${f.titulo}
    </button>
  `).join('');

  strip.querySelectorAll('[data-switch-folder]').forEach((btn) => {
    btn.addEventListener('click', () => {
      openFolderPage(btn.getAttribute('data-switch-folder'));
    });
  });
}

function renderActiveFolderContent(folder) {
  const viewer = document.getElementById('folder-viewer');
  if (!viewer || !folder) return;

  let bodyHtml = '';

  if (folder.tipo === 'fotos') {
    bodyHtml = `
      <div class="masonry-grid">
        ${folder.fotos
          .map(
            (f, i) => `
          <div class="masonry-item" data-photo-idx="${i}">
            <div class="masonry-thumb">
              <img src="${f.w1920 || f.w1024}" alt="${f.alt}" loading="${i < 6 ? 'eager' : 'lazy'}" decoding="async" />
            </div>
          </div>
        `
          )
          .join('')}
      </div>
    `;
  } else {
    const realtime = VIDEOS.filter((v) => v.categoria === 'realtime');
    const social = VIDEOS.filter((v) => v.categoria === 'social');
    const renderGroup = (list) =>
      list
        .map(
          (v) => `
        <button type="button" class="video-card" data-vid-id="${v.id}">
          <div class="video-poster-wrap">
            <img src="${v.poster?.w1024 || v.poster?.w512 || ''}" alt="${v.titulo}" loading="lazy" />
            <span class="video-play-badge" aria-hidden="true"><i class="fa-solid fa-play"></i></span>
          </div>
          <h4>${v.titulo}</h4>
          <p>${v.descricao}</p>
        </button>
      `
        )
        .join('');

    bodyHtml = `
      <h3 class="video-group-heading"><i class="fa-solid fa-bolt"></i> Cobertura Real Time</h3>
      <div class="video-grid">${renderGroup(realtime)}</div>

      <h3 class="video-group-heading"><i class="fa-solid fa-clapperboard"></i> Vinheta &amp; Redes Sociais</h3>
      <div class="video-grid">${renderGroup(social)}</div>
    `;
  }

  viewer.innerHTML = `
    <div class="viewer-header">
      <div>
        <div class="viewer-breadcrumb">
          <i class="fa-regular fa-folder-open"></i>
          <span>Pastas</span>
          <span>/</span>
          <span>${folder.titulo}</span>
        </div>
        <h2>${folder.titulo}</h2>
        <p class="viewer-desc">${folder.descricao}</p>
      </div>
      <img src="${folder.deco}" alt="" class="viewer-deco" aria-hidden="true" />
    </div>
    ${bodyHtml}
  `;

  if (folder.tipo === 'fotos') {
    viewer.querySelectorAll('[data-photo-idx]').forEach((el) => {
      el.addEventListener('click', () => {
        openLightbox(folder.fotos, Number(el.getAttribute('data-photo-idx')));
      });
    });
  } else {
    viewer.querySelectorAll('[data-vid-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const vid = VIDEOS.find((v) => v.id === btn.getAttribute('data-vid-id'));
        openVideoModal(vid);
      });
    });
  }
}

function bindFolderTriggers(root = document) {
  root.querySelectorAll('[data-open-folder]').forEach((el) => {
    el.addEventListener('click', (e) => {
      e.preventDefault();
      openFolderPage(el.getAttribute('data-open-folder'));
    });
  });
}

function bindNavigation() {
  document.getElementById('btn-back-folders')?.addEventListener('click', () => {
    showHomePage('pastas');
  });

  document.getElementById('nav-home-link')?.addEventListener('click', (e) => {
    e.preventDefault();
    showHomePage();
  });

  document.querySelectorAll('[data-go-home]').forEach((link) => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const target = link.getAttribute('data-go-home') || null;
      showHomePage(target);
    });
  });
}

function bindModals() {
  document.getElementById('lb-close')?.addEventListener('click', closeLightbox);
  document.getElementById('lb-prev')?.addEventListener('click', () => openLightbox(lbItems, lbIndex - 1));
  document.getElementById('lb-next')?.addEventListener('click', () => openLightbox(lbItems, lbIndex + 1));
  document.getElementById('lightbox')?.addEventListener('click', (e) => {
    if (e.target.id === 'lightbox') closeLightbox();
  });

  document.getElementById('vm-close')?.addEventListener('click', closeVideoModal);
  document.getElementById('video-modal')?.addEventListener('click', (e) => {
    if (e.target.id === 'video-modal') closeVideoModal();
  });

  document.addEventListener('keydown', (e) => {
    const lb = document.getElementById('lightbox');
    const vm = document.getElementById('video-modal');
    if (lb && !lb.hidden) {
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowRight') openLightbox(lbItems, lbIndex + 1);
      if (e.key === 'ArrowLeft') openLightbox(lbItems, lbIndex - 1);
    } else if (vm && !vm.hidden && e.key === 'Escape') {
      closeVideoModal();
    }
  });
  document.querySelectorAll('a, button').forEach((el) => {
    if (el.id === 'music-toggle' || el.id === 'theme-toggle') return;
    el.addEventListener('click', () => playUiClick('tap'));
  });
}

initThemeToggle();
initButterflies();
initHeroScene();
hydrateProfile();
hydrateBentoThumbs();
renderFoldersGrid();
bindFolderTriggers();
bindNavigation();
bindModals();
initBackgroundMusic();
