import * as THREE from 'three';

const PAPER = '#f3ede4';
const INK = '#1d1621';
const MUTED = '#6e6373';
const ACCENT = '#9e5368';
const RULE = 'rgba(29, 22, 33, 0.14)';

const W = 1200;
const H = 1640;
const TEX_SCALE = 1.5; // 1800 x 2460 px por página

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

function makeShadowTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const g = c.getContext('2d');
  const gr = g.createRadialGradient(128, 128, 12, 128, 128, 122);
  gr.addColorStop(0, 'rgba(8, 5, 11, 0.62)');
  gr.addColorStop(0.55, 'rgba(8, 5, 11, 0.22)');
  gr.addColorStop(1, 'rgba(8, 5, 11, 0)');
  g.fillStyle = gr;
  g.fillRect(0, 0, 256, 256);
  return new THREE.CanvasTexture(c);
}

function makePageEdgesTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 512;
  const g = c.getContext('2d');
  g.fillStyle = '#eae2d6';
  g.fillRect(0, 0, 256, 512);
  for (let x = 0; x < 256; x += 3) {
    const shade = 216 + Math.floor(Math.sin(x * 0.7) * 12);
    g.fillStyle = `rgb(${shade}, ${shade - 10}, ${shade - 20})`;
    g.fillRect(x, 0, 1.4, 512);
  }
  const gr = g.createLinearGradient(0, 0, 256, 0);
  gr.addColorStop(0, 'rgba(25, 16, 30, 0.22)');
  gr.addColorStop(0.5, 'rgba(255, 255, 255, 0)');
  gr.addColorStop(1, 'rgba(25, 16, 30, 0.16)');
  g.fillStyle = gr;
  g.fillRect(0, 0, 256, 512);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function easeInOutCubic(x) {
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

// Diagramação editorial impressa (sem cantoneiras decorativas nem molduras rococó)
function drawEditorialSheet(g, folio = '', sectionTag = 'PORTFÓLIO') {
  g.fillStyle = PAPER;
  g.fillRect(0, 0, W, H);

  // Sombra física da dobra central da lombada
  const gr = g.createLinearGradient(0, 0, W, 0);
  gr.addColorStop(0, 'rgba(28, 18, 34, 0.18)');
  gr.addColorStop(0.05, 'rgba(28, 18, 34, 0.05)');
  gr.addColorStop(0.14, 'rgba(28, 18, 34, 0)');
  gr.addColorStop(0.94, 'rgba(28, 18, 34, 0)');
  gr.addColorStop(1, 'rgba(28, 18, 34, 0.06)');
  g.fillStyle = gr;
  g.fillRect(0, 0, W, H);

  const margin = 84;

  // Cabeçalho corrente assimétrico + fio 1px
  g.fillStyle = MUTED;
  g.font = '500 17px "Plus Jakarta Sans", sans-serif';
  g.textAlign = 'left';
  g.fillText('GIOVANNA LOBO', margin, 82);

  g.textAlign = 'right';
  g.fillText(sectionTag, W - margin, 82);

  g.strokeStyle = RULE;
  g.lineWidth = 1.5;
  g.beginPath();
  g.moveTo(margin, 102);
  g.lineTo(W - margin, 102);
  g.stroke();

  if (folio) {
    g.beginPath();
    g.moveTo(margin, H - 96);
    g.lineTo(W - margin, H - 96);
    g.stroke();

    g.fillStyle = MUTED;
    g.font = '500 18px "Plus Jakarta Sans", sans-serif';
    g.textAlign = 'left';
    g.fillText('BRASÍLIA, DF', margin, H - 62);

    g.textAlign = 'right';
    g.font = 'italic 24px "Cormorant Garamond", Georgia, serif';
    g.fillText(folio, W - margin, H - 62);
  }
}

function wrapTextLeft(g, text, x, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let line = '';
  g.textAlign = 'left';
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

// Prancha fotográfica limpa sobre o papel (sem Polaroid inclinada nem barra escura pesada)
function drawPhotoPlate(g, img, x, y, w, h, { caption = '', grayscale = false, playBadge = false } = {}) {
  g.save();
  g.beginPath();
  g.rect(x, y, w, h);
  g.clip();

  if (grayscale) g.filter = 'grayscale(92%) contrast(1.05)';

  if (img && img.naturalWidth > 0) {
    const iw = img.naturalWidth;
    const ih = img.naturalHeight;
    const scale = Math.max(w / iw, h / ih);
    const dw = iw * scale;
    const dh = ih * scale;
    g.drawImage(img, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
  } else {
    g.fillStyle = '#261d2b';
    g.fillRect(x, y, w, h);
  }
  g.filter = 'none';

  if (playBadge) {
    g.fillStyle = 'rgba(21, 17, 24, 0.68)';
    g.beginPath();
    g.arc(x + w / 2, y + h / 2, 38, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = 'rgba(243, 237, 228, 0.85)';
    g.lineWidth = 2;
    g.stroke();

    g.fillStyle = '#f3ede4';
    g.beginPath();
    g.moveTo(x + w / 2 - 10, y + h / 2 - 15);
    g.lineTo(x + w / 2 + 18, y + h / 2);
    g.lineTo(x + w / 2 - 10, y + h / 2 + 15);
    g.closePath();
    g.fill();
  }
  g.restore();

  // Fio sutil de acabamento 1px
  g.strokeStyle = 'rgba(29, 22, 33, 0.12)';
  g.lineWidth = 1;
  g.strokeRect(x, y, w, h);

  if (caption) {
    g.fillStyle = MUTED;
    g.textAlign = 'left';
    g.font = 'italic 25px "Cormorant Garamond", Georgia, serif';
    g.fillText(caption, x, y + h + 30);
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
    this.camera = new THREE.PerspectiveCamera(38, window.innerWidth / window.innerHeight, 0.1, 60);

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
    this.renderer.toneMappingExposure = 1.02;
    this.maxAniso = Math.min(8, this.renderer.capabilities.getMaxAnisotropy());

    // Iluminação física natural de mesa editorial (sem luzes neon magenta/roxa)
    this.scene.add(new THREE.AmbientLight(0xf2ece4, 0.86));
    const key = new THREE.DirectionalLight(0xfffaf2, 1.05);
    key.position.set(-2.6, 4.8, 6.2);
    this.scene.add(key);

    const fill = new THREE.DirectionalLight(0xe6dfea, 0.42);
    fill.position.set(3.5, -1.5, 3.5);
    this.scene.add(fill);

    this.totalSpreads = 6;
    this.spread = 0;
    this.mx = 0;
    this.my = 0;
    this.coverProg = 0;
    this.sheetProgs = [0, 0, 0, 0, 0, 0];
    this.cur = { z: 9, x: -1.1, ry: -0.52, rx: 0.1 };
    this.disposed = false;
    this.textures = [];
    this.sheets = [];
    this.interactivePlanes = [];
    this.hotspots = [];
    this.raycaster = new THREE.Raycaster();
    this.pointer = new THREE.Vector2();
    this.lastTime = performance.now();

    this._initBook();
    this._bindEvents();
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
          document.fonts.load('500 64px "Cormorant Garamond"'),
          document.fonts.load('italic 32px "Cormorant Garamond"'),
          document.fonts.load('500 20px "Plus Jakarta Sans"'),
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

    const srcs = {
      capa: this.perfil.capa?.w1920 || this.perfil.capa?.w1024,
      sobre: this.perfil.sobreFoto?.w1920 || this.perfil.sobreFoto?.w1024,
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
        this.onProgress?.(12 + Math.round((loadedCount / keys.length) * 84));
      })
    );

    const tex = {};
    const M = 84;

    // CAPA EM TECIDO EDITORIAL FOSCO (sem clipart 3D, só tipografia, baixo-relevo e janela do vídeo real)
    {
      const [c, g] = createCanvas();
      g.fillStyle = '#1d1522';
      g.fillRect(0, 0, W, H);

      // Trama sutil de tecido encadernado
      g.strokeStyle = 'rgba(255, 255, 255, 0.016)';
      g.lineWidth = 1;
      for (let ly = 0; ly < H; ly += 5) {
        g.beginPath();
        g.moveTo(0, ly);
        g.lineTo(W, ly);
        g.stroke();
      }

      // Fio de baixo-relevo sóbrio
      g.strokeStyle = 'rgba(243, 237, 228, 0.22)';
      g.lineWidth = 1.5;
      g.strokeRect(56, 56, W - 112, H - 112);

      g.fillStyle = 'rgba(243, 237, 228, 0.62)';
      g.textAlign = 'center';
      g.font = '500 18px "Plus Jakarta Sans", sans-serif';
      g.fillText('MONOGRAFIA FOTOGRÁFICA & AUDIOVISUAL', W / 2, 148);

      g.fillStyle = '#f5efe8';
      g.font = '172px "Great Vibes", cursive';
      g.fillText('Giovanna Lobo', W / 2, 336);

      // Janela da imagem/vídeo real da capa
      drawPhotoPlate(g, imgs.capa, 175, 415, W - 350, 570);
      g.strokeStyle = 'rgba(243, 237, 228, 0.28)';
      g.lineWidth = 1.5;
      g.strokeRect(175, 415, W - 350, 570);

      g.fillStyle = '#e8dfd5';
      g.textAlign = 'center';
      g.font = 'italic 36px "Cormorant Garamond", Georgia, serif';
      g.fillText('Casamentos, retratos, documentário cultural e cobertura em tempo real.', W / 2, 1155);

      g.strokeStyle = 'rgba(243, 237, 228, 0.18)';
      g.beginPath();
      g.moveTo(W / 2 - 80, 1265);
      g.lineTo(W / 2 + 80, 1265);
      g.stroke();

      g.fillStyle = 'rgba(243, 237, 228, 0.58)';
      g.font = '500 18px "Plus Jakarta Sans", sans-serif';
      g.fillText('BRASÍLIA, DISTRITO FEDERAL', W / 2, 1340);
      tex.cover = makeTexture(c, this.maxAniso);
    }

    // GUARDA INTERNA ESQUERDA (SUMÁRIO EDITORIAL LIMPO)
    {
      const [c, g] = createCanvas();
      g.fillStyle = '#19131e';
      g.fillRect(0, 0, W, H);

      g.fillStyle = 'rgba(243, 237, 228, 0.5)';
      g.textAlign = 'left';
      g.font = '500 17px "Plus Jakarta Sans", sans-serif';
      g.fillText('SUMÁRIO DO ACERVO', 110, 160);

      g.fillStyle = '#f3ede4';
      g.font = '500 72px "Cormorant Garamond", Georgia, serif';
      g.fillText('Capítulos', 110, 250);

      const sumario = [
        ['01', 'Trajetória & Formação', 'Perfil'],
        ['02', 'Casamento', `${cas.length} fotografias`],
        ['03', 'Retrato', `${ret.length} fotografias`],
        ['04', 'Intervenção Cultural (2025)', `${intv.length} fotografias`],
        ['05', 'Red Bull UnB', `${rb.length} fotografias`],
        ['06', 'Festival Meskla (2026)', `${mes.length} fotografias`],
        ['07', 'Cobertura Real Time & Vídeos', `${this.videos.length} produções`],
        ['08', 'Contato & Agendamento', 'Brasília, DF'],
      ];

      sumario.forEach(([num, tit, meta], idx) => {
        const rowY = 390 + idx * 96;
        g.strokeStyle = 'rgba(243, 237, 228, 0.12)';
        g.lineWidth = 1;
        g.beginPath();
        g.moveTo(110, rowY - 52);
        g.lineTo(W - 110, rowY - 52);
        g.stroke();

        g.textAlign = 'left';
        g.fillStyle = '#d48c9e';
        g.font = '500 20px "Plus Jakarta Sans", sans-serif';
        g.fillText(num, 110, rowY);

        g.fillStyle = '#f3ede4';
        g.font = '400 36px "Cormorant Garamond", Georgia, serif';
        g.fillText(tit, 178, rowY);

        g.textAlign = 'right';
        g.fillStyle = 'rgba(243, 237, 228, 0.55)';
        g.font = 'italic 26px "Cormorant Garamond", Georgia, serif';
        g.fillText(meta, W - 110, rowY);
      });

      g.textAlign = 'left';
      g.fillStyle = 'rgba(243, 237, 228, 0.52)';
      g.font = '400 20px "Plus Jakarta Sans", sans-serif';
      g.fillText('Clique sobre uma fotografia para ampliá-la ou na folha para abrir o capítulo.', 110, 1450);
      tex.insideCover = makeTexture(c, this.maxAniso);
    }

    // s0f: Página 01 — Sobre Mim (Assimétrico, linhas divisórias reais, sem pílulas nem selo REC falso)
    {
      const [c, g] = createCanvas();
      drawEditorialSheet(g, '01', 'PERFIL & FORMAÇÃO');

      drawPhotoPlate(g, imgs.sobre, M, 148, 460, 560, { caption: 'Giovanna Lobo Caridade — Brasília, DF' });

      g.fillStyle = INK;
      g.textAlign = 'left';
      g.font = '500 68px "Cormorant Garamond", Georgia, serif';
      g.fillText('Trajetória', 590, 210);
      g.font = 'italic 54px "Cormorant Garamond", Georgia, serif';
      g.fillStyle = ACCENT;
      g.fillText('& Olhar', 590, 268);

      g.fillStyle = INK;
      g.font = '400 31px "Cormorant Garamond", Georgia, serif';
      let y = wrapTextLeft(
        g,
        'Fotógrafa e técnica em audiovisual baseada em Brasília-DF. Atua na documentação de casamentos, ensaios de retrato, eventos culturais, esportivos e entregas em tempo real para marcas e instituições.',
        590,
        345,
        W - 590 - M,
        44
      );

      g.fillStyle = MUTED;
      g.font = 'italic 30px "Cormorant Garamond", Georgia, serif';
      wrapTextLeft(
        g,
        '“Cada clique é uma escolha intencional para contar uma história autêntica.”',
        590,
        y + 56,
        W - 590 - M,
        42
      );

      // Tabela estruturada de formação (1px solid, zero badges/cards)
      const rows = [
        ['FORMAÇÃO TÉCNICA', 'Áudio e Vídeo — Instituto Federal de Brasília (IFB)'],
        ['GRADUAÇÃO', 'Comunicação Social · Audiovisual — Universidade de Brasília (UnB)'],
        ['ATUAÇÃO', 'Pupila Audiovisual — Empresa Júnior de Audiovisual da UnB'],
        ['DISPONIBILIDADE', 'Brasília-DF e deslocamento sob consulta'],
      ];
      let ty = 850;
      rows.forEach(([k, v]) => {
        g.strokeStyle = RULE;
        g.lineWidth = 1.5;
        g.beginPath();
        g.moveTo(M, ty);
        g.lineTo(W - M, ty);
        g.stroke();

        g.fillStyle = MUTED;
        g.textAlign = 'left';
        g.font = '600 17px "Plus Jakarta Sans", sans-serif';
        g.fillText(k, M, ty + 48);

        g.fillStyle = INK;
        g.textAlign = 'right';
        g.font = '400 30px "Cormorant Garamond", Georgia, serif';
        g.fillText(v, W - M, ty + 50);
        ty += 92;
      });

      g.strokeStyle = RULE;
      g.beginPath();
      g.moveTo(M, ty);
      g.lineTo(W - M, ty);
      g.stroke();

      g.fillStyle = INK;
      g.textAlign = 'right';
      g.font = '86px "Great Vibes", cursive';
      g.fillText('Giovanna Lobo', W - M, 1455);
      tex.s0f = makeTexture(c, this.maxAniso);
    }

    // s0b: Página 02 — Casamento (Abertura de capítulo)
    {
      const [c, g] = createCanvas();
      drawEditorialSheet(g, '02', '01 · CASAMENTO');

      drawPhotoPlate(g, imgs.cas0, M, 145, W - M * 2, 1060, {
        caption: `Cerimônia e celebração — Acervo completo com ${cas.length} fotografias`,
      });
      this._registerHotspot('s0b', M, 145, W - M * 2, 1060, { type: 'gallery', capId: 'casamento', index: 0 });

      g.fillStyle = INK;
      g.textAlign = 'left';
      g.font = '500 78px "Cormorant Garamond", Georgia, serif';
      g.fillText('Casamento', M, 1345);

      g.fillStyle = MUTED;
      g.font = '400 28px "Cormorant Garamond", Georgia, serif';
      g.fillText('Registro documental de cerimônias civis, religiosas e celebrações ao ar livre.', M, 1398);
      tex.s0b = makeTexture(c, this.maxAniso);
    }

    // s1f: Página 03 — Casamento (Pranchas assimétricas)
    {
      const [c, g] = createCanvas();
      drawEditorialSheet(g, '03', '01 · CASAMENTO');

      drawPhotoPlate(g, imgs.cas1, M, 145, 496, 610, { caption: '01 — Preparação e ambiente' });
      drawPhotoPlate(g, imgs.cas2, 620, 145, 496, 610, { caption: '02 — Espaço da cerimônia' });
      drawPhotoPlate(g, imgs.cas3, M, 825, 496, 560, { caption: '03 — Detalhes e altar' });
      drawPhotoPlate(g, imgs.cas4, 620, 825, 496, 560, { caption: `04 — Ver todas as ${cas.length} fotos ↗` });

      this._registerHotspot('s1f', M, 145, 496, 610, { type: 'gallery', capId: 'casamento', index: 1 });
      this._registerHotspot('s1f', 620, 145, 496, 610, { type: 'gallery', capId: 'casamento', index: 2 });
      this._registerHotspot('s1f', M, 825, 496, 560, { type: 'gallery', capId: 'casamento', index: 3 });
      this._registerHotspot('s1f', 620, 825, 496, 560, { type: 'gallery', capId: 'casamento', index: 4 });
      tex.s1f = makeTexture(c, this.maxAniso);
    }

    // s1b: Página 04 — Retrato (Composição 60/40)
    {
      const [c, g] = createCanvas();
      drawEditorialSheet(g, '04', '02 · RETRATO');

      g.fillStyle = INK;
      g.textAlign = 'left';
      g.font = '500 72px "Cormorant Garamond", Georgia, serif';
      g.fillText('Retrato', M, 195);

      g.fillStyle = MUTED;
      g.textAlign = 'right';
      g.font = 'italic 30px "Cormorant Garamond", Georgia, serif';
      g.fillText(`Direção e luz natural · ${ret.length} obras`, W - M, 190);

      drawPhotoPlate(g, imgs.ret0, M, 240, 610, 770, { caption: 'Ensaio externo em luz natural' });
      drawPhotoPlate(g, imgs.ret1, 726, 240, 390, 370);
      drawPhotoPlate(g, imgs.ret2, 726, 640, 390, 370);
      drawPhotoPlate(g, imgs.ret3, M, 1080, 496, 360, { caption: 'Retrato editorial' });
      drawPhotoPlate(g, imgs.ret4, 620, 1080, 496, 360, { caption: `Abrir série completa (${ret.length}) ↗` });

      this._registerHotspot('s1b', M, 240, 610, 770, { type: 'gallery', capId: 'retrato', index: 0 });
      this._registerHotspot('s1b', 726, 240, 390, 370, { type: 'gallery', capId: 'retrato', index: 1 });
      this._registerHotspot('s1b', 726, 640, 390, 370, { type: 'gallery', capId: 'retrato', index: 2 });
      this._registerHotspot('s1b', M, 1080, 496, 360, { type: 'gallery', capId: 'retrato', index: 3 });
      this._registerHotspot('s1b', 620, 1080, 496, 360, { type: 'gallery', capId: 'retrato', index: 4 });
      tex.s1b = makeTexture(c, this.maxAniso);
    }

    // s2f: Página 05 — Intervenção Cultural
    {
      const [c, g] = createCanvas();
      drawEditorialSheet(g, '05', '03 · DOCUMENTÁRIO CULTURAL');

      g.fillStyle = INK;
      g.textAlign = 'left';
      g.font = '500 68px "Cormorant Garamond", Georgia, serif';
      g.fillText('Intervenção Cultural', M, 195);

      g.fillStyle = MUTED;
      g.textAlign = 'right';
      g.font = 'italic 30px "Cormorant Garamond", Georgia, serif';
      g.fillText(`Cobertura documental · 2025 (${intv.length} fotos)`, W - M, 190);

      drawPhotoPlate(g, imgs.int0, M, 240, W - M * 2, 575, {
        grayscale: true,
        caption: 'Prancha em P&B — clique para visualizar o registro original em cores',
      });
      drawPhotoPlate(g, imgs.int1, M, 885, 324, 520, { grayscale: true });
      drawPhotoPlate(g, imgs.int2, 438, 885, 324, 520, { grayscale: true });
      drawPhotoPlate(g, imgs.int3, 792, 885, 324, 520, { grayscale: true, caption: `Série completa (${intv.length}) ↗` });

      this._registerHotspot('s2f', M, 240, W - M * 2, 575, { type: 'gallery', capId: 'intervencao', index: 0 });
      this._registerHotspot('s2f', M, 885, 324, 520, { type: 'gallery', capId: 'intervencao', index: 1 });
      this._registerHotspot('s2f', 438, 885, 324, 520, { type: 'gallery', capId: 'intervencao', index: 2 });
      this._registerHotspot('s2f', 792, 885, 324, 520, { type: 'gallery', capId: 'intervencao', index: 3 });
      tex.s2f = makeTexture(c, this.maxAniso);
    }

    // s2b: Página 06 — Red Bull UnB
    {
      const [c, g] = createCanvas();
      drawEditorialSheet(g, '06', '04 · ESPORTE & EVENTO');

      g.fillStyle = INK;
      g.textAlign = 'left';
      g.font = '500 68px "Cormorant Garamond", Georgia, serif';
      g.fillText('Red Bull UnB', M, 195);

      g.fillStyle = MUTED;
      g.textAlign = 'right';
      g.font = 'italic 30px "Cormorant Garamond", Georgia, serif';
      g.fillText(`Ação e atmosfera universitária · ${rb.length} fotos`, W - M, 190);

      drawPhotoPlate(g, imgs.rb0, M, 245, 496, 545, { caption: '01 — Movimento' });
      drawPhotoPlate(g, imgs.rb1, 620, 245, 496, 545, { caption: '02 — Competição' });
      drawPhotoPlate(g, imgs.rb2, M, 860, 496, 545, { caption: '03 — Público no campus' });
      drawPhotoPlate(g, imgs.rb3, 620, 860, 496, 545, { caption: `04 — Abrir cobertura (${rb.length}) ↗` });

      this._registerHotspot('s2b', M, 245, 496, 545, { type: 'gallery', capId: 'redbull', index: 0 });
      this._registerHotspot('s2b', 620, 245, 496, 545, { type: 'gallery', capId: 'redbull', index: 1 });
      this._registerHotspot('s2b', M, 860, 496, 545, { type: 'gallery', capId: 'redbull', index: 2 });
      this._registerHotspot('s2b', 620, 860, 496, 545, { type: 'gallery', capId: 'redbull', index: 3 });
      tex.s2b = makeTexture(c, this.maxAniso);
    }

    // s3f: Página 07 — Meskla 2026
    {
      const [c, g] = createCanvas();
      drawEditorialSheet(g, '07', '05 · PALCO & FESTIVAL');

      g.fillStyle = INK;
      g.textAlign = 'left';
      g.font = '500 68px "Cormorant Garamond", Georgia, serif';
      g.fillText('Meskla 2026', M, 195);

      g.fillStyle = MUTED;
      g.textAlign = 'right';
      g.font = 'italic 30px "Cormorant Garamond", Georgia, serif';
      g.fillText(`Palco, público e bastidores · ${mes.length} fotos`, W - M, 190);

      const mImgs = [imgs.mes0, imgs.mes1, imgs.mes2, imgs.mes3, imgs.mes4, imgs.mes5];
      const mCaps = ['Palco principal', 'Plateia', 'Bastidores', 'Iluminação de show', 'Performance', `Ver todas (${mes.length}) ↗`];
      mImgs.forEach((img, idx) => {
        const col = idx % 2;
        const row = Math.floor(idx / 2);
        const px = M + col * 536;
        const py = 245 + row * 410;
        drawPhotoPlate(g, img, px, py, 496, 350, { caption: mCaps[idx] });
        this._registerHotspot('s3f', px, py, 496, 350, { type: 'gallery', capId: 'meskla', index: idx });
      });
      tex.s3f = makeTexture(c, this.maxAniso);
    }

    // s3b: Página 08 — Cobertura Real Time
    {
      const [c, g] = createCanvas();
      drawEditorialSheet(g, '08', '06 · COBERTURA REAL TIME');

      g.fillStyle = INK;
      g.textAlign = 'left';
      g.font = '500 68px "Cormorant Garamond", Georgia, serif';
      g.fillText('Cobertura Real Time', M, 195);

      g.fillStyle = MUTED;
      g.textAlign = 'right';
      g.font = 'italic 30px "Cormorant Garamond", Georgia, serif';
      g.fillText('Captação, edição e entrega imediata', W - M, 190);

      drawPhotoPlate(g, imgs.vid0, M, 245, 486, 720, {
        playBadge: true,
        caption: 'I RELtratos — 50 anos do IREL/UnB (2026)',
      });
      drawPhotoPlate(g, imgs.vid1, 630, 245, 486, 720, {
        playBadge: true,
        caption: 'Ativação Frescatto — Super Sunshine Run (2026)',
      });

      this._registerHotspot('s3b', M, 245, 486, 720, { type: 'video', index: 0 });
      this._registerHotspot('s3b', 630, 245, 486, 720, { type: 'video', index: 2 });

      g.strokeStyle = RULE;
      g.beginPath();
      g.moveTo(M, 1055);
      g.lineTo(W - M, 1055);
      g.stroke();

      g.fillStyle = INK;
      g.font = '400 30px "Cormorant Garamond", Georgia, serif';
      let y = wrapTextLeft(
        g,
        'Operação completa durante o evento: captação vertical 9:16, seleção, montagem rápida e publicação nos canais oficiais enquanto a programação acontece.',
        M,
        1115,
        W - M * 2,
        42
      );
      g.fillStyle = ACCENT;
      g.font = 'italic 28px "Cormorant Garamond", Georgia, serif';
      g.fillText('Clique sobre qualquer quadro acima para assistir ao vídeo com áudio.', M, y + 65);
      tex.s3b = makeTexture(c, this.maxAniso);
    }

    // s4f: Página 09 — Redes Sociais, Vinhetas & Acadêmicos
    {
      const [c, g] = createCanvas();
      drawEditorialSheet(g, '09', '07 · AUDIOVISUAL & REDES');

      g.fillStyle = INK;
      g.textAlign = 'left';
      g.font = '500 68px "Cormorant Garamond", Georgia, serif';
      g.fillText('Redes & Vinhetas', M, 195);

      drawPhotoPlate(g, imgs.vid2, M, 245, 496, 360, { playBadge: true, caption: 'Vinheta de Formatura' });
      drawPhotoPlate(g, imgs.vid3, 620, 245, 496, 360, { playBadge: true, caption: 'Animação UP' });
      drawPhotoPlate(g, imgs.vid4, M, 680, 324, 485, { playBadge: true, caption: 'Campanha Natal UP' });
      drawPhotoPlate(g, imgs.vid5, 438, 680, 324, 485, { playBadge: true, caption: 'QSE.exp' });
      drawPhotoPlate(g, imgs.vid6, 792, 680, 324, 485, { playBadge: true, caption: 'Projeto 0729' });

      this._registerHotspot('s4f', M, 245, 496, 360, { type: 'video', index: 4 });
      this._registerHotspot('s4f', 620, 245, 496, 360, { type: 'video', index: 5 });
      this._registerHotspot('s4f', M, 680, 324, 485, { type: 'video', index: 6 });
      this._registerHotspot('s4f', 438, 680, 324, 485, { type: 'video', index: 7 });
      this._registerHotspot('s4f', 792, 680, 324, 485, { type: 'video', index: 8 });

      g.strokeStyle = RULE;
      g.beginPath();
      g.moveTo(M, 1255);
      g.lineTo(W - M, 1255);
      g.stroke();

      g.fillStyle = MUTED;
      g.font = '600 17px "Plus Jakarta Sans", sans-serif';
      g.textAlign = 'left';
      g.fillText('PRODUÇÕES ACADÊMICAS (UNB / IFB)', M, 1300);

      g.fillStyle = INK;
      g.font = '400 29px "Cormorant Garamond", Georgia, serif';
      g.fillText('Curta-metragem “Fico porque te amo”  ·  Videoclipe autoral  ·  Curta-ensaio documental', M, 1348);
      tex.s4f = makeTexture(c, this.maxAniso);
    }

    // s4b: Página 10 — Contato & Agendamento (Tabela editorial limpa, sem botões falsos desenhados)
    {
      const [c, g] = createCanvas();
      drawEditorialSheet(g, '10', '08 · CONTATO');

      g.fillStyle = INK;
      g.textAlign = 'left';
      g.font = '500 82px "Cormorant Garamond", Georgia, serif';
      g.fillText('Vamos conversar?', M, 245);

      g.fillStyle = MUTED;
      g.font = '400 34px "Cormorant Garamond", Georgia, serif';
      wrapTextLeft(
        g,
        'Para consultar disponibilidade de datas, solicitar orçamento de cobertura fotográfica, ensaio ou real time em Brasília-DF e região, escolha um canal direto abaixo:',
        M,
        320,
        W - M * 2,
        46
      );

      const canais = [
        ['WHATSAPP DIRETO', '+55 61 99408-8137 ↗', this.perfil.contatos.whatsappUrl],
        ['INSTAGRAM', '@pictures_gl ↗', this.perfil.contatos.instagramUrl],
        ['LINKEDIN', 'Giovanna Caridade ↗', this.perfil.contatos.linkedinUrl],
        ['E-MAIL', 'giovannaloboav@gmail.com', `mailto:${this.perfil.contatos.email}`],
      ];

      let cy = 530;
      canais.forEach(([rotulo, valor, url]) => {
        g.strokeStyle = RULE;
        g.lineWidth = 1.5;
        g.beginPath();
        g.moveTo(M, cy);
        g.lineTo(W - M, cy);
        g.stroke();

        g.fillStyle = MUTED;
        g.textAlign = 'left';
        g.font = '600 18px "Plus Jakarta Sans", sans-serif';
        g.fillText(rotulo, M, cy + 68);

        g.fillStyle = INK;
        g.textAlign = 'right';
        g.font = '500 40px "Cormorant Garamond", Georgia, serif';
        g.fillText(valor, W - M, cy + 72);

        this._registerHotspot('s4b', M, cy, W - M * 2, 118, { type: 'link', url });
        cy += 120;
      });

      g.strokeStyle = RULE;
      g.beginPath();
      g.moveTo(M, cy);
      g.lineTo(W - M, cy);
      g.stroke();

      g.fillStyle = INK;
      g.textAlign = 'left';
      g.font = '104px "Great Vibes", cursive';
      g.fillText('Giovanna Lobo', M, 1320);

      g.fillStyle = MUTED;
      g.font = 'italic 28px "Cormorant Garamond", Georgia, serif';
      g.fillText('Clique diretamente sobre qualquer linha da tabela acima para abrir o contato.', M, 1395);
      tex.s4b = makeTexture(c, this.maxAniso);
    }

    // s5f / s5b: Colofão final
    {
      const [c, g] = createCanvas();
      drawEditorialSheet(g, '', 'COLOFÃO');
      g.fillStyle = INK;
      g.textAlign = 'left';
      g.font = 'italic 44px "Cormorant Garamond", Georgia, serif';
      wrapTextLeft(
        g,
        '“Cada clique é uma escolha intencional para contar uma história autêntica.”',
        M,
        740,
        W - M * 2,
        60
      );
      g.fillStyle = MUTED;
      g.font = '500 18px "Plus Jakarta Sans", sans-serif';
      g.fillText('GIOVANNA LOBO CARIDADE  ·  FOTOGRAFIA & AUDIOVISUAL  ·  BRASÍLIA, DF', M, 910);
      tex.s5f = makeTexture(c, this.maxAniso);
    }
    {
      const [c, g] = createCanvas();
      g.fillStyle = PAPER;
      g.fillRect(0, 0, W, H);
      tex.s5b = makeTexture(c, this.maxAniso);
    }

    this.textures.push(...Object.values(tex));

    // Monta Livro Físico 3D (sem partículas de brilho flutuando)
    this.book = new THREE.Group();
    this.scene.add(this.book);

    const shadowTex = makeShadowTexture();
    this.textures.push(shadowTex);
    const shadowPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(5.6, 4.4),
      new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, opacity: 0.65, depthWrite: false })
    );
    shadowPlane.position.set(0.3, -1.75, -0.35);
    shadowPlane.rotation.x = -Math.PI / 2.2;
    this.book.add(shadowPlane);

    const clothMat = new THREE.MeshStandardMaterial({ color: 0x1d1522, roughness: 0.78, metalness: 0.04 });
    const brassMat = new THREE.MeshStandardMaterial({ color: 0xc996a3, roughness: 0.42, metalness: 0.62 });
    const papMat = new THREE.MeshStandardMaterial({ color: 0xf1ebe2, roughness: 0.92 });

    const cov = new THREE.Mesh(
      new THREE.BoxGeometry(2.3, 3.1, 0.065),
      [
        clothMat,
        clothMat,
        clothMat,
        clothMat,
        new THREE.MeshStandardMaterial({ map: tex.cover, roughness: 0.72 }),
        new THREE.MeshStandardMaterial({
          map: tex.insideCover,
          roughness: 0.82,
          emissive: 0xffffff,
          emissiveMap: tex.insideCover,
          emissiveIntensity: 0.1,
        }),
      ]
    );
    cov.position.set(1.12, 0, 0.04);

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

    const bk = new THREE.Mesh(new THREE.BoxGeometry(2.3, 3.1, 0.065), [
      clothMat,
      clothMat,
      clothMat,
      clothMat,
      papMat,
      clothMat,
    ]);
    bk.position.set(1.12, 0, -0.24);
    this.book.add(bk);

    const edgeTex = makePageEdgesTexture();
    this.textures.push(edgeTex);
    const edgeMat = new THREE.MeshStandardMaterial({
      map: edgeTex,
      roughness: 0.9,
      metalness: 0.02,
    });
    const blk = new THREE.Mesh(new THREE.BoxGeometry(2.18, 2.98, 0.18), [
      edgeMat,
      papMat,
      edgeMat,
      edgeMat,
      papMat,
      papMat,
    ]);
    blk.position.set(1.1, 0, -0.115);
    this.book.add(blk);

    const spine = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.24, 3.1, 20, 1, false, Math.PI / 2, Math.PI),
      clothMat
    );
    spine.position.set(-0.02, 0, -0.03);
    this.book.add(spine);

    [-0.95, 0.95].forEach((ry) => {
      const band = new THREE.Mesh(new THREE.TorusGeometry(0.241, 0.008, 8, 20, Math.PI), brassMat);
      band.position.set(-0.02, ry, -0.03);
      band.rotation.x = Math.PI / 2;
      band.rotation.z = Math.PI / 2;
      this.book.add(band);
    });

    const ribbon = new THREE.Mesh(
      new THREE.BoxGeometry(0.045, 0.38, 0.008),
      new THREE.MeshStandardMaterial({ color: 0x9e5368, roughness: 0.72 })
    );
    ribbon.position.set(1.52, -1.64, -0.06);
    ribbon.rotation.z = 0.05;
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
          roughness: 0.88,
          emissive: 0xffffff,
          emissiveMap: tex[t],
          emissiveIntensity: 0.12,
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
        const arch = Math.sin(u * Math.PI) * 0.22 * bend;
        const tipCurl = Math.pow(u, 2.2) * 0.12 * bend;
        const restingCurve = Math.sin(u * Math.PI) * 0.02 * (1 - bend);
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

  setSpread(n, triggerFlash = false, silent = false) {
    const prev = this.spread;
    const next = Math.max(0, Math.min(this.totalSpreads, n));
    if (next === prev) return;
    this.spread = next;
    this.onSpreadChange?.(next, (prev === 0 && next > 0) || triggerFlash, silent);
  }

  _fit(w, h) {
    const t = Math.tan((this.camera.fov * Math.PI) / 360);
    const base = Math.max(w / 2 / (t * this.camera.aspect), h / 2 / t);
    return base * (this.camera.aspect < 0.85 ? 1.24 : 1.15);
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
      this.canvas.style.cursor = 'pointer';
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

    const speed = this.reduced || this.modoLeve ? 10 : 1.6;
    const targetCover = this.spread >= 1 ? 1 : 0;
    const cDiff = targetCover - this.coverProg;
    if (Math.abs(cDiff) > 0.001) {
      this.coverProg += Math.sign(cDiff) * Math.min(Math.abs(cDiff), dt * speed);
    } else {
      this.coverProg = targetCover;
    }

    const cEase = easeInOutCubic(this.coverProg);
    this.coverG.rotation.y = -cEase * Math.PI * 0.985;
    this.coverG.position.z = THREE.MathUtils.lerp(0.2, -0.16, cEase);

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
      sObj.group.position.z = THREE.MathUtils.lerp(0.14 - i * 0.025, -0.025 + i * 0.025, p);
      sObj.group.position.y = Math.sin(p * Math.PI) * 0.022;
      this._deformSheet(sObj, p);
    });

    const k = this.reduced || this.modoLeve ? 0.25 : 0.085;
    const o = this.spread >= 1;
    const tz = o ? this._fit(4.7, 3.5) : this._fit(2.9, 3.6);
    const tx = o ? 0 : -1.1;
    // Livro estável (sem flutuação infinita artificial), respondendo apenas à postura física e ao cursor
    const try_ = o ? 0 : -0.46;
    const trx = o ? 0.03 : 0.08;

    this.cur.z += (tz - this.cur.z) * k * 0.85;
    this.cur.x += (tx - this.cur.x) * k;
    this.cur.ry += (try_ - this.cur.ry) * k;
    this.cur.rx += (trx - this.cur.rx) * k;

    this.book.position.x = this.cur.x;
    this.book.rotation.y = this.cur.ry + (this.reduced ? 0 : this.mx * 0.11);
    this.book.rotation.x = this.cur.rx + (this.reduced ? 0 : this.my * 0.06);
    this.book.position.y = 0.04;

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
