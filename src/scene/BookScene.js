import * as THREE from 'three';

const PAPER = '#f8f2ea';
const W = 1024;
const H = 1400;

function createCanvas() {
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  return [c, c.getContext('2d')];
}

function makeTexture(canvas) {
  const t = new THREE.CanvasTexture(canvas);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

function easeInOutCubic(x) {
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

function drawPaper(g, pageNum = '', header = 'GIOVANNA LOBO • PORTFÓLIO') {
  g.fillStyle = PAPER;
  g.fillRect(0, 0, W, H);

  // Sombra realista da lombada e bordas do papel
  const gr = g.createLinearGradient(0, 0, W, 0);
  gr.addColorStop(0, 'rgba(65, 30, 55, 0.18)');
  gr.addColorStop(0.05, 'rgba(65, 30, 55, 0.05)');
  gr.addColorStop(0.14, 'rgba(65, 30, 55, 0)');
  gr.addColorStop(0.92, 'rgba(65, 30, 55, 0)');
  gr.addColorStop(1, 'rgba(65, 30, 55, 0.07)');
  g.fillStyle = gr;
  g.fillRect(0, 0, W, H);

  // Moldura editorial dupla
  g.strokeStyle = 'rgba(181, 108, 145, 0.25)';
  g.lineWidth = 2;
  g.strokeRect(32, 32, W - 64, H - 64);

  const cLen = 24;
  g.strokeStyle = 'rgba(201, 106, 147, 0.72)';
  g.lineWidth = 2.5;
  [
    [32, 32, 1, 1],
    [W - 32, 32, -1, 1],
    [32, H - 32, 1, -1],
    [W - 32, H - 32, -1, -1],
  ].forEach(([cx, cy, dx, dy]) => {
    g.beginPath();
    g.moveTo(cx, cy + dy * cLen);
    g.lineTo(cx, cy);
    g.lineTo(cx + dx * cLen, cy);
    g.stroke();
  });

  g.fillStyle = 'rgba(92, 68, 108, 0.6)';
  g.textAlign = 'center';
  g.font = '500 20px "Bodoni Moda", Georgia, serif';
  g.fillText(header, W / 2, 64);

  if (pageNum) {
    g.fillStyle = 'rgba(92, 68, 108, 0.62)';
    g.font = 'italic 26px "EB Garamond", Georgia, serif';
    g.fillText(`— ${pageNum} —`, W / 2, H - 46);
  }
}

function drawOrnamentDivider(g, y) {
  g.save();
  g.strokeStyle = 'rgba(201, 106, 147, 0.65)';
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(W / 2 - 120, y);
  g.lineTo(W / 2 - 20, y);
  g.moveTo(W / 2 + 20, y);
  g.lineTo(W / 2 + 120, y);
  g.stroke();

  g.fillStyle = '#d46a98';
  g.translate(W / 2, y);
  g.rotate(Math.PI / 4);
  g.fillRect(-6, -6, 12, 12);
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

function drawTitle(g, text, y, size = 66) {
  g.fillStyle = '#2a1538';
  g.textAlign = 'center';
  g.font = `500 ${size}px "Bodoni Moda", Georgia, serif`;
  g.fillText(text, W / 2, y);
}

function drawCaption(g, text, y) {
  g.fillStyle = '#6b5878';
  g.textAlign = 'center';
  g.font = 'italic 32px "EB Garamond", Georgia, serif';
  g.fillText(text, W / 2, y);
}

function drawPill(g, text, cx, cy, w = null) {
  g.save();
  g.font = '26px "EB Garamond", Georgia, serif';
  const tw = g.measureText(text).width;
  const pw = w || tw + 44;
  const ph = 48;
  g.fillStyle = 'rgba(229, 107, 157, 0.13)';
  g.strokeStyle = 'rgba(201, 106, 147, 0.55)';
  g.lineWidth = 2;
  g.beginPath();
  g.roundRect(cx - pw / 2, cy - ph / 2, pw, ph, 24);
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
  g.shadowColor = 'rgba(30, 12, 42, 0.25)';
  g.shadowBlur = 22;
  g.shadowOffsetX = 0;
  g.shadowOffsetY = 9;

  if (polaroid) {
    g.fillStyle = '#ffffff';
    g.fillRect(x - 12, y - 12, w + 24, h + 54);
  } else if (darkMat) {
    g.fillStyle = '#231033';
    g.fillRect(x - 9, y - 9, w + 18, h + 18);
  } else {
    g.fillStyle = '#ffffff';
    g.fillRect(x - 7, y - 7, w + 14, h + 14);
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
    g.fillStyle = 'rgba(20, 11, 28, 0.48)';
    g.beginPath();
    g.arc(x + w / 2, y + h / 2, 42, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = 'rgba(255, 179, 198, 0.95)';
    g.lineWidth = 3;
    g.stroke();

    g.fillStyle = '#fff';
    g.beginPath();
    g.moveTo(x + w / 2 - 11, y + h / 2 - 17);
    g.lineTo(x + w / 2 + 20, y + h / 2);
    g.lineTo(x + w / 2 - 11, y + h / 2 + 17);
    g.closePath();
    g.fill();
  }

  if (label && !polaroid) {
    const bar = g.createLinearGradient(0, y + h - 72, 0, y + h);
    bar.addColorStop(0, 'rgba(20, 11, 28, 0)');
    bar.addColorStop(1, 'rgba(20, 11, 28, 0.82)');
    g.fillStyle = bar;
    g.fillRect(x, y + h - 72, w, 72);

    g.fillStyle = 'rgba(255, 255, 255, 0.96)';
    g.font = 'italic 28px "EB Garamond", Georgia, serif';
    g.textAlign = 'center';
    g.fillText(label, x + w / 2, y + h - 18);
  }
  g.restore();

  if (label && polaroid) {
    g.fillStyle = '#3a2a48';
    g.font = 'italic 28px "EB Garamond", Georgia, serif';
    g.textAlign = 'center';
    g.fillText(label, x + w / 2, y + h + 28);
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
  constructor({ canvas, capitulos, perfil, videos, capacidade, onProgress, onSpreadChange, onOpenGallery, onOpenVideo }) {
    this.canvas = canvas;
    this.capitulos = capitulos;
    this.perfil = perfil;
    this.videos = videos;
    this.capacidade = capacidade;
    this.onProgress = onProgress;
    this.onSpreadChange = onSpreadChange;
    this.onOpenGallery = onOpenGallery;
    this.onOpenVideo = onOpenVideo;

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

    // Iluminação quente de estúdio
    this.scene.add(new THREE.AmbientLight(0xdecbe8, 0.85));
    const key = new THREE.DirectionalLight(0xfff6f0, 0.95);
    key.position.set(-2.8, 4.5, 6);
    this.scene.add(key);

    const rim = new THREE.PointLight(0xe56b9d, 1.55, 16);
    rim.position.set(3.5, -1, 3.5);
    this.scene.add(rim);

    const fill = new THREE.PointLight(0xb58cf0, 0.95, 14);
    fill.position.set(-3.5, -2, 2.5);
    this.scene.add(fill);

    this.totalSpreads = 6;
    this.spread = 0;
    this.mx = 0;
    this.my = 0;
    // Progresso normalizado 0..1 para capa e cada folha (suave e curvado)
    this.coverProg = 0;
    this.sheetProgs = [0, 0, 0, 0, 0, 0];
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
    const count = 110;
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 11;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 7;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 4 - 1.5;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const mat = new THREE.PointsMaterial({
      color: 0xffb3c6,
      size: 0.042,
      transparent: true,
      opacity: 0.48,
      depthWrite: false,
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
          document.fonts.load('500 40px "Bodoni Moda"'),
          document.fonts.load('26px "EB Garamond"'),
        ]),
        new Promise((r) => setTimeout(r, 1400)),
      ]);
    } catch {
      // prossegue
    }

    this.onProgress?.(15);

    const findCap = (id) => this.capitulos.find((c) => c.id === id) || {};
    const cas = findCap('casamento').fotos || [];
    const ret = findCap('retrato').fotos || [];
    const intv = findCap('intervencao').fotos || [];
    const rb = findCap('redbull').fotos || [];
    const mes = findCap('meskla').fotos || [];

    const srcs = {
      capa: this.perfil.capa?.w1024,
      sobre: this.perfil.sobreFoto?.w512,
      cameraGlass: '/livro/assets/img/camera-glass.png',
      cas0: cas[0]?.w512,
      cas1: cas[1]?.w512,
      cas2: cas[2]?.w512,
      cas3: cas[3]?.w512,
      cas4: cas[4]?.w512,
      ret0: ret[0]?.w512,
      ret1: ret[1]?.w512,
      ret2: ret[2]?.w512,
      ret3: ret[3]?.w512,
      ret4: ret[4]?.w512,
      int0: intv[0]?.w512,
      int1: intv[1]?.w512,
      int2: intv[2]?.w512,
      int3: intv[3]?.w512,
      rb0: rb[0]?.w512,
      rb1: rb[1]?.w512,
      rb2: rb[2]?.w512,
      rb3: rb[3]?.w512,
      mes0: mes[0]?.w512,
      mes1: mes[1]?.w512,
      mes2: mes[2]?.w512,
      mes3: mes[3]?.w512,
      mes4: mes[4]?.w512,
      mes5: mes[5]?.w512,
      vid0: this.videos[0]?.poster?.w512,
      vid1: this.videos[2]?.poster?.w512,
      vid2: this.videos[4]?.poster?.w512,
      vid3: this.videos[5]?.poster?.w512,
      vid4: this.videos[6]?.poster?.w512,
      vid5: this.videos[7]?.poster?.w512,
      vid6: this.videos[8]?.poster?.w512,
    };

    const keys = Object.keys(srcs);
    let loadedCount = 0;
    const imgs = {};
    await Promise.all(
      keys.map(async (k) => {
        imgs[k] = await loadImage(srcs[k]);
        loadedCount += 1;
        this.onProgress?.(15 + Math.round((loadedCount / keys.length) * 80));
      })
    );

    const tex = {};

    // CAPA LUXUOSA COM FOTO REAL + CÂMERA GLASS + MOLDURA ROSÉ-OURO
    {
      const [c, g] = createCanvas();
      const gr = g.createRadialGradient(W * 0.5, H * 0.42, 40, W * 0.5, H * 0.5, H * 0.72);
      gr.addColorStop(0, '#4c2069');
      gr.addColorStop(0.55, '#2b133f');
      gr.addColorStop(1, '#160822');
      g.fillStyle = gr;
      g.fillRect(0, 0, W, H);

      // Moldura dupla
      g.strokeStyle = 'rgba(240, 179, 207, 0.78)';
      g.lineWidth = 3;
      g.strokeRect(46, 46, W - 92, H - 92);
      g.strokeStyle = 'rgba(240, 179, 207, 0.36)';
      g.lineWidth = 1.5;
      g.strokeRect(62, 62, W - 124, H - 124);

      // Cantoneiras
      g.strokeStyle = '#f8cfe2';
      g.lineWidth = 4;
      [
        [46, 46, 1, 1],
        [W - 46, 46, -1, 1],
        [46, H - 46, 1, -1],
        [W - 46, H - 46, -1, -1],
      ].forEach(([cx, cy, dx, dy]) => {
        g.beginPath();
        g.moveTo(cx, cy + dy * 42);
        g.lineTo(cx, cy);
        g.lineTo(cx + dx * 42, cy);
        g.stroke();
      });

      g.fillStyle = 'rgba(247, 205, 224, 0.85)';
      g.textAlign = 'center';
      g.font = '500 24px "Bodoni Moda", Georgia, serif';
      g.fillText('FOTOGRAFIA & AUDIOVISUAL • BRASÍLIA, DF', W / 2, 130);

      g.fillStyle = '#fae0ec';
      g.font = '156px "Great Vibes", cursive';
      g.fillText('Giovanna Lobo', W / 2, 295);

      // Foto real da capa emoldurada no centro
      drawImageCard(g, imgs.capa, 152, 355, W - 304, 490, { darkMat: true });

      // Elemento camera-glass original sobreposto com delicadeza
      if (imgs.cameraGlass && imgs.cameraGlass.naturalWidth > 0) {
        g.save();
        g.globalAlpha = 0.92;
        g.drawImage(imgs.cameraGlass, W / 2 - 86, 878, 172, 172);
        g.restore();
      }

      g.fillStyle = '#f0dcf8';
      g.font = 'italic 38px "EB Garamond", Georgia, serif';
      g.fillText('“Transformando visões em realidade.”', W / 2, 1140);

      g.fillStyle = 'rgba(240, 179, 207, 0.72)';
      g.font = '500 22px "Bodoni Moda", Georgia, serif';
      g.fillText('EDIÇÃO DE PORTFÓLIO', W / 2, 1225);
      tex.cover = makeTexture(c);
    }

    // s0f: Sobre Mim (Completo com Pupila Audiovisual, IFB, UnB, áreas de atuação)
    {
      const [c, g] = createCanvas();
      drawPaper(g, '01', 'TRAJETÓRIA & OLHAR');
      drawTitle(g, 'Sobre mim', 140, 74);
      drawOrnamentDivider(g, 175);

      drawImageCard(g, imgs.sobre, 242, 215, 540, 355, { polaroid: true });

      g.fillStyle = '#3a2a48';
      g.textAlign = 'center';
      g.font = '32px "EB Garamond", Georgia, serif';
      let y = wrapText(
        g,
        'Giovanna Lobo Caridade, fotógrafa e produtora audiovisual em Brasília-DF. Técnica em Áudio e Vídeo pelo IFB, graduanda em Comunicação Social – Audiovisual pela UnB e membro da Pupila Audiovisual (Empresa Júnior da UnB).',
        W / 2,
        665,
        820,
        44
      );

      y = wrapText(
        g,
        'Atua em casamentos, retratos, cobertura real time, eventos culturais, corporativos e esportivos.',
        W / 2,
        y + 60,
        800,
        44
      );

      drawPill(g, 'IFB • Áudio e Vídeo', 240, y + 84);
      drawPill(g, 'UnB • Audiovisual', 525, y + 84);
      drawPill(g, 'Pupila Audiovisual', 810, y + 84);

      g.fillStyle = '#c95688';
      g.font = 'italic 35px "EB Garamond", Georgia, serif';
      wrapText(g, '“Cada clique é uma escolha intencional para contar uma história autêntica.”', W / 2, y + 165, 800, 46);

      g.fillStyle = '#2a1538';
      g.font = '96px "Great Vibes", cursive';
      g.fillText('Giovanna', W / 2, 1280);
      tex.s0f = makeTexture(c);
    }

    // s0b: Casamento (Capa + destaque)
    {
      const [c, g] = createCanvas();
      drawPaper(g, '02', 'CAPÍTULO I • CASAMENTO');
      drawImageCard(g, imgs.cas0, 92, 115, W - 184, 860, { polaroid: true, label: 'Toque para abrir as 22 fotos' });
      this._registerHotspot('s0b', 92, 115, W - 184, 860, { type: 'gallery', capId: 'casamento', index: 0 });
      drawTitle(g, 'Casamento', 1125, 72);
      drawCaption(g, 'Cerimônia, emoção e luz afetiva • 22 fotografias', 1185);
      drawOrnamentDivider(g, 1230);
      tex.s0b = makeTexture(c);
    }

    // s1f: Casamento (Colagem com 4 fotos reais)
    {
      const [c, g] = createCanvas();
      drawPaper(g, '03', 'CAPÍTULO I • CASAMENTO');
      drawImageCard(g, imgs.cas1, 80, 108, 415, 510, { polaroid: true, label: 'Cerimônia', tilt: -0.02 });
      drawImageCard(g, imgs.cas2, 529, 108, 415, 510, { polaroid: true, label: 'Noivos', tilt: 0.02 });
      drawImageCard(g, imgs.cas3, 80, 700, 415, 480, { polaroid: true, label: 'Detalhes', tilt: 0.015 });
      drawImageCard(g, imgs.cas4, 529, 700, 415, 480, { polaroid: true, label: `+${cas.length} fotos`, tilt: -0.015 });
      this._registerHotspot('s1f', 80, 108, 415, 510, { type: 'gallery', capId: 'casamento', index: 1 });
      this._registerHotspot('s1f', 529, 108, 415, 510, { type: 'gallery', capId: 'casamento', index: 2 });
      this._registerHotspot('s1f', 80, 700, 415, 480, { type: 'gallery', capId: 'casamento', index: 3 });
      this._registerHotspot('s1f', 529, 700, 415, 480, { type: 'gallery', capId: 'casamento', index: 4 });
      drawCaption(g, 'Toque em qualquer foto para ampliar a galeria completa', 1295);
      tex.s1f = makeTexture(c);
    }

    // s1b: Retrato (Galeria de 5 fotos reais)
    {
      const [c, g] = createCanvas();
      drawPaper(g, '04', 'CAPÍTULO II • RETRATO');
      drawTitle(g, 'Retrato', 135, 68);
      drawCaption(g, `Ensaios guiados pela luz natural • ${ret.length} fotografias`, 182);
      drawOrnamentDivider(g, 212);

      drawImageCard(g, imgs.ret0, 82, 245, 500, 620, { polaroid: true, label: 'Luz Natural' });
      drawImageCard(g, imgs.ret1, 616, 245, 326, 285, { polaroid: true });
      drawImageCard(g, imgs.ret2, 616, 580, 326, 285, { polaroid: true });
      drawImageCard(g, imgs.ret3, 82, 945, 415, 320, { polaroid: true, label: 'Expressão' });
      drawImageCard(g, imgs.ret4, 527, 945, 415, 320, { polaroid: true, label: `Ver os ${ret.length} retratos` });

      this._registerHotspot('s1b', 82, 245, 500, 620, { type: 'gallery', capId: 'retrato', index: 0 });
      this._registerHotspot('s1b', 616, 245, 326, 285, { type: 'gallery', capId: 'retrato', index: 1 });
      this._registerHotspot('s1b', 616, 580, 326, 285, { type: 'gallery', capId: 'retrato', index: 2 });
      this._registerHotspot('s1b', 82, 945, 415, 320, { type: 'gallery', capId: 'retrato', index: 3 });
      this._registerHotspot('s1b', 527, 945, 415, 320, { type: 'gallery', capId: 'retrato', index: 4 });
      tex.s1b = makeTexture(c);
    }

    // s2f: Intervenção Cultural (Documental P&B)
    {
      const [c, g] = createCanvas();
      drawPaper(g, '05', 'CAPÍTULO III • DOCUMENTAL');
      drawTitle(g, 'Intervenção Cultural', 135, 62);
      drawCaption(g, `Cobertura documental • 2025 (${intv.length} fotos)`, 182);
      drawOrnamentDivider(g, 212);

      drawImageCard(g, imgs.int0, 82, 245, W - 164, 460, { grayscale: true, darkMat: true, label: 'Registro Documental' });
      drawImageCard(g, imgs.int1, 82, 745, 270, 420, { grayscale: true, darkMat: true });
      drawImageCard(g, imgs.int2, 377, 745, 270, 420, { grayscale: true, darkMat: true });
      drawImageCard(g, imgs.int3, 672, 745, 270, 420, { grayscale: true, darkMat: true, label: `+${intv.length} fotos` });

      this._registerHotspot('s2f', 82, 245, W - 164, 460, { type: 'gallery', capId: 'intervencao', index: 0 });
      this._registerHotspot('s2f', 82, 745, 270, 420, { type: 'gallery', capId: 'intervencao', index: 1 });
      this._registerHotspot('s2f', 377, 745, 270, 420, { type: 'gallery', capId: 'intervencao', index: 2 });
      this._registerHotspot('s2f', 672, 745, 270, 420, { type: 'gallery', capId: 'intervencao', index: 3 });
      drawCaption(g, 'Toque nas fotografias para ver em cores e alta resolução', 1270);
      tex.s2f = makeTexture(c);
    }

    // s2b: Red Bull UnB (4 fotos dinâmicas)
    {
      const [c, g] = createCanvas();
      drawPaper(g, '06', 'CAPÍTULO IV • ESPORTE & ENERGIA');
      drawTitle(g, 'Red Bull UnB', 135, 66);
      drawCaption(g, `Energia, movimento e esporte universitário • ${rb.length} fotos`, 182);
      drawOrnamentDivider(g, 212);

      drawImageCard(g, imgs.rb0, 82, 248, 415, 450, { darkMat: true, label: 'Ação', tilt: -0.02 });
      drawImageCard(g, imgs.rb1, 527, 248, 415, 450, { darkMat: true, label: 'Competição', tilt: 0.02 });
      drawImageCard(g, imgs.rb2, 82, 735, 415, 450, { darkMat: true, label: 'Público', tilt: 0.015 });
      drawImageCard(g, imgs.rb3, 527, 735, 415, 450, { darkMat: true, label: `Ver todas (${rb.length})`, tilt: -0.015 });

      this._registerHotspot('s2b', 82, 248, 415, 450, { type: 'gallery', capId: 'redbull', index: 0 });
      this._registerHotspot('s2b', 527, 248, 415, 450, { type: 'gallery', capId: 'redbull', index: 1 });
      this._registerHotspot('s2b', 82, 735, 415, 450, { type: 'gallery', capId: 'redbull', index: 2 });
      this._registerHotspot('s2b', 527, 735, 415, 450, { type: 'gallery', capId: 'redbull', index: 3 });
      drawCaption(g, 'Toque em qualquer foto para abrir a cobertura completa', 1280);
      tex.s2b = makeTexture(c);
    }

    // s3f: Meskla 2026 (6 fotos reais do festival!)
    {
      const [c, g] = createCanvas();
      drawPaper(g, '07', 'CAPÍTULO V • FESTIVAL');
      drawTitle(g, 'Meskla 2026', 135, 66);
      drawCaption(g, `Palco, público e bastidores • 2026 (${mes.length} fotos)`, 182);
      drawOrnamentDivider(g, 212);

      const mImgs = [imgs.mes0, imgs.mes1, imgs.mes2, imgs.mes3, imgs.mes4, imgs.mes5];
      const mLabs = ['Palco', 'Público', 'Bastidores', 'Luzes', 'Show', `+${mes.length} fotos`];
      mImgs.forEach((img, idx) => {
        const col = idx % 2;
        const row = Math.floor(idx / 2);
        const px = 84 + col * 442;
        const py = 248 + row * 335;
        drawImageCard(g, img, px, py, 414, 305, { darkMat: true, label: mLabs[idx] });
        this._registerHotspot('s3f', px, py, 414, 305, { type: 'gallery', capId: 'meskla', index: idx });
      });
      tex.s3f = makeTexture(c);
    }

    // s3b: Cobertura Real Time (I RELtratos + Ativação Frescatto)
    {
      const [c, g] = createCanvas();
      drawPaper(g, '08', 'CAPÍTULO VI • COBERTURA REAL TIME');
      drawTitle(g, 'Cobertura Real Time', 135, 62);
      drawCaption(g, 'Captação, edição e publicação em tempo real para Stories', 182);
      drawOrnamentDivider(g, 212);

      drawImageCard(g, imgs.vid0, 92, 250, 390, 580, { darkMat: true, playBadge: true, label: 'I RELtratos • UnB' });
      drawImageCard(g, imgs.vid1, 542, 250, 390, 580, { darkMat: true, playBadge: true, label: 'Frescatto • Run' });

      this._registerHotspot('s3b', 92, 250, 390, 580, { type: 'video', index: 0 });
      this._registerHotspot('s3b', 542, 250, 390, 580, { type: 'video', index: 2 });

      g.fillStyle = '#3a2a48';
      g.textAlign = 'center';
      g.font = '28px "EB Garamond", Georgia, serif';
      wrapText(
        g,
        '• I RELtratos — 50 anos do IREL/UnB (2026): cobertura real time oficial do evento acadêmico.',
        W / 2,
        925,
        820,
        38
      );
      wrapText(
        g,
        '• Ativação Frescatto — Super Sunshine Run, Super Adega Atacadista (2026): ativações e público em tempo real.',
        W / 2,
        1045,
        820,
        38
      );
      drawCaption(g, 'Toque nos vídeos acima para reproduzir', 1245);
      tex.s3b = makeTexture(c);
    }

    // s4f: Redes Sociais & Vinhetas (Todos os 5 projetos!)
    {
      const [c, g] = createCanvas();
      drawPaper(g, '09', 'CAPÍTULO VII • REDES SOCIAIS & VINHETAS');
      drawTitle(g, 'Vídeos & Vinhetas', 135, 62);
      drawCaption(g, 'Produções para marcas, eventos e redes sociais', 182);
      drawOrnamentDivider(g, 212);

      drawImageCard(g, imgs.vid2, 82, 248, 415, 310, { darkMat: true, playBadge: true, label: 'Vinheta Formatura' });
      drawImageCard(g, imgs.vid3, 527, 248, 415, 310, { darkMat: true, playBadge: true, label: 'Animação UP' });
      drawImageCard(g, imgs.vid4, 82, 595, 270, 420, { darkMat: true, playBadge: true, label: 'Natal UP' });
      drawImageCard(g, imgs.vid5, 377, 595, 270, 420, { darkMat: true, playBadge: true, label: 'QSE.exp' });
      drawImageCard(g, imgs.vid6, 672, 595, 270, 420, { darkMat: true, playBadge: true, label: '0729' });

      this._registerHotspot('s4f', 82, 248, 415, 310, { type: 'video', index: 4 });
      this._registerHotspot('s4f', 527, 248, 415, 310, { type: 'video', index: 5 });
      this._registerHotspot('s4f', 82, 595, 270, 420, { type: 'video', index: 6 });
      this._registerHotspot('s4f', 377, 595, 270, 420, { type: 'video', index: 7 });
      this._registerHotspot('s4f', 672, 595, 270, 420, { type: 'video', index: 8 });

      drawCaption(g, 'Toque em qualquer vídeo para assistir com áudio', 1200);
      tex.s4f = makeTexture(c);
    }

    // s4b: Contato completo (WhatsApp + Instagram + LinkedIn + E-mail)
    {
      const [c, g] = createCanvas();
      drawPaper(g, '10', 'CONTATO');
      drawTitle(g, 'Vamos conversar?', 225, 76);
      drawOrnamentDivider(g, 265);

      g.fillStyle = '#3a2a48';
      g.textAlign = 'center';
      g.font = '34px "EB Garamond", Georgia, serif';
      wrapText(
        g,
        'Disponível para casamentos, ensaios, cobertura real time, eventos culturais, corporativos e esportivos em Brasília e região.',
        W / 2,
        365,
        740,
        48
      );

      drawPill(g, 'WhatsApp • +55 61 99408-8137', W / 2, 565, 560);
      drawPill(g, 'Instagram • @pictures_gl', W / 2, 638, 560);
      drawPill(g, 'LinkedIn • Giovanna Caridade', W / 2, 711, 560);
      drawPill(g, 'giovannaloboav@gmail.com', W / 2, 784, 560);

      this._registerHotspot('s4b', 232, 540, 560, 50, { type: 'link', url: this.perfil.contatos.whatsappUrl });
      this._registerHotspot('s4b', 232, 613, 560, 50, { type: 'link', url: this.perfil.contatos.instagramUrl });
      this._registerHotspot('s4b', 232, 686, 560, 50, { type: 'link', url: this.perfil.contatos.linkedinUrl });
      this._registerHotspot('s4b', 232, 759, 560, 50, { type: 'link', url: `mailto:${this.perfil.contatos.email}` });

      g.fillStyle = '#d45a8f';
      g.font = '112px "Great Vibes", cursive';
      g.fillText('Giovanna Lobo', W / 2, 1025);
      drawCaption(g, 'Toque em qualquer canal acima para falar comigo.', 1120);
      tex.s4b = makeTexture(c);
    }

    // s5f / s5b: Guarda final
    {
      const [c, g] = createCanvas();
      drawPaper(g);
      drawOrnamentDivider(g, H / 2 - 140);
      g.fillStyle = '#3a2a48';
      g.textAlign = 'center';
      g.font = 'italic 42px "EB Garamond", Georgia, serif';
      wrapText(g, '“Cada clique é uma escolha intencional para contar uma história autêntica.”', W / 2, H / 2 - 40, 680, 58);
      g.fillStyle = '#d45a8f';
      g.font = '104px "Great Vibes", cursive';
      g.fillText('GL', W / 2, H / 2 + 200);
      tex.s5f = makeTexture(c);
    }
    {
      const [c, g] = createCanvas();
      drawPaper(g);
      g.fillStyle = 'rgba(42, 21, 56, 0.25)';
      g.textAlign = 'center';
      g.font = '96px "Great Vibes", cursive';
      g.fillText('GL', W / 2, H / 2);
      tex.s5b = makeTexture(c);
    }

    this.textures = Object.values(tex);

    // Monta Livro 3D com folhas subdivididas (28x1) para dobra realista de papel
    this.book = new THREE.Group();
    this.scene.add(this.book);

    const lea = new THREE.MeshStandardMaterial({ color: 0x261136, roughness: 0.5, metalness: 0.12 });
    const gold = new THREE.MeshStandardMaterial({ color: 0xe8a8c5, roughness: 0.32, metalness: 0.78 });
    const pap = new THREE.MeshStandardMaterial({ color: 0xf4ece2, roughness: 0.9 });

    const cov = new THREE.Mesh(
      new THREE.BoxGeometry(2.3, 3.1, 0.065),
      [lea, lea, lea, lea, new THREE.MeshStandardMaterial({ map: tex.cover, roughness: 0.44 }), pap]
    );
    cov.position.set(1.12, 0, 0.04);

    // Cantoneiras rosé-ouro na capa
    const cornerGeo = new THREE.BoxGeometry(0.15, 0.15, 0.072);
    [
      [2.21, 1.49, 0.04],
      [2.21, -1.49, 0.04],
    ].forEach(([cx, cy, cz]) => {
      const corner = new THREE.Mesh(cornerGeo, gold);
      corner.position.set(cx, cy, cz);
      cov.add(corner);
    });

    this.coverG = new THREE.Group();
    this.coverG.position.z = 0.2;
    this.coverG.add(cov);
    this.book.add(this.coverG);

    const bk = new THREE.Mesh(new THREE.BoxGeometry(2.3, 3.1, 0.065), [lea, lea, lea, lea, pap, lea]);
    bk.position.set(1.12, 0, -0.32);
    this.book.add(bk);

    const blk = new THREE.Mesh(new THREE.BoxGeometry(2.15, 2.95, 0.095), pap);
    blk.position.set(1.1, 0, -0.24);
    this.book.add(blk);

    const spine = new THREE.Mesh(new THREE.BoxGeometry(0.085, 3.1, 0.57), lea);
    spine.position.set(-0.03, 0, -0.05);
    this.book.add(spine);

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
          emissiveIntensity: 0.2,
        });

      const frontGeo = new THREE.PlaneGeometry(2.1, 2.95, SEGS, 1);
      const backGeo = new THREE.PlaneGeometry(2.1, 2.95, SEGS, 1);
      // Orienta verso para -Z enquanto centrado, depois desloca ambos para X in [0.05, 2.15]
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
    // Curvatura suave de papel ao folhear (arch + curl durante o movimento)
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
    return Math.max(w / 2 / (t * this.camera.aspect), h / 2 / t) * 1.12;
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
      const hoverAction = this._checkHotspotAt(e.clientX, e.clientY);
      this.canvas.style.cursor = hoverAction || this.spread === 0 ? 'pointer' : 'default';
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
    this.coverG.rotation.y = -cEase * Math.PI * 0.985;
    this.coverG.position.z = THREE.MathUtils.lerp(0.2, -0.18, cEase);

    this.sheets.forEach((sObj, i) => {
      const target = this.spread >= i + 2 ? 1 : 0;
      const diff = target - this.sheetProgs[i];
      if (Math.abs(diff) > 0.001) {
        this.sheetProgs[i] += Math.sign(diff) * Math.min(Math.abs(diff), dt * (speed * 1.15));
      } else {
        this.sheetProgs[i] = target;
      }

      const p = easeInOutCubic(this.sheetProgs[i]);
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
    this.book.position.y = this.reduced ? 0 : Math.sin(now / 1300) * 0.032;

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
