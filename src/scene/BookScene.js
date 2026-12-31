import * as THREE from 'three';

const PAPER = '#f8f2ea';
const W = 1200;
const H = 1640;
const TEX_SCALE = 1.5; // 1800 x 2460 px por página para nitidez máxima

function createCanvas() {
  const c = document.createElement('canvas');
  c.width = W * TEX_SCALE;
  c.height = H * TEX_SCALE;
  const ctx = c.getContext('2d');
  ctx.scale(TEX_SCALE, TEX_SCALE);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  return [c, ctx];
}

function makeTexture(canvas, maxAniso = 8) {
  const t = new THREE.CanvasTexture(canvas);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = maxAniso;
  t.generateMipmaps = false;
  t.minFilter = THREE.LinearFilter;
  t.magFilter = THREE.LinearFilter;
  return t;
}

function makeBokehTexture() {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const g = c.getContext('2d');
  const gr = g.createRadialGradient(32, 32, 2, 32, 32, 30);
  gr.addColorStop(0, 'rgba(255, 225, 240, 1)');
  gr.addColorStop(0.35, 'rgba(255, 179, 198, 0.65)');
  gr.addColorStop(1, 'rgba(255, 179, 198, 0)');
  g.fillStyle = gr;
  g.fillRect(0, 0, 64, 64);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function makeShadowTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const g = c.getContext('2d');
  const gr = g.createRadialGradient(128, 128, 10, 128, 128, 122);
  gr.addColorStop(0, 'rgba(10, 2, 18, 0.68)');
  gr.addColorStop(0.55, 'rgba(10, 2, 18, 0.25)');
  gr.addColorStop(1, 'rgba(10, 2, 18, 0)');
  g.fillStyle = gr;
  g.fillRect(0, 0, 256, 256);
  return new THREE.CanvasTexture(c);
}

const EYE_VERTEX = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const EYE_FRAGMENT = `
  uniform sampler2D uTexture;
  uniform vec2 uLook;
  uniform float uBlink;
  uniform float uPulse;
  uniform float uAspectScale;
  varying vec2 vUv;

  void main() {
    // Ajusta proporção 16:9 -> moldura 1.512 (object-fit: cover)
    vec2 uv = vUv;
    uv.x = (uv.x - 0.5) * uAspectScale + 0.5;

    // Centro da íris na foto capa-1024.webp
    vec2 eyeCenter = vec2(0.585, 0.465);
    vec2 d = (uv - eyeCenter) * vec2(1.42, 1.0);
    float dist = length(d);

    // Movimento nítido e orgânico da íris/pupila
    float irisMask = 1.0 - smoothstep(0.038, 0.105, dist);
    vec2 sampleUv = uv - uLook * irisMask;

    vec4 col = texture2D(uTexture, clamp(sampleUv, 0.002, 0.998));

    // Brilho especular na íris acompanhando o olhar
    vec2 glintPos = eyeCenter + uLook * 0.7 + vec2(-0.014, 0.016);
    float glint = 1.0 - smoothstep(0.003, 0.015, length((uv - glintPos) * vec2(1.42, 1.0)));
    col.rgb += vec3(1.0, 0.92, 0.96) * glint * 0.32 * irisMask;

    // Piscada visível e natural com pálpebra fechando suavemente
    float eyeArea = 1.0 - smoothstep(0.055, 0.125, dist);
    float lidGap = mix(0.09, 0.002, uBlink);
    float isLid = 1.0 - smoothstep(lidGap * 0.55, lidGap, abs(uv.y - eyeCenter.y));
    vec3 lidColor = vec3(0.36, 0.18, 0.17) + vec3(0.14, 0.06, 0.08) * (1.0 - abs(uv.y - eyeCenter.y) * 10.0);
    col.rgb = mix(col.rgb, lidColor, isLid * uBlink * eyeArea * 0.94);

    // Luz vermelha pulsante no corpo escuro da câmera (lado direito)
    float camGlow = smoothstep(0.52, 0.98, uv.x) * smoothstep(0.0, 0.6, 1.0 - uv.y);
    col.rgb += vec3(0.28, 0.03, 0.07) * camGlow * uPulse;

    gl_FragColor = col;
  }
`;

function makePageEdgesTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 512;
  const g = c.getContext('2d');
  g.fillStyle = '#efe4d6';
  g.fillRect(0, 0, 256, 512);
  for (let x = 0; x < 256; x += 3) {
    const shade = 212 + Math.floor(Math.sin(x * 0.7) * 16);
    g.fillStyle = `rgb(${shade}, ${shade - 14}, ${shade - 26})`;
    g.fillRect(x, 0, 1.5, 512);
  }
  const gr = g.createLinearGradient(0, 0, 256, 0);
  gr.addColorStop(0, 'rgba(60, 25, 45, 0.25)');
  gr.addColorStop(0.5, 'rgba(255, 255, 255, 0)');
  gr.addColorStop(1, 'rgba(60, 25, 45, 0.2)');
  g.fillStyle = gr;
  g.fillRect(0, 0, 256, 512);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function easeInOutCubic(x) {
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

function drawPaper(g, pageNum = '', header = 'GIOVANNA LOBO • PORTFÓLIO') {
  g.fillStyle = PAPER;
  g.fillRect(0, 0, W, H);

  // Textura sutil de papel + sombra da lombada
  const gr = g.createLinearGradient(0, 0, W, 0);
  gr.addColorStop(0, 'rgba(65, 30, 55, 0.2)');
  gr.addColorStop(0.05, 'rgba(65, 30, 55, 0.06)');
  gr.addColorStop(0.14, 'rgba(65, 30, 55, 0)');
  gr.addColorStop(0.92, 'rgba(65, 30, 55, 0)');
  gr.addColorStop(1, 'rgba(65, 30, 55, 0.08)');
  g.fillStyle = gr;
  g.fillRect(0, 0, W, H);

  // Moldura editorial dupla
  g.strokeStyle = 'rgba(181, 108, 145, 0.26)';
  g.lineWidth = 2;
  g.strokeRect(38, 38, W - 76, H - 76);

  const cLen = 28;
  g.strokeStyle = 'rgba(201, 106, 147, 0.74)';
  g.lineWidth = 3;
  [
    [38, 38, 1, 1],
    [W - 38, 38, -1, 1],
    [38, H - 38, 1, -1],
    [W - 38, H - 38, -1, -1],
  ].forEach(([cx, cy, dx, dy]) => {
    g.beginPath();
    g.moveTo(cx, cy + dy * cLen);
    g.lineTo(cx, cy);
    g.lineTo(cx + dx * cLen, cy);
    g.stroke();
  });

  g.fillStyle = 'rgba(92, 68, 108, 0.62)';
  g.textAlign = 'center';
  g.font = '500 22px "Bodoni Moda", Georgia, serif';
  g.fillText(header, W / 2, 76);

  if (pageNum) {
    g.fillStyle = 'rgba(92, 68, 108, 0.65)';
    g.font = 'italic 30px "EB Garamond", Georgia, serif';
    g.fillText(`— ${pageNum} —`, W / 2, H - 54);
  }
}

function drawOrnamentDivider(g, y) {
  g.save();
  g.strokeStyle = 'rgba(201, 106, 147, 0.68)';
  g.lineWidth = 2.5;
  g.beginPath();
  g.moveTo(W / 2 - 140, y);
  g.lineTo(W / 2 - 22, y);
  g.moveTo(W / 2 + 22, y);
  g.lineTo(W / 2 + 140, y);
  g.stroke();

  g.fillStyle = '#d46a98';
  g.translate(W / 2, y);
  g.rotate(Math.PI / 4);
  g.fillRect(-7, -7, 14, 14);
  g.restore();
}

function wrapText(g, text, x, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let line = '';
  for (const w of words) {
    const next = line ? `${line} ${w}` : w;
    if (g.measureText(next).width > maxWidth && line) {
      g.fillText(line, x, y);
      y += lineHeight;
      line = w;
    } else {
      line = next;
    }
  }
  if (line) g.fillText(line, x, y);
  return y;
}

function drawTitle(g, text, y, size = 78) {
  g.fillStyle = '#2a1538';
  g.textAlign = 'center';
  g.font = `400 ${size}px "Italiana", Georgia, serif`;
  g.fillText(text, W / 2, y);
}

function drawCaption(g, text, y) {
  g.fillStyle = '#6b5878';
  g.textAlign = 'center';
  g.font = 'italic 38px "Cormorant Garamond", Georgia, serif';
  g.fillText(text, W / 2, y);
}

function drawPill(g, text, cx, cy, w = null) {
  g.save();
  g.font = '30px "EB Garamond", Georgia, serif';
  const tw = g.measureText(text).width;
  const pw = w || tw + 52;
  const ph = 56;
  g.fillStyle = 'rgba(229, 107, 157, 0.14)';
  g.strokeStyle = 'rgba(201, 106, 147, 0.58)';
  g.lineWidth = 2.5;
  g.beginPath();
  g.roundRect(cx - pw / 2, cy - ph / 2, pw, ph, 28);
  g.fill();
  g.stroke();
  g.fillStyle = '#421d54';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(text, cx, cy + 1);
  g.restore();
}

function drawImageCard(
  g,
  img,
  x,
  y,
  w,
  h,
  { label = '', grayscale = false, polaroid = false, playBadge = false, darkMat = false, tilt = 0 } = {}
) {
  g.save();
  const cx = x + w / 2;
  const cy = y + h / 2;
  if (tilt !== 0) {
    g.translate(cx, cy);
    g.rotate(tilt);
    g.translate(-cx, -cy);
  }

  g.save();
  g.shadowColor = 'rgba(30, 12, 42, 0.26)';
  g.shadowBlur = 26;
  g.shadowOffsetX = 0;
  g.shadowOffsetY = 11;

  if (polaroid) {
    g.fillStyle = '#ffffff';
    g.fillRect(x - 14, y - 14, w + 28, h + 64);
  } else if (darkMat) {
    g.fillStyle = '#231033';
    g.fillRect(x - 10, y - 10, w + 20, h + 20);
  } else {
    g.fillStyle = '#ffffff';
    g.fillRect(x - 8, y - 8, w + 16, h + 16);
  }
  g.restore();

  g.save();
  g.beginPath();
  g.rect(x, y, w, h);
  g.clip();

  if (grayscale) g.filter = 'grayscale(88%) contrast(1.06)';

  if (img && img.naturalWidth > 0) {
    const iw = img.naturalWidth;
    const ih = img.naturalHeight;
    const scale = Math.max(w / iw, h / ih);
    const dw = iw * scale;
    const dh = ih * scale;
    g.drawImage(img, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
  } else {
    const gr = g.createLinearGradient(x, y, x + w, y + h);
    gr.addColorStop(0, '#3b1d52');
    gr.addColorStop(1, '#e56b9d');
    g.fillStyle = gr;
    g.fillRect(x, y, w, h);
  }
  g.filter = 'none';

  if (playBadge) {
    g.fillStyle = 'rgba(20, 11, 28, 0.5)';
    g.beginPath();
    g.arc(x + w / 2, y + h / 2, 48, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = 'rgba(255, 179, 198, 0.95)';
    g.lineWidth = 3.5;
    g.stroke();

    g.fillStyle = '#fff';
    g.beginPath();
    g.moveTo(x + w / 2 - 13, y + h / 2 - 20);
    g.lineTo(x + w / 2 + 24, y + h / 2);
    g.lineTo(x + w / 2 - 13, y + h / 2 + 20);
    g.closePath();
    g.fill();
  }

  if (label && !polaroid) {
    const bar = g.createLinearGradient(0, y + h - 84, 0, y + h);
    bar.addColorStop(0, 'rgba(20, 11, 28, 0)');
    bar.addColorStop(1, 'rgba(20, 11, 28, 0.84)');
    g.fillStyle = bar;
    g.fillRect(x, y + h - 84, w, 84);

    g.fillStyle = 'rgba(255, 255, 255, 0.97)';
    g.font = 'italic 32px "EB Garamond", Georgia, serif';
    g.textAlign = 'center';
    g.fillText(label, x + w / 2, y + h - 22);
  }
  g.restore();

  if (label && polaroid) {
    g.fillStyle = '#3a2a48';
    g.font = 'italic 32px "EB Garamond", Georgia, serif';
    g.textAlign = 'center';
    g.fillText(label, x + w / 2, y + h + 34);
  }

  g.restore();
}

function loadImage(src) {
  return new Promise((resolve) => {
    if (!src) return resolve(null);
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

export function detectarCapacidadeWebGL() {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return { suportado: false, modoLeve: true };
    const isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const cores = navigator.hardwareConcurrency || 4;
    const mem = navigator.deviceMemory || 4;
    return {
      suportado: true,
      isMobile,
      reduced,
      modoLeve: reduced || cores <= 2 || mem <= 2,
    };
  } catch {
    return { suportado: false, modoLeve: true };
  }
}

export class BookScene {
  constructor({ canvas, capitulos, perfil, videos, capacidade, onProgress, onSpreadChange, onOpenGallery, onOpenVideo, onOpenPage }) {
    this.canvas = canvas;
    this.capitulos = capitulos;
    this.perfil = perfil;
    this.videos = videos;
    this.capacidade = capacidade;
    this.onProgress = onProgress;
    this.onSpreadChange = onSpreadChange;
    this.onOpenGallery = onOpenGallery;
    this.onOpenVideo = onOpenVideo;
    this.onOpenPage = onOpenPage;

    this.reduced = Boolean(capacidade.reduced);
    this.modoLeve = Boolean(capacidade.modoLeve);
    this.isMobile = Boolean(capacidade.isMobile);

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(40, window.innerWidth / window.innerHeight, 0.1, 60);

    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: !this.modoLeve,
      alpha: true,
      powerPreference: 'high-performance',
    });
    const maxDpr = this.isMobile ? 1.5 : 2;
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, this.modoLeve ? 1.25 : maxDpr));
    this.renderer.setSize(window.innerWidth, window.innerHeight, false);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.04;
    this.maxAniso = Math.min(8, this.renderer.capabilities.getMaxAnisotropy());

    // Iluminação de estúdio com brilho quente e recorte rosé
    this.scene.add(new THREE.AmbientLight(0xe4d4ef, 0.88));
    const key = new THREE.DirectionalLight(0xfff8f2, 0.96);
    key.position.set(-2.5, 4.8, 6.2);
    this.scene.add(key);

    const rim = new THREE.PointLight(0xe56b9d, 1.7, 16);
    rim.position.set(3.6, -0.8, 3.6);
    this.scene.add(rim);

    const fill = new THREE.PointLight(0xb58cf0, 1.05, 15);
    fill.position.set(-3.6, -1.8, 2.8);
    this.scene.add(fill);

    this.totalSpreads = 6;
    this.spread = 0;
    this.mx = 0;
    this.my = 0;
    this.coverProg = 0;
    this.sheetProgs = [0, 0, 0, 0, 0, 0];
    this.hoverSide = 0; // -1 = esquerda, +1 = direita, 0 = centro
    this.cur = { z: 9, x: -1.1, ry: -0.6, rx: 0.12 };
    this.disposed = false;
    this.textures = [];
    this.sheets = [];
    this.interactivePlanes = [];
    this.hotspots = [];
    this.raycaster = new THREE.Raycaster();
    this.pointer = new THREE.Vector2();
    this.particles = null;
    this.lastTime = performance.now();

    this._buildParticles();
    this._initBook();
    this._bindEvents();
  }

  _buildParticles() {
    if (this.modoLeve) return;
    const count = 95;
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 11;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 7;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 4 - 1.5;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const bokehTex = makeBokehTexture();
    this.textures.push(bokehTex);
    const mat = new THREE.PointsMaterial({
      map: bokehTex,
      size: 0.16,
      transparent: true,
      opacity: 0.55,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    this.particles = new THREE.Points(geo, mat);
    this.scene.add(this.particles);
  }

  _registerHotspot(pageKey, x, y, w, h, action) {
    this.hotspots.push({
      pageKey,
      uMin: x / W,
      uMax: (x + w) / W,
      vMin: 1 - (y + h) / H,
      vMax: 1 - y / H,
      action,
    });
  }

  async _initBook() {
    try {
      await Promise.race([
        Promise.all([
          document.fonts.load('64px "Great Vibes"'),
          document.fonts.load('400 56px "Italiana"'),
          document.fonts.load('500 32px "Cormorant Garamond"'),
        ]),
        new Promise((r) => setTimeout(r, 1400)),
      ]);
    } catch {
      // prossegue
    }

    this.onProgress?.(12);

    const findCap = (id) => this.capitulos.find((c) => c.id === id) || {};
    const cas = findCap('casamento').fotos || [];
    const ret = findCap('retrato').fotos || [];
    const intv = findCap('intervencao').fotos || [];
    const rb = findCap('redbull').fotos || [];
    const mes = findCap('meskla').fotos || [];

    // Usando w1920/w1024 para máxima nitidez nas páginas do livro 3D!
    const srcs = {
      capa: this.perfil.capa?.w1920 || this.perfil.capa?.w1024,
      sobre: this.perfil.sobreFoto?.w1920 || this.perfil.sobreFoto?.w1024,
      cameraGlass: '/livro/assets/img/camera-glass.png',
      cas0: cas[0]?.w1920 || cas[0]?.w1024,
      cas1: cas[1]?.w1024,
      cas2: cas[2]?.w1024,
      cas3: cas[3]?.w1024,
      cas4: cas[4]?.w1024,
      ret0: ret[0]?.w1920 || ret[0]?.w1024,
      ret1: ret[1]?.w1024,
      ret2: ret[2]?.w1024,
      ret3: ret[3]?.w1024,
      ret4: ret[4]?.w1024,
      int0: intv[0]?.w1920 || intv[0]?.w1024,
      int1: intv[1]?.w1024,
      int2: intv[2]?.w1024,
      int3: intv[3]?.w1024,
      rb0: rb[0]?.w1024,
      rb1: rb[1]?.w1024,
      rb2: rb[2]?.w1024,
      rb3: rb[3]?.w1024,
      mes0: mes[0]?.w1024,
      mes1: mes[1]?.w1024,
      mes2: mes[2]?.w1024,
      mes3: mes[3]?.w1024,
      mes4: mes[4]?.w1024,
      mes5: mes[5]?.w1024,
      vid0: this.videos[0]?.poster?.w1024,
      vid1: this.videos[2]?.poster?.w1024,
      vid2: this.videos[4]?.poster?.w1024,
      vid3: this.videos[5]?.poster?.w1024,
      vid4: this.videos[6]?.poster?.w1024,
      vid5: this.videos[7]?.poster?.w1024,
      vid6: this.videos[8]?.poster?.w1024,
    };

    const keys = Object.keys(srcs);
    let loadedCount = 0;
    const imgs = {};
    await Promise.all(
      keys.map(async (k) => {
        imgs[k] = await loadImage(srcs[k]);
        loadedCount += 1;
        this.onProgress?.(12 + Math.round((loadedCount / keys.length) * 82));
      })
    );

    const tex = {};

    // CAPA EXTERNA
    {
      const [c, g] = createCanvas();
      const gr = g.createRadialGradient(W * 0.5, H * 0.42, 40, W * 0.5, H * 0.5, H * 0.72);
      gr.addColorStop(0, '#4c2069');
      gr.addColorStop(0.55, '#2b133f');
      gr.addColorStop(1, '#160822');
      g.fillStyle = gr;
      g.fillRect(0, 0, W, H);

      g.strokeStyle = 'rgba(240, 179, 207, 0.78)';
      g.lineWidth = 3.5;
      g.strokeRect(52, 52, W - 104, H - 104);
      g.strokeStyle = 'rgba(240, 179, 207, 0.36)';
      g.lineWidth = 2;
      g.strokeRect(72, 72, W - 144, H - 144);

      g.strokeStyle = '#f8cfe2';
      g.lineWidth = 4.5;
      [
        [52, 52, 1, 1],
        [W - 52, 52, -1, 1],
        [52, H - 52, 1, -1],
        [W - 52, H - 52, -1, -1],
      ].forEach(([cx, cy, dx, dy]) => {
        g.beginPath();
        g.moveTo(cx, cy + dy * 48);
        g.lineTo(cx, cy);
        g.lineTo(cx + dx * 48, cy);
        g.stroke();
      });

      g.fillStyle = 'rgba(247, 205, 224, 0.85)';
      g.textAlign = 'center';
      g.font = '500 26px "Bodoni Moda", Georgia, serif';
      g.fillText('FOTOGRAFIA & AUDIOVISUAL • BRASÍLIA, DF', W / 2, 148);

      g.fillStyle = '#fae0ec';
      g.font = '180px "Great Vibes", cursive';
      g.fillText('Giovanna Lobo', W / 2, 340);

      drawImageCard(g, imgs.capa, 175, 415, W - 350, 570, { darkMat: true });

      if (imgs.cameraGlass && imgs.cameraGlass.naturalWidth > 0) {
        g.save();
        g.globalAlpha = 0.94;
        g.drawImage(imgs.cameraGlass, W / 2 - 96, 1030, 192, 192);
        g.restore();
      }

      g.fillStyle = '#f0dcf8';
      g.font = 'italic 44px "EB Garamond", Georgia, serif';
      g.fillText('“Transformando visões em realidade.”', W / 2, 1340);

      g.fillStyle = 'rgba(240, 179, 207, 0.72)';
      g.font = '500 26px "Bodoni Moda", Georgia, serif';
      g.fillText('EDIÇÃO DE PORTFÓLIO', W / 2, 1440);
      tex.cover = makeTexture(c, this.maxAniso);
    }

    // GUARDA DA CAPA (PÁGINA ESQUERDA AO ABRIR O LIVRO — NUNCA MAIS FICA BRANCA!)
    {
      const [c, g] = createCanvas();
      const gr = g.createRadialGradient(W * 0.5, H * 0.5, 40, W * 0.5, H * 0.5, H * 0.75);
      gr.addColorStop(0, '#321647');
      gr.addColorStop(1, '#1c0b2b');
      g.fillStyle = gr;
      g.fillRect(0, 0, W, H);

      g.strokeStyle = 'rgba(240, 179, 207, 0.48)';
      g.lineWidth = 2.5;
      g.strokeRect(56, 56, W - 112, H - 112);

      g.fillStyle = '#f7cde0';
      g.textAlign = 'center';
      g.font = '110px "Great Vibes", cursive';
      g.fillText('Sumário', W / 2, 230);

      g.fillStyle = 'rgba(240, 179, 207, 0.78)';
      g.font = '500 24px "Bodoni Moda", Georgia, serif';
      g.fillText('EXPOSIÇÃO FOTOGRÁFICA & AUDIOVISUAL', W / 2, 290);

      drawOrnamentDivider(g, 335);

      const sumario = [
        '01 • Sobre Mim & Trajetória',
        '02 • Casamento (22 fotografias)',
        '03 • Retrato (7 fotografias)',
        '04 • Intervenção Cultural (17 fotografias)',
        '05 • Red Bull UnB (7 fotografias)',
        '06 • Meskla 2026 (28 fotografias)',
        '07 • Cobertura Real Time & Vídeos (9 filmes)',
        '08 • Vamos Conversar? (Contato)',
      ];
      g.fillStyle = '#f4ecf6';
      g.font = '34px "EB Garamond", Georgia, serif';
      sumario.forEach((item, idx) => {
        g.fillText(item, W / 2, 445 + idx * 82);
      });

      if (imgs.cameraGlass && imgs.cameraGlass.naturalWidth > 0) {
        g.save();
        g.globalAlpha = 0.72;
        g.drawImage(imgs.cameraGlass, W / 2 - 70, 1140, 140, 140);
        g.restore();
      }

      g.fillStyle = 'rgba(240, 179, 207, 0.75)';
      g.font = 'italic 30px "EB Garamond", Georgia, serif';
      g.fillText('Clique em qualquer foto para ampliar • Use ‹ › para folhear', W / 2, 1390);
      tex.insideCover = makeTexture(c, this.maxAniso);
    }

    // s0f: Sobre Mim
    {
      const [c, g] = createCanvas();
      drawPaper(g, '01', 'TRAJETÓRIA & OLHAR');
      drawTitle(g, 'Sobre mim', 165, 86);
      drawOrnamentDivider(g, 205);

      drawImageCard(g, imgs.sobre, 285, 250, 630, 415, { polaroid: true });

      // Selo ● REC no retrato (referência audiovisual)
      g.save();
      g.fillStyle = 'rgba(20, 11, 28, 0.85)';
      g.beginPath();
      g.roundRect(304, 268, 96, 36, 18);
      g.fill();
      g.fillStyle = '#ff3b5c';
      g.beginPath();
      g.arc(325, 286, 7, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = '#ffffff';
      g.font = '600 18px "Bodoni Moda", Georgia, serif';
      g.textAlign = 'left';
      g.fillText('REC', 340, 292);
      g.restore();

      g.fillStyle = '#3a2a48';
      g.textAlign = 'center';
      g.font = '36px "EB Garamond", Georgia, serif';
      let y = wrapText(
        g,
        'Giovanna Lobo Caridade, fotógrafa e produtora audiovisual em Brasília-DF. Técnica em Áudio e Vídeo pelo IFB, graduanda em Comunicação Social – Audiovisual pela UnB e membro da Pupila Audiovisual (Empresa Júnior da UnB).',
        W / 2,
        780,
        960,
        50
      );

      y = wrapText(
        g,
        'Atua em casamentos, retratos, cobertura real time, eventos culturais, corporativos e esportivos.',
        W / 2,
        y + 72,
        940,
        50
      );

      drawPill(g, 'IFB • Áudio e Vídeo', 280, y + 98);
      drawPill(g, 'UnB • Audiovisual', 610, y + 98);
      drawPill(g, 'Pupila Audiovisual', 935, y + 98);

      g.fillStyle = '#c95688';
      g.font = 'italic 40px "EB Garamond", Georgia, serif';
      wrapText(g, '“Cada clique é uma escolha intencional para contar uma história autêntica.”', W / 2, y + 190, 940, 52);

      g.fillStyle = '#2a1538';
      g.font = '112px "Great Vibes", cursive';
      g.fillText('Giovanna', W / 2, 1500);
      tex.s0f = makeTexture(c, this.maxAniso);
    }

    // s0b: Casamento (Capa)
    {
      const [c, g] = createCanvas();
      drawPaper(g, '02', 'CAPÍTULO I • CASAMENTO');
      drawImageCard(g, imgs.cas0, 108, 132, W - 216, 1010, { polaroid: true, label: 'Toque para abrir as 22 fotos' });
      this._registerHotspot('s0b', 108, 132, W - 216, 1010, { type: 'gallery', capId: 'casamento', index: 0 });
      drawTitle(g, 'Casamento', 1315, 84);
      drawCaption(g, 'Cerimônia, emoção e luz afetiva • 22 fotografias', 1385);
      drawOrnamentDivider(g, 1440);
      tex.s0b = makeTexture(c, this.maxAniso);
    }

    // s1f: Casamento (Colagem 4 fotos)
    {
      const [c, g] = createCanvas();
      drawPaper(g, '03', 'CAPÍTULO I • CASAMENTO');
      drawImageCard(g, imgs.cas1, 94, 126, 486, 600, { polaroid: true, label: 'Cerimônia', tilt: -0.02 });
      drawImageCard(g, imgs.cas2, 620, 126, 486, 600, { polaroid: true, label: 'Noivos', tilt: 0.02 });
      drawImageCard(g, imgs.cas3, 94, 820, 486, 565, { polaroid: true, label: 'Detalhes', tilt: 0.015 });
      drawImageCard(g, imgs.cas4, 620, 820, 486, 565, { polaroid: true, label: `+${cas.length} fotos`, tilt: -0.015 });
      this._registerHotspot('s1f', 94, 126, 486, 600, { type: 'gallery', capId: 'casamento', index: 1 });
      this._registerHotspot('s1f', 620, 126, 486, 600, { type: 'gallery', capId: 'casamento', index: 2 });
      this._registerHotspot('s1f', 94, 820, 486, 565, { type: 'gallery', capId: 'casamento', index: 3 });
      this._registerHotspot('s1f', 620, 820, 486, 565, { type: 'gallery', capId: 'casamento', index: 5 });
      drawCaption(g, 'Toque em qualquer foto para ampliar a galeria completa', 1515);
      tex.s1f = makeTexture(c, this.maxAniso);
    }

    // s1b: Retrato
    {
      const [c, g] = createCanvas();
      drawPaper(g, '04', 'CAPÍTULO II • RETRATO');
      drawTitle(g, 'Retrato', 155, 80);
      drawCaption(g, `Ensaios guiados pela luz natural • ${ret.length} fotografias`, 210);
      drawOrnamentDivider(g, 245);

      drawImageCard(g, imgs.ret0, 96, 285, 585, 730, { polaroid: true, label: 'Luz Natural' });
      drawImageCard(g, imgs.ret1, 720, 285, 384, 335, { polaroid: true });
      drawImageCard(g, imgs.ret2, 720, 680, 384, 335, { polaroid: true });
      drawImageCard(g, imgs.ret3, 96, 1105, 486, 375, { polaroid: true, label: 'Expressão' });
      drawImageCard(g, imgs.ret4, 618, 1105, 486, 375, { polaroid: true, label: `Ver os ${ret.length} retratos` });

      this._registerHotspot('s1b', 96, 285, 585, 730, { type: 'gallery', capId: 'retrato', index: 0 });
      this._registerHotspot('s1b', 720, 285, 384, 335, { type: 'gallery', capId: 'retrato', index: 1 });
      this._registerHotspot('s1b', 720, 680, 384, 335, { type: 'gallery', capId: 'retrato', index: 2 });
      this._registerHotspot('s1b', 96, 1105, 486, 375, { type: 'gallery', capId: 'retrato', index: 3 });
      this._registerHotspot('s1b', 618, 1105, 486, 375, { type: 'gallery', capId: 'retrato', index: 4 });
      tex.s1b = makeTexture(c, this.maxAniso);
    }

    // s2f: Intervenção Cultural
    {
      const [c, g] = createCanvas();
      drawPaper(g, '05', 'CAPÍTULO III • DOCUMENTAL');
      drawTitle(g, 'Intervenção Cultural', 155, 72);
      drawCaption(g, `Cobertura documental • 2025 (${intv.length} fotos)`, 210);
      drawOrnamentDivider(g, 245);

      drawImageCard(g, imgs.int0, 96, 285, W - 192, 540, { grayscale: true, darkMat: true, label: 'Registro Documental' });
      drawImageCard(g, imgs.int1, 96, 875, 316, 490, { grayscale: true, darkMat: true });
      drawImageCard(g, imgs.int2, 442, 875, 316, 490, { grayscale: true, darkMat: true });
      drawImageCard(g, imgs.int3, 788, 875, 316, 490, { grayscale: true, darkMat: true, label: `+${intv.length} fotos` });

      this._registerHotspot('s2f', 96, 285, W - 192, 540, { type: 'gallery', capId: 'intervencao', index: 0 });
      this._registerHotspot('s2f', 96, 875, 316, 490, { type: 'gallery', capId: 'intervencao', index: 1 });
      this._registerHotspot('s2f', 442, 875, 316, 490, { type: 'gallery', capId: 'intervencao', index: 2 });
      this._registerHotspot('s2f', 788, 875, 316, 490, { type: 'gallery', capId: 'intervencao', index: 3 });
      drawCaption(g, 'Toque nas fotografias para ver em cores e alta resolução', 1485);
      tex.s2f = makeTexture(c, this.maxAniso);
    }

    // s2b: Red Bull UnB
    {
      const [c, g] = createCanvas();
      drawPaper(g, '06', 'CAPÍTULO IV • ESPORTE & ENERGIA');
      drawTitle(g, 'Red Bull UnB', 155, 76);
      drawCaption(g, `Energia, movimento e esporte universitário • ${rb.length} fotos`, 210);
      drawOrnamentDivider(g, 245);

      drawImageCard(g, imgs.rb0, 96, 290, 486, 530, { darkMat: true, label: 'Ação', tilt: -0.02 });
      drawImageCard(g, imgs.rb1, 618, 290, 486, 530, { darkMat: true, label: 'Competição', tilt: 0.02 });
      drawImageCard(g, imgs.rb2, 96, 860, 486, 530, { darkMat: true, label: 'Público', tilt: 0.015 });
      drawImageCard(g, imgs.rb3, 618, 860, 486, 530, { darkMat: true, label: `Ver todas (${rb.length})`, tilt: -0.015 });

      this._registerHotspot('s2b', 96, 290, 486, 530, { type: 'gallery', capId: 'redbull', index: 0 });
      this._registerHotspot('s2b', 618, 290, 486, 530, { type: 'gallery', capId: 'redbull', index: 1 });
      this._registerHotspot('s2b', 96, 860, 486, 530, { type: 'gallery', capId: 'redbull', index: 2 });
      this._registerHotspot('s2b', 618, 860, 486, 530, { type: 'gallery', capId: 'redbull', index: 3 });
      drawCaption(g, 'Toque em qualquer foto para abrir a cobertura completa', 1495);
      tex.s2b = makeTexture(c, this.maxAniso);
    }

    // s3f: Meskla 2026
    {
      const [c, g] = createCanvas();
      drawPaper(g, '07', 'CAPÍTULO V • FESTIVAL');
      drawTitle(g, 'Meskla 2026', 155, 76);
      drawCaption(g, `Palco, público e bastidores • 2026 (${mes.length} fotos)`, 210);
      drawOrnamentDivider(g, 245);

      const mImgs = [imgs.mes0, imgs.mes1, imgs.mes2, imgs.mes3, imgs.mes4, imgs.mes5];
      const mLabs = ['Palco', 'Público', 'Bastidores', 'Luzes', 'Show', `+${mes.length} fotos`];
      mImgs.forEach((img, idx) => {
        const col = idx % 2;
        const row = Math.floor(idx / 2);
        const px = 98 + col * 518;
        const py = 290 + row * 395;
        drawImageCard(g, img, px, py, 486, 360, { darkMat: true, label: mLabs[idx] });
        this._registerHotspot('s3f', px, py, 486, 360, { type: 'gallery', capId: 'meskla', index: idx });
      });
      tex.s3f = makeTexture(c, this.maxAniso);
    }

    // s3b: Cobertura Real Time
    {
      const [c, g] = createCanvas();
      drawPaper(g, '08', 'CAPÍTULO VI • COBERTURA REAL TIME');
      drawTitle(g, 'Cobertura Real Time', 155, 72);
      drawCaption(g, 'Captação, edição e publicação em tempo real para Stories', 210);
      drawOrnamentDivider(g, 245);

      drawImageCard(g, imgs.vid0, 108, 290, 456, 680, { darkMat: true, playBadge: true, label: 'I RELtratos • UnB' });
      drawImageCard(g, imgs.vid1, 636, 290, 456, 680, { darkMat: true, playBadge: true, label: 'Frescatto • Run' });

      this._registerHotspot('s3b', 108, 290, 456, 680, { type: 'video', index: 0 });
      this._registerHotspot('s3b', 636, 290, 456, 680, { type: 'video', index: 2 });

      g.fillStyle = '#3a2a48';
      g.textAlign = 'center';
      g.font = '32px "EB Garamond", Georgia, serif';
      wrapText(
        g,
        '• I RELtratos — 50 anos do IREL/UnB (2026): cobertura real time oficial do evento acadêmico.',
        W / 2,
        1085,
        960,
        44
      );
      wrapText(
        g,
        '• Ativação Frescatto — Super Sunshine Run, Super Adega Atacadista (2026): ativações e público em tempo real.',
        W / 2,
        1225,
        960,
        44
      );
      drawCaption(g, 'Toque nos vídeos acima para reproduzir', 1455);
      tex.s3b = makeTexture(c, this.maxAniso);
    }

    // s4f: Redes Sociais & Vinhetas
    {
      const [c, g] = createCanvas();
      drawPaper(g, '09', 'CAPÍTULO VII • REDES SOCIAIS & VINHETAS');
      drawTitle(g, 'Vídeos & Vinhetas', 155, 72);
      drawCaption(g, 'Produções para marcas, eventos e redes sociais', 210);
      drawOrnamentDivider(g, 245);

      drawImageCard(g, imgs.vid2, 96, 290, 486, 365, { darkMat: true, playBadge: true, label: 'Vinheta Formatura' });
      drawImageCard(g, imgs.vid3, 618, 290, 486, 365, { darkMat: true, playBadge: true, label: 'Animação UP' });
      drawImageCard(g, imgs.vid4, 96, 700, 316, 490, { darkMat: true, playBadge: true, label: 'Natal UP' });
      drawImageCard(g, imgs.vid5, 442, 700, 316, 490, { darkMat: true, playBadge: true, label: 'QSE.exp' });
      drawImageCard(g, imgs.vid6, 788, 700, 316, 490, { darkMat: true, playBadge: true, label: '0729' });

      this._registerHotspot('s4f', 96, 290, 486, 365, { type: 'video', index: 4 });
      this._registerHotspot('s4f', 618, 290, 486, 365, { type: 'video', index: 5 });
      this._registerHotspot('s4f', 96, 700, 316, 490, { type: 'video', index: 6 });
      this._registerHotspot('s4f', 442, 700, 316, 490, { type: 'video', index: 7 });
      this._registerHotspot('s4f', 788, 700, 316, 490, { type: 'video', index: 8 });

      drawCaption(g, 'Toque em qualquer vídeo para assistir com áudio', 1315);
      g.fillStyle = '#4a245c';
      g.textAlign = 'center';
      g.font = 'italic 27px "EB Garamond", Georgia, serif';
      wrapText(
        g,
        'Trabalhos Acadêmicos: Vinhetas de Formatura • Vídeoclipe • Curta Metragem “Fico porque te amo” • Curta Ensaio',
        W / 2,
        1395,
        960,
        36
      );
      tex.s4f = makeTexture(c, this.maxAniso);
    }

    // s4b: Contato
    {
      const [c, g] = createCanvas();
      drawPaper(g, '10', 'CONTATO');
      drawTitle(g, 'Vamos conversar?', 265, 88);
      drawOrnamentDivider(g, 312);

      g.fillStyle = '#3a2a48';
      g.textAlign = 'center';
      g.font = '38px "EB Garamond", Georgia, serif';
      wrapText(
        g,
        'Disponível para casamentos, ensaios, cobertura real time, eventos culturais, corporativos e esportivos em Brasília e região.',
        W / 2,
        430,
        860,
        54
      );

      drawPill(g, 'WhatsApp • +55 61 99408-8137', W / 2, 660, 660);
      drawPill(g, 'Instagram • @pictures_gl', W / 2, 745, 660);
      drawPill(g, 'LinkedIn • Giovanna Caridade', W / 2, 830, 660);
      drawPill(g, 'giovannaloboav@gmail.com', W / 2, 915, 660);

      this._registerHotspot('s4b', 270, 632, 660, 56, { type: 'link', url: this.perfil.contatos.whatsappUrl });
      this._registerHotspot('s4b', 270, 717, 660, 56, { type: 'link', url: this.perfil.contatos.instagramUrl });
      this._registerHotspot('s4b', 270, 802, 660, 56, { type: 'link', url: this.perfil.contatos.linkedinUrl });
      this._registerHotspot('s4b', 270, 887, 660, 56, { type: 'link', url: `mailto:${this.perfil.contatos.email}` });

      g.fillStyle = '#d45a8f';
      g.font = '132px "Great Vibes", cursive';
      g.fillText('Giovanna Lobo', W / 2, 1200);
      drawCaption(g, 'Toque em qualquer canal acima para falar comigo.', 1315);
      tex.s4b = makeTexture(c, this.maxAniso);
    }

    // s5f / s5b: Guarda final
    {
      const [c, g] = createCanvas();
      drawPaper(g);
      drawOrnamentDivider(g, H / 2 - 165);
      g.fillStyle = '#3a2a48';
      g.textAlign = 'center';
      g.font = 'italic 48px "EB Garamond", Georgia, serif';
      wrapText(g, '“Cada clique é uma escolha intencional para contar uma história autêntica.”', W / 2, H / 2 - 45, 800, 66);
      g.fillStyle = '#d45a8f';
      g.font = '122px "Great Vibes", cursive';
      g.fillText('GL', W / 2, H / 2 + 230);
      tex.s5f = makeTexture(c, this.maxAniso);
    }
    {
      const [c, g] = createCanvas();
      drawPaper(g);
      g.fillStyle = 'rgba(42, 21, 56, 0.25)';
      g.textAlign = 'center';
      g.font = '110px "Great Vibes", cursive';
      g.fillText('GL', W / 2, H / 2);
      tex.s5b = makeTexture(c, this.maxAniso);
    }

    this.textures.push(...Object.values(tex));

    // Monta Livro 3D
    this.book = new THREE.Group();
    this.scene.add(this.book);

    // Sombra suave abaixo do livro para profundidade 3D
    const shadowTex = makeShadowTexture();
    this.textures.push(shadowTex);
    const shadowPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(5.6, 4.4),
      new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, opacity: 0.72, depthWrite: false })
    );
    shadowPlane.position.set(0.3, -1.75, -0.35);
    shadowPlane.rotation.x = -Math.PI / 2.2;
    this.book.add(shadowPlane);

    const lea = new THREE.MeshStandardMaterial({ color: 0x261136, roughness: 0.5, metalness: 0.14 });
    const gold = new THREE.MeshStandardMaterial({ color: 0xe8a8c5, roughness: 0.3, metalness: 0.8 });
    const pap = new THREE.MeshStandardMaterial({ color: 0xf4ece2, roughness: 0.9 });

    // Capa com verso ilustrado (tex.insideCover) em vez de papel branco vazio!
    const cov = new THREE.Mesh(
      new THREE.BoxGeometry(2.3, 3.1, 0.065),
      [
        lea,
        lea,
        lea,
        lea,
        new THREE.MeshStandardMaterial({ map: tex.cover, roughness: 0.44 }),
        new THREE.MeshStandardMaterial({
          map: tex.insideCover,
          roughness: 0.7,
          emissive: 0xffffff,
          emissiveMap: tex.insideCover,
          emissiveIntensity: 0.15,
        }),
      ]
    );
    cov.position.set(1.12, 0, 0.04);

    const cornerGeo = new THREE.BoxGeometry(0.15, 0.15, 0.072);
    [
      [2.21, 1.49, 0.04],
      [2.21, -1.49, 0.04],
    ].forEach(([cx, cy, cz]) => {
      const corner = new THREE.Mesh(cornerGeo, gold);
      corner.position.set(cx, cy, cz);
      cov.add(corner);
    });

    // Vídeo real do olho piscando na capa (capa-loop.mp4)
    {
      const videoEl = document.createElement('video');
      videoEl.src = '/assets/videos/capa-loop.mp4';
      videoEl.muted = true;
      videoEl.loop = true;
      videoEl.playsInline = true;
      videoEl.autoplay = true;
      videoEl.preload = 'auto';
      videoEl.play().catch(() => {});
      this.coverVideoEl = videoEl;

      const videoTex = new THREE.VideoTexture(videoEl);
      videoTex.colorSpace = THREE.SRGBColorSpace;
      videoTex.minFilter = THREE.LinearFilter;
      videoTex.magFilter = THREE.LinearFilter;
      this.textures.push(videoTex);

      const fallbackTex = imgs.capa ? new THREE.Texture(imgs.capa) : null;
      if (fallbackTex) {
        fallbackTex.colorSpace = THREE.SRGBColorSpace;
        fallbackTex.needsUpdate = true;
        this.textures.push(fallbackTex);
      }

      const coverMediaMat = new THREE.MeshBasicMaterial({
        map: fallbackTex || videoTex,
        toneMapped: false,
      });

      videoEl.addEventListener('playing', () => {
        coverMediaMat.map = videoTex;
        coverMediaMat.needsUpdate = true;
      });

      const coverMediaMesh = new THREE.Mesh(new THREE.PlaneGeometry(1.629, 1.077), coverMediaMat);
      coverMediaMesh.position.set(0, 0.227, 0.034);
      cov.add(coverMediaMesh);
    }

    this.coverG = new THREE.Group();
    this.coverG.position.z = 0.2;
    this.coverG.add(cov);
    this.book.add(this.coverG);

    const bk = new THREE.Mesh(new THREE.BoxGeometry(2.3, 3.1, 0.065), [lea, lea, lea, lea, pap, lea]);
    bk.position.set(1.12, 0, -0.24);
    this.book.add(bk);

    // Bloco de páginas com textura realista de folhas empilhadas
    const edgeTex = makePageEdgesTexture();
    this.textures.push(edgeTex);
    const edgeMat = new THREE.MeshStandardMaterial({
      map: edgeTex,
      roughness: 0.88,
      metalness: 0.04,
    });
    const blk = new THREE.Mesh(new THREE.BoxGeometry(2.18, 2.98, 0.36), [
      edgeMat,
      pap,
      edgeMat,
      edgeMat,
      pap,
      pap,
    ]);
    blk.position.set(1.1, 0, -0.02);
    this.book.add(blk);

    // Lombada arredondada realista com nervuras clássicas
    const spine = new THREE.Mesh(
      new THREE.CylinderGeometry(0.26, 0.26, 3.1, 20, 1, false, Math.PI / 2, Math.PI),
      lea
    );
    spine.position.set(-0.02, 0, -0.02);
    this.book.add(spine);

    [-0.95, -0.32, 0.32, 0.95].forEach((ry) => {
      const band = new THREE.Mesh(new THREE.TorusGeometry(0.262, 0.012, 8, 20, Math.PI), gold);
      band.position.set(-0.02, ry, -0.02);
      band.rotation.x = Math.PI / 2;
      band.rotation.z = Math.PI / 2;
      this.book.add(band);
    });

    const ribbon = new THREE.Mesh(
      new THREE.BoxGeometry(0.06, 0.44, 0.01),
      new THREE.MeshStandardMaterial({ color: 0xe56b9d, roughness: 0.55 })
    );
    ribbon.position.set(1.55, -1.66, -0.06);
    ribbon.rotation.z = 0.08;
    this.book.add(ribbon);

    const pairs = [
      ['s0f', 's0b'],
      ['s1f', 's1b'],
      ['s2f', 's2b'],
      ['s3f', 's3b'],
      ['s4f', 's4b'],
      ['s5f', 's5b'],
    ];

    const SEGS = 28;
    this.sheets = pairs.map((p, i) => {
      const g = new THREE.Group();
      g.position.z = 0.14 - i * 0.024;
      const mat = (t) =>
        new THREE.MeshStandardMaterial({
          map: tex[t],
          roughness: 0.85,
          emissive: 0xffffff,
          emissiveMap: tex[t],
          emissiveIntensity: 0.18,
        });

      const frontGeo = new THREE.PlaneGeometry(2.1, 2.95, SEGS, 1);
      const backGeo = new THREE.PlaneGeometry(2.1, 2.95, SEGS, 1);
      frontGeo.translate(1.1, 0, 0.004);
      backGeo.rotateY(Math.PI);
      backGeo.translate(1.1, 0, -0.004);

      const frontBase = Float32Array.from(frontGeo.attributes.position.array);
      const backBase = Float32Array.from(backGeo.attributes.position.array);

      const front = new THREE.Mesh(frontGeo, mat(p[0]));
      front.userData = { pageKey: p[0], sheetIndex: i, side: 'front', basePos: frontBase };

      const back = new THREE.Mesh(backGeo, mat(p[1]));
      back.userData = { pageKey: p[1], sheetIndex: i, side: 'back', basePos: backBase };

      g.add(front, back);
      this.book.add(g);
      this.interactivePlanes.push(front, back);
      return { group: g, front, back };
    });

    this.onProgress?.(100);
    this._animate(performance.now());
  }

  _deformSheet(sheet, progress) {
    const bend = Math.sin(progress * Math.PI);
    const applyBend = (mesh, sign) => {
      const pos = mesh.geometry.attributes.position;
      const base = mesh.userData.basePos;
      for (let i = 0; i < pos.count; i++) {
        const bx = base[i * 3];
        const by = base[i * 3 + 1];
        const u = Math.max(0, Math.min(1, (bx - 0.05) / 2.1));
        const arch = Math.sin(u * Math.PI) * 0.24 * bend;
        const tipCurl = Math.pow(u, 2.2) * 0.14 * bend;
        const restingCurve = Math.sin(u * Math.PI) * 0.025 * (1 - bend);
        pos.setZ(i, base[i * 3 + 2] + sign * (arch + tipCurl + restingCurve));
        pos.setY(i, by);
      }
      pos.needsUpdate = true;
      mesh.geometry.computeVertexNormals();
    };

    applyBend(sheet.front, 1);
    applyBend(sheet.back, 1);
  }

  _checkHotspotAt(clientX, clientY) {
    if (this.spread === 0 || !this.interactivePlanes.length) return null;
    this.pointer.x = (clientX / window.innerWidth) * 2 - 1;
    this.pointer.y = -(clientY / window.innerHeight) * 2 + 1;
    this.raycaster.setFromCamera(this.pointer, this.camera);
    const hits = this.raycaster.intersectObjects(this.interactivePlanes, false);
    if (!hits.length) return null;

    for (const hit of hits) {
      const { pageKey } = hit.object.userData || {};
      const uv = hit.uv;
      if (!pageKey || !uv) continue;
      const visibleLeft = this.spread >= 2 ? `s${this.spread - 2}b` : null;
      const visibleRight = `s${this.spread - 1}f`;
      if (pageKey !== visibleLeft && pageKey !== visibleRight) continue;

      const match = this.hotspots.find(
        (hs) =>
          hs.pageKey === pageKey &&
          uv.x >= hs.uMin &&
          uv.x <= hs.uMax &&
          uv.y >= hs.vMin &&
          uv.y <= hs.vMax
      );
      if (match) return match.action;
    }
    return null;
  }

  handleCanvasClick(clientX, clientY) {
    if (this.spread === 0) {
      this.setSpread(1, true);
      return;
    }
    const action = this._checkHotspotAt(clientX, clientY);
    if (action) {
      if (action.type === 'gallery') {
        this.onOpenGallery?.(action.capId, action.index);
        return;
      }
      if (action.type === 'video') {
        this.onOpenVideo?.(action.index);
        return;
      }
      if (action.type === 'link') {
        window.open(action.url, '_blank', 'noopener,noreferrer');
        return;
      }
    }

    // Se clicou em cima de uma página aberta (lado esquerdo ou direito), abre essa página grande na tela!
    this.pointer.x = (clientX / window.innerWidth) * 2 - 1;
    this.pointer.y = -(clientY / window.innerHeight) * 2 + 1;
    this.raycaster.setFromCamera(this.pointer, this.camera);
    const hits = this.raycaster.intersectObjects(this.interactivePlanes, false);
    if (hits.length) {
      const visibleLeft = this.spread >= 2 ? `s${this.spread - 2}b` : null;
      const visibleRight = `s${this.spread - 1}f`;
      const hitPage = hits.find((h) => {
        const pk = h.object.userData?.pageKey;
        return pk === visibleLeft || pk === visibleRight;
      });
      if (hitPage) {
        this.onOpenPage?.(hitPage.object.userData.pageKey);
        return;
      }
    }

    this.setSpread(clientX > window.innerWidth / 2 ? this.spread + 1 : this.spread - 1);
  }

  setSpread(n, triggerFlash = false) {
    const prev = this.spread;
    const next = Math.max(0, Math.min(this.totalSpreads, n));
    this.spread = next;
    this.onSpreadChange?.(next, (prev === 0 && next > 0) || triggerFlash);
  }

  _fit(w, h) {
    const t = Math.tan((this.camera.fov * Math.PI) / 360);
    const base = Math.max(w / 2 / (t * this.camera.aspect), h / 2 / t);
    return base * (this.camera.aspect < 0.85 ? 1.24 : 1.14);
  }

  _bindEvents() {
    this._onResize = () => {
      this.renderer.setSize(window.innerWidth, window.innerHeight, false);
      this.camera.aspect = window.innerWidth / window.innerHeight;
      this.camera.updateProjectionMatrix();
    };
    this._onMove = (e) => {
      this.mx = e.clientX / window.innerWidth - 0.5;
      this.my = e.clientY / window.innerHeight - 0.5;

      if (this.spread === 0) {
        this.hoverSide = 1;
        this.canvas.style.cursor = 'pointer';
        return;
      }

      const hoverAction = this._checkHotspotAt(e.clientX, e.clientY);
      if (hoverAction) {
        this.hoverSide = 0;
        this.canvas.style.cursor = 'pointer';
      } else if (e.clientX > window.innerWidth * 0.65) {
        this.hoverSide = 1;
        this.canvas.style.cursor = 'pointer';
      } else if (e.clientX < window.innerWidth * 0.35) {
        this.hoverSide = -1;
        this.canvas.style.cursor = 'pointer';
      } else {
        this.hoverSide = 0;
        this.canvas.style.cursor = 'pointer';
      }
    };
    window.addEventListener('resize', this._onResize);
    window.addEventListener('pointermove', this._onMove);
  }

  _animate(now) {
    if (this.disposed) return;
    this._raf = requestAnimationFrame((t) => this._animate(t));
    if (!this.book) return;

    const dt = Math.min(0.05, (now - this.lastTime) / 1000);
    this.lastTime = now;

    const speed = this.reduced || this.modoLeve ? 10 : 1.55;
    const targetCover = this.spread >= 1 ? 1 : 0;
    const cDiff = targetCover - this.coverProg;
    if (Math.abs(cDiff) > 0.001) {
      this.coverProg += Math.sign(cDiff) * Math.min(Math.abs(cDiff), dt * speed);
    } else {
      this.coverProg = targetCover;
    }

    const cEase = easeInOutCubic(this.coverProg);
    const coverPeek = !this.reduced && this.spread === 0 && this.hoverSide === 1 ? 0.055 : 0;
    this.coverG.rotation.y = -cEase * Math.PI * 0.985 - coverPeek;
    this.coverG.position.z = THREE.MathUtils.lerp(0.2, -0.18, cEase);

    this.sheets.forEach((sObj, i) => {
      const target = this.spread >= i + 2 ? 1 : 0;
      const diff = target - this.sheetProgs[i];
      if (Math.abs(diff) > 0.001) {
        this.sheetProgs[i] += Math.sign(diff) * Math.min(Math.abs(diff), dt * (speed * 1.15));
      } else {
        this.sheetProgs[i] = target;
      }

      let p = easeInOutCubic(this.sheetProgs[i]);
      // Levanta sutilmente a folha atual ao passar o mouse na borda direita/esquerda
      if (!this.reduced && this.spread >= 1 && Math.abs(diff) <= 0.001) {
        if (this.hoverSide === 1 && i === this.spread - 1 && this.spread < this.totalSpreads) {
          p += 0.035;
        } else if (this.hoverSide === -1 && i === this.spread - 2 && this.spread > 1) {
          p -= 0.035;
        }
      }
      sObj.group.rotation.y = -p * (Math.PI * 0.985 - i * 0.008);
      sObj.group.position.z = THREE.MathUtils.lerp(0.14 - i * 0.024, -0.14 + i * 0.024, p);
      sObj.group.position.y = Math.sin(p * Math.PI) * 0.025;
      this._deformSheet(sObj, p);
    });

    const k = this.reduced || this.modoLeve ? 0.25 : 0.08;
    const o = this.spread >= 1;
    const tz = o ? this._fit(4.7, 3.5) : this._fit(2.9, 3.6);
    const tx = o ? 0 : -1.1;
    const try_ = o ? 0 : -0.6 + Math.sin(now / 1800) * 0.12;
    const trx = o ? 0.04 : 0.12;

    this.cur.z += (tz - this.cur.z) * k * 0.85;
    this.cur.x += (tx - this.cur.x) * k;
    this.cur.ry += (try_ - this.cur.ry) * k;
    this.cur.rx += (trx - this.cur.rx) * k;

    this.book.position.x = this.cur.x;
    this.book.rotation.y = this.cur.ry + this.mx * 0.15;
    this.book.rotation.x = this.cur.rx + this.my * 0.08;
    this.book.position.y = (this.reduced ? 0 : Math.sin(now / 1300) * 0.028) + 0.1;

    if (this.particles && !this.reduced) {
      this.particles.rotation.y = now * 0.00003;
    }

    this.camera.position.set(0, 0, this.cur.z);
    this.camera.lookAt(0, 0, 0);
    this.renderer.render(this.scene, this.camera);
  }

  dispose() {
    this.disposed = true;
    cancelAnimationFrame(this._raf);
    window.removeEventListener('resize', this._onResize);
    window.removeEventListener('pointermove', this._onMove);
    this.textures.forEach((t) => t.dispose());
    this.renderer.dispose();
  }
}
