import * as THREE from 'three';

const PAPER = '#f7f0e8';
const W = 820;
const H = 1120;

function createCanvas() {
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  return [c, c.getContext('2d')];
}

function makeTexture(canvas) {
  const t = new THREE.CanvasTexture(canvas);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

function drawPaper(g, pageNum = '', header = 'GIOVANNA LOBO • PORTFÓLIO') {
  g.fillStyle = PAPER;
  g.fillRect(0, 0, W, H);

  // Sombra suave da lombada
  const gr = g.createLinearGradient(0, 0, W, 0);
  gr.addColorStop(0, 'rgba(90, 50, 70, 0.14)');
  gr.addColorStop(0.06, 'rgba(90, 50, 70, 0.03)');
  gr.addColorStop(0.12, 'rgba(90, 50, 70, 0)');
  gr.addColorStop(0.94, 'rgba(90, 50, 70, 0)');
  gr.addColorStop(1, 'rgba(90, 50, 70, 0.06)');
  g.fillStyle = gr;
  g.fillRect(0, 0, W, H);

  // Moldura editorial fina interna
  g.strokeStyle = 'rgba(181, 108, 145, 0.28)';
  g.lineWidth = 1.5;
  g.strokeRect(28, 28, W - 56, H - 56);

  // Cantoneiras decorativas
  const cLen = 18;
  g.strokeStyle = 'rgba(201, 106, 147, 0.65)';
  g.lineWidth = 2;
  [
    [28, 28, 1, 1],
    [W - 28, 28, -1, 1],
    [28, H - 28, 1, -1],
    [W - 28, H - 28, -1, -1],
  ].forEach(([cx, cy, dx, dy]) => {
    g.beginPath();
    g.moveTo(cx, cy + dy * cLen);
    g.lineTo(cx, cy);
    g.lineTo(cx + dx * cLen, cy);
    g.stroke();
  });

  // Cabeçalho discreto
  g.fillStyle = 'rgba(92, 68, 108, 0.55)';
  g.textAlign = 'center';
  g.font = '500 17px "Bodoni Moda", Georgia, serif';
  g.fillText(header, W / 2, 54);

  if (pageNum) {
    g.fillStyle = 'rgba(92, 68, 108, 0.55)';
    g.font = 'italic 22px "EB Garamond", Georgia, serif';
    g.fillText(pageNum, W / 2, H - 40);
  }
}

function drawOrnamentDivider(g, y) {
  g.save();
  g.strokeStyle = 'rgba(201, 106, 147, 0.65)';
  g.lineWidth = 1.5;
  g.beginPath();
  g.moveTo(W / 2 - 90, y);
  g.lineTo(W / 2 - 16, y);
  g.moveTo(W / 2 + 16, y);
  g.lineTo(W / 2 + 90, y);
  g.stroke();

  g.fillStyle = '#d46a98';
  g.translate(W / 2, y);
  g.rotate(Math.PI / 4);
  g.fillRect(-5, -5, 10, 10);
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

function drawTitle(g, text, y, size = 56) {
  g.fillStyle = '#2a1538';
  g.textAlign = 'center';
  g.font = `500 ${size}px "Bodoni Moda", Georgia, serif`;
  g.fillText(text, W / 2, y);
}

function drawCaption(g, text, y) {
  g.fillStyle = '#6b5878';
  g.textAlign = 'center';
  g.font = 'italic 27px "EB Garamond", Georgia, serif';
  g.fillText(text, W / 2, y);
}

function drawPill(g, text, cx, cy) {
  g.save();
  g.font = '22px "EB Garamond", Georgia, serif';
  const tw = g.measureText(text).width;
  const pw = tw + 34;
  const ph = 38;
  g.fillStyle = 'rgba(229, 107, 157, 0.13)';
  g.strokeStyle = 'rgba(201, 106, 147, 0.5)';
  g.lineWidth = 1.5;
  g.beginPath();
  g.roundRect(cx - pw / 2, cy - ph / 2, pw, ph, 19);
  g.fill();
  g.stroke();
  g.fillStyle = '#4a245c';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(text, cx, cy + 1);
  g.restore();
}

function drawImageCard(g, img, x, y, w, h, { label = '', grayscale = false, polaroid = false, playBadge = false, darkMat = false } = {}) {
  g.save();

  // Sombra da foto sobre o papel
  g.shadowColor = 'rgba(30, 12, 42, 0.24)';
  g.shadowBlur = 18;
  g.shadowOffsetX = 0;
  g.shadowOffsetY = 8;

  if (polaroid) {
    g.fillStyle = '#ffffff';
    g.fillRect(x - 10, y - 10, w + 20, h + 46);
  } else if (darkMat) {
    g.fillStyle = '#231033';
    g.fillRect(x - 8, y - 8, w + 16, h + 16);
  } else {
    g.fillStyle = '#ffffff';
    g.fillRect(x - 6, y - 6, w + 12, h + 12);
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
    g.fillStyle = 'rgba(20, 11, 28, 0.42)';
    g.beginPath();
    g.arc(x + w / 2, y + h / 2, 34, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = 'rgba(255, 179, 198, 0.9)';
    g.lineWidth = 2.5;
    g.stroke();

    g.fillStyle = '#fff';
    g.beginPath();
    g.moveTo(x + w / 2 - 9, y + h / 2 - 14);
    g.lineTo(x + w / 2 + 16, y + h / 2);
    g.lineTo(x + w / 2 - 9, y + h / 2 + 14);
    g.closePath();
    g.fill();
  }

  if (label && !polaroid) {
    const bar = g.createLinearGradient(0, y + h - 64, 0, y + h);
    bar.addColorStop(0, 'rgba(20, 11, 28, 0)');
    bar.addColorStop(1, 'rgba(20, 11, 28, 0.78)');
    g.fillStyle = bar;
    g.fillRect(x, y + h - 64, w, 64);

    g.fillStyle = 'rgba(255, 255, 255, 0.95)';
    g.font = 'italic 26px "EB Garamond", Georgia, serif';
    g.textAlign = 'center';
    g.fillText(label, x + w / 2, y + h - 16);
  }
  g.restore();

  if (label && polaroid) {
    g.fillStyle = '#3a2a48';
    g.font = 'italic 25px "EB Garamond", Georgia, serif';
    g.textAlign = 'center';
    g.fillText(label, x + w / 2, y + h + 24);
  }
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

    // Iluminação editorial de estúdio
    this.scene.add(new THREE.AmbientLight(0xd9c3ec, 0.82));
    const key = new THREE.DirectionalLight(0xfff7f2, 0.95);
    key.position.set(-3, 4.5, 6);
    this.scene.add(key);

    const rim = new THREE.PointLight(0xe56b9d, 1.5, 16);
    rim.position.set(3.5, -1, 3.5);
    this.scene.add(rim);

    const fill = new THREE.PointLight(0xb58cf0, 0.9, 14);
    fill.position.set(-3.5, -2, 2.5);
    this.scene.add(fill);

    this.totalSpreads = 6;
    this.spread = 0;
    this.mx = 0;
    this.my = 0;
    this.ang = { c: 0, s: [0, 0, 0, 0, 0, 0] };
    this.cur = { z: 9, x: -1.1, ry: -0.6, rx: 0.12 };
    this.disposed = false;
    this.textures = [];
    this.sheets = [];
    this.interactivePlanes = [];
    this.hotspots = [];
    this.raycaster = new THREE.Raycaster();
    this.pointer = new THREE.Vector2();
    this.particles = null;

    this._buildParticles();
    this._initBook();
    this._bindEvents();
  }

  _buildParticles() {
    if (this.modoLeve) return;
    const count = 90;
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
      size: 0.045,
      transparent: true,
      opacity: 0.45,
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
      // fallback de fontes
    }

    this.onProgress?.(20);

    const findCap = (id) => this.capitulos.find((c) => c.id === id) || {};
    const cas = findCap('casamento').fotos || [];
    const ret = findCap('retrato').fotos || [];
    const intv = findCap('intervencao').fotos || [];
    const rb = findCap('redbull').fotos || [];
    const mes = findCap('meskla').fotos || [];

    const srcs = {
      sobre: this.perfil.sobreFoto?.w512,
      cas0: cas[0]?.w512,
      cas1: cas[1]?.w512,
      cas2: cas[2]?.w512,
      ret0: ret[0]?.w512,
      ret1: ret[1]?.w512,
      ret2: ret[2]?.w512,
      int0: intv[0]?.w512,
      int1: intv[1]?.w512,
      int2: intv[2]?.w512,
      rb0: rb[0]?.w512,
      rb1: rb[1]?.w512,
      mes0: mes[0]?.w512,
      mes1: mes[1]?.w512,
      mes2: mes[2]?.w512,
      mes3: mes[3]?.w512,
      vid0: this.videos[0]?.poster?.w512,
      vid1: this.videos[2]?.poster?.w512,
      vid2: this.videos[4]?.poster?.w512,
      vid3: this.videos[7]?.poster?.w512,
    };

    const keys = Object.keys(srcs);
    let loadedCount = 0;
    const imgs = {};
    await Promise.all(
      keys.map(async (k) => {
        imgs[k] = await loadImage(srcs[k]);
        loadedCount += 1;
        this.onProgress?.(20 + Math.round((loadedCount / keys.length) * 75));
      })
    );

    const tex = {};

    // CAPA LUXUOSA
    {
      const [c, g] = createCanvas();
      const gr = g.createRadialGradient(W * 0.5, H * 0.42, 40, W * 0.5, H * 0.5, H * 0.72);
      gr.addColorStop(0, '#4a2166');
      gr.addColorStop(0.6, '#2b133f');
      gr.addColorStop(1, '#170924');
      g.fillStyle = gr;
      g.fillRect(0, 0, W, H);

      // Moldura dupla rosé-ouro
      g.strokeStyle = 'rgba(240, 179, 207, 0.75)';
      g.lineWidth = 2.5;
      g.strokeRect(40, 40, W - 80, H - 80);
      g.strokeStyle = 'rgba(240, 179, 207, 0.35)';
      g.lineWidth = 1.5;
      g.strokeRect(54, 54, W - 108, H - 108);

      // Cantoneiras
      g.strokeStyle = '#f5c7dc';
      g.lineWidth = 3;
      [
        [40, 40, 1, 1],
        [W - 40, 40, -1, 1],
        [40, H - 40, 1, -1],
        [W - 40, H - 40, -1, -1],
      ].forEach(([cx, cy, dx, dy]) => {
        g.beginPath();
        g.moveTo(cx, cy + dy * 34);
        g.lineTo(cx, cy);
        g.lineTo(cx + dx * 34, cy);
        g.stroke();
      });

      g.fillStyle = 'rgba(240, 179, 207, 0.75)';
      g.textAlign = 'center';
      g.font = '500 20px "Bodoni Moda", Georgia, serif';
      g.fillText('BRASÍLIA • DF', W / 2, 130);

      g.fillStyle = '#f7cde0';
      g.font = '136px "Great Vibes", cursive';
      g.fillText('Giovanna', W / 2, 410);
      g.fillText('Lobo', W / 2, 540);

      // Ícone de câmera estilizado
      g.strokeStyle = '#f0b3cf';
      g.lineWidth = 3.5;
      g.beginPath();
      g.roundRect(W / 2 - 86, 650, 172, 106, 18);
      g.stroke();
      g.beginPath();
      g.arc(W / 2, 703, 38, 0, Math.PI * 2);
      g.stroke();
      g.beginPath();
      g.arc(W / 2, 703, 16, 0, Math.PI * 2);
      g.stroke();
      g.fillStyle = '#f0b3cf';
      g.beginPath();
      g.arc(W / 2 + 54, 672, 5, 0, Math.PI * 2);
      g.fill();

      g.fillStyle = '#e8d4f5';
      g.font = 'italic 34px "EB Garamond", Georgia, serif';
      g.fillText('Portfólio de Fotografia & Audiovisual', W / 2, 895);
      g.fillStyle = 'rgba(240, 179, 207, 0.65)';
      g.font = 'italic 24px "EB Garamond", Georgia, serif';
      g.fillText('“Transformando visões em realidade.”', W / 2, 950);
      tex.cover = makeTexture(c);
    }

    // s0f: Sobre Mim
    {
      const [c, g] = createCanvas();
      drawPaper(g, '01');
      drawTitle(g, 'Sobre mim', 120, 66);
      drawOrnamentDivider(g, 148);

      drawImageCard(g, imgs.sobre, 190, 182, 440, 290, { polaroid: true });

      g.fillStyle = '#3a2a48';
      g.textAlign = 'center';
      g.font = '30px "EB Garamond", Georgia, serif';
      let y = wrapText(
        g,
        'Fotógrafa e produtora audiovisual em Brasília. Técnica em Áudio e Vídeo pelo IFB, graduanda em Comunicação Social – Audiovisual na UnB e integrante da Pupila Audiovisual.',
        W / 2,
        565,
        620,
        42
      );

      drawPill(g, 'IFB • Áudio e Vídeo', 245, y + 66);
      drawPill(g, 'UnB • Audiovisual', 575, y + 66);

      g.fillStyle = '#c95688';
      g.font = 'italic 32px "EB Garamond", Georgia, serif';
      wrapText(g, '“Cada clique é uma escolha intencional para contar uma história autêntica.”', W / 2, y + 135, 620, 40);

      g.fillStyle = '#2a1538';
      g.font = '82px "Great Vibes", cursive';
      g.fillText('Giovanna', W / 2, 1005);
      tex.s0f = makeTexture(c);
    }

    // s0b: Casamento (Capa)
    {
      const [c, g] = createCanvas();
      drawPaper(g, '02', 'CAPÍTULO I • CASAMENTO');
      drawImageCard(g, imgs.cas0, 74, 92, W - 148, H - 300, { polaroid: true, label: 'Toque para abrir as 22 fotos' });
      this._registerHotspot('s0b', 74, 92, W - 148, H - 300, { type: 'gallery', capId: 'casamento', index: 0 });
      drawTitle(g, 'Casamento', H - 115, 58);
      drawCaption(g, 'Cerimônia, emoção e luz afetiva', H - 72);
      tex.s0b = makeTexture(c);
    }

    // s1f: Casamento (Mosaico)
    {
      const [c, g] = createCanvas();
      drawPaper(g, '03', 'CAPÍTULO I • CASAMENTO');
      drawImageCard(g, imgs.cas1, 74, 88, W - 148, 430, { polaroid: true, label: 'Cerimônia ao ar livre' });
      drawImageCard(g, imgs.cas2, 74, 578, W - 148, 390, { polaroid: true, label: `Ver todas as ${cas.length} fotos` });
      this._registerHotspot('s1f', 74, 88, W - 148, 430, { type: 'gallery', capId: 'casamento', index: 1 });
      this._registerHotspot('s1f', 74, 578, W - 148, 390, { type: 'gallery', capId: 'casamento', index: 2 });
      tex.s1f = makeTexture(c);
    }

    // s1b: Retrato (Capa)
    {
      const [c, g] = createCanvas();
      drawPaper(g, '04', 'CAPÍTULO II • RETRATO');
      drawImageCard(g, imgs.ret0, 74, 92, W - 148, H - 300, { polaroid: true, label: `Toque para ver os ${ret.length} retratos` });
      this._registerHotspot('s1b', 74, 92, W - 148, H - 300, { type: 'gallery', capId: 'retrato', index: 0 });
      drawTitle(g, 'Retrato', H - 115, 58);
      drawCaption(g, 'Ensaios guiados pela luz natural', H - 72);
      tex.s1b = makeTexture(c);
    }

    // s2f: Retrato (Mosaico)
    {
      const [c, g] = createCanvas();
      drawPaper(g, '05', 'CAPÍTULO II • RETRATO');
      drawTitle(g, 'Ensaios & Retratos', 115, 52);
      drawOrnamentDivider(g, 140);
      drawImageCard(g, imgs.ret1, 74, 172, W - 148, 365, { polaroid: true, label: 'Expressão & Presença' });
      drawImageCard(g, imgs.ret2, 74, 595, W - 148, 365, { polaroid: true, label: `Abrir galeria (${ret.length} fotos)` });
      this._registerHotspot('s2f', 74, 172, W - 148, 365, { type: 'gallery', capId: 'retrato', index: 1 });
      this._registerHotspot('s2f', 74, 595, W - 148, 365, { type: 'gallery', capId: 'retrato', index: 2 });
      tex.s2f = makeTexture(c);
    }

    // s2b: Intervenção Cultural
    {
      const [c, g] = createCanvas();
      drawPaper(g, '06', 'CAPÍTULO III • DOCUMENTAL');
      drawTitle(g, 'Intervenção Cultural', 115, 50);
      drawOrnamentDivider(g, 140);
      drawImageCard(g, imgs.int0, 74, 170, W - 148, 390, { grayscale: true, darkMat: true, label: 'Cobertura Documental • 2025' });
      drawImageCard(g, imgs.int1, 74, 588, 326, 360, { grayscale: true, darkMat: true });
      drawImageCard(g, imgs.int2, 420, 588, 326, 360, { grayscale: true, darkMat: true, label: `+${intv.length} fotos` });
      this._registerHotspot('s2b', 74, 170, W - 148, 390, { type: 'gallery', capId: 'intervencao', index: 0 });
      this._registerHotspot('s2b', 74, 588, 326, 360, { type: 'gallery', capId: 'intervencao', index: 1 });
      this._registerHotspot('s2b', 420, 588, 326, 360, { type: 'gallery', capId: 'intervencao', index: 2 });
      drawCaption(g, 'Toque nas fotografias para ver em cores', H - 80);
      tex.s2b = makeTexture(c);
    }

    // s3f: Red Bull UnB
    {
      const [c, g] = createCanvas();
      drawPaper(g, '07', 'CAPÍTULO IV • ESPORTE & ENERGIA');
      drawTitle(g, 'Red Bull UnB', 115, 54);
      drawOrnamentDivider(g, 140);
      drawImageCard(g, imgs.rb0, 74, 172, W - 148, 380, { darkMat: true, label: 'Energia & Movimento' });
      drawImageCard(g, imgs.rb1, 74, 580, W - 148, 380, { darkMat: true, label: `Ver cobertura (${rb.length} fotos)` });
      this._registerHotspot('s3f', 74, 172, W - 148, 380, { type: 'gallery', capId: 'redbull', index: 0 });
      this._registerHotspot('s3f', 74, 580, W - 148, 380, { type: 'gallery', capId: 'redbull', index: 1 });
      tex.s3f = makeTexture(c);
    }

    // s3b: Meskla 2026
    {
      const [c, g] = createCanvas();
      drawPaper(g, '08', 'CAPÍTULO V • FESTIVAL');
      drawTitle(g, 'Meskla 2026', 115, 54);
      drawOrnamentDivider(g, 140);
      drawImageCard(g, imgs.mes0, 74, 172, 326, 360, { darkMat: true, label: 'Palco' });
      drawImageCard(g, imgs.mes1, 420, 172, 326, 360, { darkMat: true, label: 'Público' });
      drawImageCard(g, imgs.mes2, 74, 560, 326, 360, { darkMat: true, label: 'Bastidores' });
      drawImageCard(g, imgs.mes3, 420, 560, 326, 360, { darkMat: true, label: `+${mes.length} fotos` });
      this._registerHotspot('s3b', 74, 172, 326, 360, { type: 'gallery', capId: 'meskla', index: 0 });
      this._registerHotspot('s3b', 420, 172, 326, 360, { type: 'gallery', capId: 'meskla', index: 1 });
      this._registerHotspot('s3b', 74, 560, 326, 360, { type: 'gallery', capId: 'meskla', index: 2 });
      this._registerHotspot('s3b', 420, 560, 326, 360, { type: 'gallery', capId: 'meskla', index: 3 });
      drawCaption(g, 'Palco, público e bastidores • 2026', H - 80);
      tex.s3b = makeTexture(c);
    }

    // s4f: Vídeos & Real Time
    {
      const [c, g] = createCanvas();
      drawPaper(g, '09', 'CAPÍTULO VI • AUDIOVISUAL');
      drawTitle(g, 'Vídeos & Real Time', 115, 50);
      drawOrnamentDivider(g, 140);
      drawImageCard(g, imgs.vid0, 74, 172, 326, 360, { darkMat: true, playBadge: true, label: 'I RELtratos (UnB)' });
      drawImageCard(g, imgs.vid1, 420, 172, 326, 360, { darkMat: true, playBadge: true, label: 'Frescatto Run' });
      drawImageCard(g, imgs.vid2, 74, 560, 326, 360, { darkMat: true, playBadge: true, label: 'Vinheta Formatura' });
      drawImageCard(g, imgs.vid3, 420, 560, 326, 360, { darkMat: true, playBadge: true, label: 'QSE.exp & UP' });
      this._registerHotspot('s4f', 74, 172, 326, 360, { type: 'video', index: 0 });
      this._registerHotspot('s4f', 420, 172, 326, 360, { type: 'video', index: 2 });
      this._registerHotspot('s4f', 74, 560, 326, 360, { type: 'video', index: 4 });
      this._registerHotspot('s4f', 420, 560, 326, 360, { type: 'video', index: 7 });
      drawCaption(g, 'Toque em qualquer tela para assistir', H - 80);
      tex.s4f = makeTexture(c);
    }

    // s4b: Contato
    {
      const [c, g] = createCanvas();
      drawPaper(g, '10', 'CONTATO');
      drawTitle(g, 'Vamos conversar?', 210, 64);
      drawOrnamentDivider(g, 245);

      g.fillStyle = '#3a2a48';
      g.textAlign = 'center';
      g.font = '32px "EB Garamond", Georgia, serif';
      wrapText(
        g,
        'Disponível para casamentos, retratos, cobertura real time e eventos em Brasília e região.',
        W / 2,
        345,
        580,
        46
      );

      drawPill(g, 'Instagram @pictures_gl', W / 2, 515);
      drawPill(g, 'WhatsApp +55 61 99408-8137', W / 2, 578);
      drawPill(g, 'giovannaloboav@gmail.com', W / 2, 641);

      this._registerHotspot('s4b', 180, 490, 460, 52, { type: 'link', url: this.perfil.contatos.instagramUrl });
      this._registerHotspot('s4b', 180, 553, 460, 52, { type: 'link', url: this.perfil.contatos.whatsappUrl });
      this._registerHotspot('s4b', 180, 616, 460, 52, { type: 'link', url: `mailto:${this.perfil.contatos.email}` });

      g.fillStyle = '#d45a8f';
      g.font = '96px "Great Vibes", cursive';
      g.fillText('Giovanna', W / 2, 855);
      drawCaption(g, 'Obrigada por visitar esta exposição.', 930);
      tex.s4b = makeTexture(c);
    }

    // s5f / s5b: Folha de guarda final
    {
      const [c, g] = createCanvas();
      drawPaper(g);
      drawOrnamentDivider(g, H / 2 - 110);
      g.fillStyle = '#3a2a48';
      g.textAlign = 'center';
      g.font = 'italic 36px "EB Garamond", Georgia, serif';
      wrapText(g, '“Cada clique é uma escolha intencional para contar uma história autêntica.”', W / 2, H / 2 - 35, 560, 50);
      g.fillStyle = '#d45a8f';
      g.font = '84px "Great Vibes", cursive';
      g.fillText('GL', W / 2, H / 2 + 160);
      tex.s5f = makeTexture(c);
    }
    {
      const [c, g] = createCanvas();
      drawPaper(g);
      g.fillStyle = 'rgba(42, 21, 56, 0.28)';
      g.textAlign = 'center';
      g.font = '84px "Great Vibes", cursive';
      g.fillText('GL', W / 2, H / 2);
      tex.s5b = makeTexture(c);
    }

    this.textures = Object.values(tex);

    // Monta Livro 3D com detalhes de acabamento (fitilho marcador + cantoneiras metálicas)
    this.book = new THREE.Group();
    this.scene.add(this.book);

    const lea = new THREE.MeshStandardMaterial({ color: 0x261136, roughness: 0.52, metalness: 0.1 });
    const gold = new THREE.MeshStandardMaterial({ color: 0xe5a1c0, roughness: 0.35, metalness: 0.72 });
    const pap = new THREE.MeshStandardMaterial({ color: 0xf4ece2, roughness: 0.9 });

    const cov = new THREE.Mesh(
      new THREE.BoxGeometry(2.3, 3.1, 0.065),
      [lea, lea, lea, lea, new THREE.MeshStandardMaterial({ map: tex.cover, roughness: 0.45 }), pap]
    );
    cov.position.set(1.12, 0, 0.04);

    // Cantoneiras metálicas rosé na capa
    const cornerGeo = new THREE.BoxGeometry(0.14, 0.14, 0.072);
    [
      [2.21, 1.49, 0.04],
      [2.21, -1.49, 0.04],
    ].forEach(([cx, cy, cz]) => {
      const corner = new THREE.Mesh(cornerGeo, gold);
      corner.position.set(cx, cy, cz);
      cov.add(corner);
    });

    this.coverG = new THREE.Group();
    this.coverG.position.z = 0.22;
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

    // Fitilho marcador de página rosé saindo da base
    const ribbon = new THREE.Mesh(
      new THREE.BoxGeometry(0.06, 0.42, 0.01),
      new THREE.MeshStandardMaterial({ color: 0xe56b9d, roughness: 0.6 })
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

    this.sheets = pairs.map((p, i) => {
      const g = new THREE.Group();
      g.position.z = 0.14 - i * 0.038;
      const mat = (t) =>
        new THREE.MeshStandardMaterial({
          map: tex[t],
          roughness: 0.85,
          emissive: 0xffffff,
          emissiveMap: tex[t],
          emissiveIntensity: 0.22,
        });
      const front = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 2.95), mat(p[0]));
      front.position.set(1.1, 0, 0.003);
      front.userData = { pageKey: p[0], sheetIndex: i, side: 'front' };

      const back = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 2.95), mat(p[1]));
      back.position.set(1.1, 0, -0.003);
      back.rotation.y = Math.PI;
      back.userData = { pageKey: p[1], sheetIndex: i, side: 'back' };

      g.add(front, back);
      this.book.add(g);
      this.interactivePlanes.push(front, back);
      return g;
    });

    this.onProgress?.(100);
    this._animate(0);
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
      // Garante que estamos checando apenas páginas visíveis no spread atual
      const visibleLeft = this.spread >= 1 ? `s${this.spread - 2}b` : null;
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
    this.onSpreadChange?.(next, prev === 0 && next > 0 || triggerFlash);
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

    const k = this.reduced || this.modoLeve ? 0.28 : 0.075;
    const o = this.spread >= 1;
    const tz = o ? this._fit(4.7, 3.5) : this._fit(2.9, 3.6);
    const tx = o ? 0 : -1.1;
    const try_ = o ? 0 : -0.6 + Math.sin(now / 1800) * 0.12;
    const trx = o ? 0.04 : 0.12;

    this.cur.z += (tz - this.cur.z) * k * 0.85;
    this.cur.x += (tx - this.cur.x) * k;
    this.cur.ry += (try_ - this.cur.ry) * k;
    this.cur.rx += (trx - this.cur.rx) * k;

    this.ang.c += ((o ? -Math.PI * 0.985 : 0) - this.ang.c) * k * 1.1;
    const cProg = Math.abs(this.ang.c) / Math.PI;
    this.coverG.rotation.y = this.ang.c;
    this.coverG.position.z = THREE.MathUtils.lerp(0.2, -0.18, cProg);

    this.sheets.forEach((g, i) => {
      const target = this.spread >= i + 2 ? -(Math.PI * 0.985 - i * 0.008) : 0;
      this.ang.s[i] += (target - this.ang.s[i]) * k * 1.1;
      const p = Math.abs(this.ang.s[i]) / Math.PI;
      g.rotation.y = this.ang.s[i];
      g.position.z = THREE.MathUtils.lerp(0.14 - i * 0.024, -0.14 + i * 0.024, p);
      g.position.y = Math.sin(p * Math.PI) * 0.022;
    });

    this.book.position.x = this.cur.x;
    this.book.rotation.y = this.cur.ry + this.mx * 0.16;
    this.book.rotation.x = this.cur.rx + this.my * 0.09;
    this.book.position.y = this.reduced ? 0 : Math.sin(now / 1300) * 0.035;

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
