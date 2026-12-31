import * as THREE from 'three';

const PAPER = '#f6efe6';
const W = 768;
const H = 1050;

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

function drawPaper(g) {
  g.fillStyle = PAPER;
  g.fillRect(0, 0, W, H);
  const gr = g.createLinearGradient(0, 0, W, 0);
  gr.addColorStop(0, 'rgba(120, 80, 60, 0.12)');
  gr.addColorStop(0.08, 'rgba(120, 80, 60, 0)');
  g.fillStyle = gr;
  g.fillRect(0, 0, W, H);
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
  g.font = 'italic 30px "EB Garamond", Georgia, serif';
  g.fillText(text, W / 2, y);
}

function drawImageCover(g, img, x, y, w, h, label = '', grayscale = false) {
  g.save();
  g.beginPath();
  g.rect(x, y, w, h);
  g.clip();

  if (grayscale) {
    g.filter = 'grayscale(85%) contrast(1.05)';
  }

  if (img && img.naturalWidth > 0) {
    const iw = img.naturalWidth;
    const ih = img.naturalHeight;
    const scale = Math.max(w / iw, h / ih);
    const dw = iw * scale;
    const dh = ih * scale;
    const dx = x + (w - dw) / 2;
    const dy = y + (h - dh) / 2;
    g.drawImage(img, dx, dy, dw, dh);
  } else {
    const gr = g.createLinearGradient(x, y, x + w, y + h);
    gr.addColorStop(0, '#3b1d52');
    gr.addColorStop(1, '#e56b9d');
    g.fillStyle = gr;
    g.fillRect(x, y, w, h);
  }
  g.filter = 'none';

  // Moldura sutil interna
  g.strokeStyle = 'rgba(42, 21, 56, 0.14)';
  g.lineWidth = 2;
  g.strokeRect(x + 1, y + 1, w - 2, h - 2);

  if (label) {
    const bar = g.createLinearGradient(0, y + h - 70, 0, y + h);
    bar.addColorStop(0, 'rgba(20, 11, 28, 0)');
    bar.addColorStop(1, 'rgba(20, 11, 28, 0.72)');
    g.fillStyle = bar;
    g.fillRect(x, y + h - 70, w, 70);

    g.fillStyle = 'rgba(255, 255, 255, 0.94)';
    g.font = 'italic 28px "EB Garamond", Georgia, serif';
    g.textAlign = 'center';
    g.fillText(label, x + w / 2, y + h - 18);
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
  constructor({ canvas, capitulos, perfil, videos, capacidade, onProgress, onSpreadChange, onOpenGallery }) {
    this.canvas = canvas;
    this.capitulos = capitulos;
    this.perfil = perfil;
    this.videos = videos;
    this.capacidade = capacidade;
    this.onProgress = onProgress;
    this.onSpreadChange = onSpreadChange;
    this.onOpenGallery = onOpenGallery;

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

    this.scene.add(new THREE.AmbientLight(0xcdb6e6, 0.8));
    const key = new THREE.DirectionalLight(0xffffff, 0.92);
    key.position.set(-3, 4, 6);
    this.scene.add(key);

    const rim = new THREE.PointLight(0xe56b9d, 1.35, 16);
    rim.position.set(3, -1, 3);
    this.scene.add(rim);

    // Estado do livro: 0 = capa fechada; 1..6 = aberturas (spreads)
    this.totalSpreads = 6;
    this.spread = 0;
    this.mx = 0;
    this.my = 0;
    this.ang = { c: 0, s: [0, 0, 0, 0, 0, 0] };
    this.cur = { z: 9, x: -1.1, ry: -0.6, rx: 0.12 };
    this.disposed = false;
    this.textures = [];
    this.sheets = [];

    this._initBook();
    this._bindEvents();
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
      // prossegue com fallback de fonte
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

    // Capa
    {
      const [c, g] = createCanvas();
      const gr = g.createLinearGradient(0, 0, W, H);
      gr.addColorStop(0, '#3b1d52');
      gr.addColorStop(1, '#1d0f2b');
      g.fillStyle = gr;
      g.fillRect(0, 0, W, H);

      g.strokeStyle = 'rgba(229, 107, 157, 0.72)';
      g.lineWidth = 3;
      g.strokeRect(42, 42, W - 84, H - 84);
      g.strokeRect(54, 54, W - 108, H - 108);

      g.fillStyle = '#f0b3cf';
      g.textAlign = 'center';
      g.font = '126px "Great Vibes", cursive';
      g.fillText('Giovanna', W / 2, 430);
      g.fillText('Lobo', W / 2, 555);

      g.strokeStyle = '#f0b3cf';
      g.lineWidth = 4;
      g.beginPath();
      g.arc(W / 2, 725, 54, 0, Math.PI * 2);
      g.stroke();
      g.beginPath();
      g.arc(W / 2, 725, 22, 0, Math.PI * 2);
      g.stroke();
      g.strokeRect(W / 2 - 84, 675, 168, 100);

      g.fillStyle = '#d9c3ec';
      g.font = 'italic 36px "EB Garamond", Georgia, serif';
      g.fillText('Portfólio de Fotografia & Audiovisual', W / 2, 910);
      tex.cover = makeTexture(c);
    }

    // Folha 0 Frente: Sobre Mim (com foto real sem quadrado cinza!)
    {
      const [c, g] = createCanvas();
      drawPaper(g);
      drawTitle(g, 'Sobre mim', 110, 68);
      g.fillStyle = '#e56b9d';
      g.fillRect(W / 2 - 44, 136, 88, 4);

      drawImageCover(g, imgs.sobre, 164, 170, 440, 290);

      g.fillStyle = '#3a2a48';
      g.textAlign = 'center';
      g.font = '32px "EB Garamond", Georgia, serif';
      let y = wrapText(
        g,
        'Fotógrafa e audiovisual em Brasília-DF. Técnica em Áudio e Vídeo pelo IFB, graduanda em Audiovisual na UnB e integrante da Pupila Audiovisual.',
        W / 2,
        525,
        600,
        44
      );
      g.fillStyle = '#e56b9d';
      g.font = 'italic 34px "EB Garamond", Georgia, serif';
      wrapText(g, '“Transformando visões em realidade.”', W / 2, y + 72, 600, 44);

      g.fillStyle = '#2a1538';
      g.font = '86px "Great Vibes", cursive';
      g.fillText('Giovanna', W / 2, 945);
      tex.s0f = makeTexture(c);
    }

    // Folha 0 Verso: Casamento (Capa do capítulo)
    {
      const [c, g] = createCanvas();
      drawPaper(g);
      drawImageCover(g, imgs.cas0, 60, 72, W - 120, H - 255);
      drawTitle(g, 'Casamento', H - 96, 58);
      drawCaption(g, `Cerimônia, emoção e luz afetiva • ${cas.length} fotos`, H - 44);
      tex.s0b = makeTexture(c);
    }

    // Folha 1 Frente: Casamento (Destaques)
    {
      const [c, g] = createCanvas();
      drawPaper(g);
      drawImageCover(g, imgs.cas1, 60, 60, W - 120, 440, 'Cerimônia');
      drawImageCover(g, imgs.cas2, 60, 526, W - 120, 390, 'Celebrando o amor');
      drawCaption(g, `Clique em “Ver galeria completa” para abrir as ${cas.length} fotos`, H - 56);
      tex.s1f = makeTexture(c);
    }

    // Folha 1 Verso: Retrato
    {
      const [c, g] = createCanvas();
      drawPaper(g);
      drawImageCover(g, imgs.ret0, 60, 72, W - 120, H - 255);
      drawTitle(g, 'Retrato', H - 96, 58);
      drawCaption(g, `Ensaios guiados pela luz natural • ${ret.length} fotos`, H - 44);
      tex.s1b = makeTexture(c);
    }

    // Folha 2 Frente: Retrato (Destaques)
    {
      const [c, g] = createCanvas();
      drawPaper(g);
      drawTitle(g, 'Ensaios & Retratos', 110, 54);
      drawImageCover(g, imgs.ret1, 60, 155, W - 120, 370, 'Expressão');
      drawImageCover(g, imgs.ret2, 60, 550, W - 120, 370, 'Luz natural');
      drawCaption(g, `Retrato • ${ret.length} obras em alta resolução`, H - 54);
      tex.s2f = makeTexture(c);
    }

    // Folha 2 Verso: Intervenção Cultural
    {
      const [c, g] = createCanvas();
      drawPaper(g);
      drawTitle(g, 'Intervenção Cultural', 110, 52);
      drawImageCover(g, imgs.int0, 60, 155, W - 120, 385, '', true);
      drawImageCover(g, imgs.int1, 60, 560, 314, 345, '', true);
      drawImageCover(g, imgs.int2, 394, 560, 314, 345, '', true);
      drawCaption(g, `Cobertura documental • 2025 (${intv.length} fotos)`, H - 54);
      tex.s2b = makeTexture(c);
    }

    // Folha 3 Frente: Red Bull UnB
    {
      const [c, g] = createCanvas();
      drawPaper(g);
      drawTitle(g, 'Red Bull UnB', 110, 56);
      drawImageCover(g, imgs.rb0, 60, 155, W - 120, 375, 'Energia & Movimento');
      drawImageCover(g, imgs.rb1, 60, 550, W - 120, 365, 'Esporte Universitário');
      drawCaption(g, `Cobertura esportiva • ${rb.length} fotos`, H - 54);
      tex.s3f = makeTexture(c);
    }

    // Folha 3 Verso: Meskla 2026
    {
      const [c, g] = createCanvas();
      drawPaper(g);
      drawTitle(g, 'Meskla 2026', 110, 56);
      drawImageCover(g, imgs.mes0, 60, 155, 314, 355, 'Palco');
      drawImageCover(g, imgs.mes1, 394, 155, 314, 355, 'Público');
      drawImageCover(g, imgs.mes2, 60, 535, 314, 355, 'Bastidores');
      drawImageCover(g, imgs.mes3, 394, 535, 314, 355, 'Atmosfera');
      drawCaption(g, `Palco, público e bastidores • ${mes.length} fotos`, H - 54);
      tex.s3b = makeTexture(c);
    }

    // Folha 4 Frente: Vídeos & Cobertura Real Time
    {
      const [c, g] = createCanvas();
      drawPaper(g);
      drawTitle(g, 'Vídeos & Real Time', 110, 52);
      drawImageCover(g, imgs.vid0, 60, 155, 314, 355, 'I RELtratos (UnB)');
      drawImageCover(g, imgs.vid1, 394, 155, 314, 355, 'Frescatto Run');
      drawImageCover(g, imgs.vid2, 60, 535, 314, 355, 'Vinheta Formatura');
      drawImageCover(g, imgs.vid3, 394, 535, 314, 355, 'QSE.exp & UP');
      drawCaption(g, `Clique em “Assistir vídeos” (${this.videos.length} produções)`, H - 54);
      tex.s4f = makeTexture(c);
    }

    // Folha 4 Verso: Contato
    {
      const [c, g] = createCanvas();
      drawPaper(g);
      drawTitle(g, 'Vamos conversar?', 215, 64);
      g.fillStyle = '#e56b9d';
      g.fillRect(W / 2 - 44, 248, 88, 4);

      g.fillStyle = '#3a2a48';
      g.textAlign = 'center';
      g.font = '34px "EB Garamond", Georgia, serif';
      wrapText(
        g,
        'Casamentos, retratos, cobertura real time e eventos em Brasília e região.',
        W / 2,
        355,
        560,
        48
      );

      g.fillStyle = '#2a1538';
      g.font = 'italic 38px "EB Garamond", Georgia, serif';
      g.fillText('@pictures_gl', W / 2, 560);
      g.fillText('WhatsApp +55 61 99408-8137', W / 2, 625);
      g.font = 'italic 32px "EB Garamond", Georgia, serif';
      g.fillText('giovannaloboav@gmail.com', W / 2, 690);

      g.fillStyle = '#e56b9d';
      g.font = '96px "Great Vibes", cursive';
      g.fillText('Giovanna', W / 2, 875);
      tex.s4b = makeTexture(c);
    }

    // Folha 5 Frente / Verso (Contracapa interna)
    {
      const [c, g] = createCanvas();
      drawPaper(g);
      g.fillStyle = '#3a2a48';
      g.textAlign = 'center';
      g.font = 'italic 36px "EB Garamond", Georgia, serif';
      wrapText(
        g,
        '“Cada clique é uma escolha intencional para contar uma história autêntica.”',
        W / 2,
        420,
        520,
        50
      );
      g.fillStyle = '#e56b9d';
      g.font = '76px "Great Vibes", cursive';
      g.fillText('GL', W / 2, 620);
      tex.s5f = makeTexture(c);
    }
    {
      const [c, g] = createCanvas();
      drawPaper(g);
      g.fillStyle = 'rgba(42, 21, 56, 0.35)';
      g.textAlign = 'center';
      g.font = '84px "Great Vibes", cursive';
      g.fillText('GL', W / 2, H / 2);
      tex.s5b = makeTexture(c);
    }

    this.textures = Object.values(tex);

    // Monta geometria 3D do Livro
    this.book = new THREE.Group();
    this.scene.add(this.book);

    const lea = new THREE.MeshStandardMaterial({ color: 0x2a1538, roughness: 0.55 });
    const pap = new THREE.MeshStandardMaterial({ color: 0xf3ebe0, roughness: 0.9 });

    const cov = new THREE.Mesh(
      new THREE.BoxGeometry(2.3, 3.1, 0.06),
      [
        lea,
        lea,
        lea,
        lea,
        new THREE.MeshStandardMaterial({ map: tex.cover, roughness: 0.48 }),
        pap,
      ]
    );
    cov.position.set(1.12, 0, 0.04);
    this.coverG = new THREE.Group();
    this.coverG.position.z = 0.22;
    this.coverG.add(cov);
    this.book.add(this.coverG);

    const bk = new THREE.Mesh(new THREE.BoxGeometry(2.3, 3.1, 0.06), [lea, lea, lea, lea, pap, lea]);
    bk.position.set(1.12, 0, -0.32);
    this.book.add(bk);

    const blk = new THREE.Mesh(new THREE.BoxGeometry(2.15, 2.95, 0.09), pap);
    blk.position.set(1.1, 0, -0.24);
    this.book.add(blk);

    const spine = new THREE.Mesh(new THREE.BoxGeometry(0.08, 3.1, 0.56), lea);
    spine.position.set(-0.03, 0, -0.05);
    this.book.add(spine);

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
      const back = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 2.95), mat(p[1]));
      back.position.set(1.1, 0, -0.003);
      back.rotation.y = Math.PI;
      g.add(front, back);
      this.book.add(g);
      return g;
    });

    this.onProgress?.(100);
    this._animate(0);
  }

  setSpread(n) {
    const next = Math.max(0, Math.min(this.totalSpreads, n));
    this.spread = next;
    this.onSpreadChange?.(next);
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
    this.coverG.rotation.y = this.ang.c;

    this.sheets.forEach((g, i) => {
      const target = this.spread >= i + 2 ? -(Math.PI * 0.985 - i * 0.01) : 0;
      this.ang.s[i] += (target - this.ang.s[i]) * k * 1.1;
      g.rotation.y = this.ang.s[i];
      g.position.y = Math.sin((Math.abs(this.ang.s[i]) / Math.PI) * Math.PI) * 0.02;
    });

    this.book.position.x = this.cur.x;
    this.book.rotation.y = this.cur.ry + this.mx * 0.16;
    this.book.rotation.x = this.cur.rx + this.my * 0.09;
    this.book.position.y = this.reduced ? 0 : Math.sin(now / 1300) * 0.035;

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
