import * as THREE from 'three';

const ARTWORK_VERTEX = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const ARTWORK_FRAGMENT = `
  uniform sampler2D uTexture;
  uniform float uHasTexture;
  uniform float uSaturation;
  uniform float uHover;
  uniform float uLoaded;
  uniform vec3 uPlaceholderColor;
  varying vec2 vUv;

  void main() {
    if (uHasTexture < 0.5) {
      float pulse = 0.92 + 0.08 * sin((vUv.x + vUv.y) * 6.0);
      gl_FragColor = vec4(uPlaceholderColor * pulse, 1.0);
      return;
    }

    vec4 tex = texture2D(uTexture, vUv);
    float luma = dot(tex.rgb, vec3(0.299, 0.587, 0.114));
    vec3 gray = vec3(luma);
    vec3 color = mix(gray, tex.rgb, clamp(uSaturation, 0.0, 1.0));
    color *= (1.0 + uHover * 0.14);

    vec2 edge = abs(vUv - 0.5) * 2.0;
    float vig = 1.0 - smoothstep(0.78, 1.15, max(edge.x, edge.y)) * 0.12;
    color *= vig;

    vec3 finalRgb = mix(uPlaceholderColor, color, clamp(uLoaded, 0.0, 1.0));
    gl_FragColor = vec4(finalRgb, 1.0);
  }
`;

export function detectarCapacidadeWebGL() {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return { suportado: false, modoLeve: true, motivo: 'WebGL indisponível' };

    const isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
    const cores = navigator.hardwareConcurrency || 4;
    const mem = navigator.deviceMemory || 4;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const modoLeve = reduced || cores <= 2 || mem <= 2;

    return { suportado: true, modoLeve, isMobile, reduced };
  } catch {
    return { suportado: false, modoLeve: true, motivo: 'Erro ao inicializar contexto 3D' };
  }
}

export class GalleryScene {
  constructor({ canvas, capitulos, perfil, capacidade, onProgress, onSelectItem, onHoverItem, onRoomChange }) {
    this.canvas = canvas;
    this.capitulos = capitulos;
    this.perfil = perfil;
    this.capacidade = capacidade;
    this.onProgress = onProgress;
    this.onSelectItem = onSelectItem;
    this.onHoverItem = onHoverItem;
    this.onRoomChange = onRoomChange;

    this.modoLeve = Boolean(capacidade.modoLeve);
    this.reducedMotion = Boolean(capacidade.reduced);
    this.isMobile = Boolean(capacidade.isMobile);

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color('#180526');
    this.scene.fog = new THREE.FogExp2('#180526', 0.022);

    this.camera = new THREE.PerspectiveCamera(54, window.innerWidth / window.innerHeight, 0.1, 140);

    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: !this.modoLeve,
      powerPreference: 'high-performance',
    });
    const maxDpr = this.isMobile ? 1.5 : 2;
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, this.modoLeve ? 1.25 : maxDpr));
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;

    this.textureLoader = new THREE.TextureLoader();
    this.textureCache = new Map();
    this.artworks = [];
    this.interactables = [];
    this.roomAnchors = [];
    this.particles = null;

    this.targetT = 0;
    this.currentT = 0;
    this.activeRoomIndex = 0;
    this.pointer = new THREE.Vector2(0, 0);
    this.raycaster = new THREE.Raycaster();
    this.hoveredMesh = null;
    this.clock = new THREE.Clock();
    this.disposed = false;

    this._buildCurve();
    this._buildLights();
    this._buildArchitecture();
    this._buildRooms();
    this._buildParticles();
    this._bindEvents();

    // Pré-carrega essenciais (capa + sobre) para barra de progresso real
    this._preloadEssential().finally(() => {
      this._animate();
    });
  }

  _buildCurve() {
    const pts = [];
    const total = this.capitulos.length;
    const stepZ = 22;
    this.totalLength = (total - 1) * stepZ;

    this.capitulos.forEach((cap, idx) => {
      const z = -idx * stepZ;
      const x = Math.sin(idx * 0.75) * 1.4;
      const y = 1.65 + (idx % 2 === 0 ? 0 : 0.12);
      pts.push(new THREE.Vector3(x, y, z + 5.5));
      this.roomAnchors.push({
        index: idx,
        id: cap.id,
        z,
        t: idx / (total - 1),
        corAmbiente: new THREE.Color(cap.corAmbiente || '#180526'),
      });
    });

    this.curve = new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.35);
    const startPos = this.curve.getPointAt(0);
    this.camera.position.copy(startPos);
    this.camera.lookAt(startPos.x, 1.7, startPos.z - 8);
  }

  _buildLights() {
    this.ambientLight = new THREE.AmbientLight('#f6dff0', 0.95);
    this.scene.add(this.ambientLight);

    this.hemiLight = new THREE.HemisphereLight('#ffb3c6', '#180526', 0.85);
    this.scene.add(this.hemiLight);

    this.camLight = new THREE.PointLight('#ffd6e4', 1.5, 24, 1.6);
    this.camera.add(this.camLight);
    this.scene.add(this.camera);
  }

  _buildArchitecture() {
    const floorGeo = new THREE.PlaneGeometry(34, this.totalLength + 50);
    const floorMat = new THREE.MeshStandardMaterial({
      color: '#1b082b',
      roughness: 0.78,
      metalness: 0.12,
    });
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.set(0, -0.35, -this.totalLength / 2);
    this.scene.add(floor);

    // Pórticos leves com InstancedMesh para ritmo arquitetônico com apenas 1 draw call
    const archCount = this.capitulos.length;
    const pillarGeo = new THREE.BoxGeometry(0.28, 6.2, 0.28);
    const pillarMat = new THREE.MeshStandardMaterial({
      color: '#341145',
      roughness: 0.6,
      metalness: 0.25,
    });
    const pillars = new THREE.InstancedMesh(pillarGeo, pillarMat, archCount * 2);
    const dummy = new THREE.Object3D();

    for (let i = 0; i < archCount; i++) {
      const z = -i * 22 + 2.5;
      dummy.position.set(-7.6, 2.75, z);
      dummy.updateMatrix();
      pillars.setMatrixAt(i * 2, dummy.matrix);

      dummy.position.set(7.6, 2.75, z);
      dummy.updateMatrix();
      pillars.setMatrixAt(i * 2 + 1, dummy.matrix);
    }
    pillars.instanceMatrix.needsUpdate = true;
    this.scene.add(pillars);
  }

  _createArtworkFrame({ item, width, height, position, rotationY = 0, roomIndex, saturation = 1.0, tiltOnHover = false, kind = 'photo', roomId }) {
    const group = new THREE.Group();
    group.position.copy(position);
    group.rotation.y = rotationY;

    const frameGeo = new THREE.BoxGeometry(width + 0.16, height + 0.16, 0.08);
    const frameMat = new THREE.MeshStandardMaterial({
      color: roomId === 'casamento' ? '#4a2454' : '#260b38',
      roughness: 0.45,
      metalness: 0.35,
    });
    const frame = new THREE.Mesh(frameGeo, frameMat);
    group.add(frame);

    const artGeo = new THREE.PlaneGeometry(width, height);
    const artMat = new THREE.ShaderMaterial({
      vertexShader: ARTWORK_VERTEX,
      fragmentShader: ARTWORK_FRAGMENT,
      uniforms: {
        uTexture: { value: null },
        uHasTexture: { value: 0 },
        uSaturation: { value: saturation },
        uHover: { value: 0 },
        uLoaded: { value: 0 },
        uPlaceholderColor: { value: new THREE.Color('#2c1042') },
      },
    });

    const plane = new THREE.Mesh(artGeo, artMat);
    plane.position.z = 0.045;
    plane.userData = {
      kind,
      item,
      roomIndex,
      roomId,
      baseSaturation: saturation,
      tiltOnHover,
      group,
      baseZ: position.z,
      baseY: position.y,
      baseRotY: rotationY,
      artMat,
      loadedTier: null,
    };

    group.add(plane);
    this.scene.add(group);
    this.artworks.push(plane);
    this.interactables.push(plane);
    return plane;
  }

  _buildRooms() {
    this.capitulos.forEach((cap, roomIndex) => {
      const zCenter = -roomIndex * 22;

      if (cap.tipo === 'capa') {
        const aspect = this.perfil.capa.aspect || 1.77;
        const h = 3.2;
        const w = Math.min(5.4, h * aspect);
        this._createArtworkFrame({
          item: { ...this.perfil.capa, titulo: 'Giovanna Lobo — Capa', alt: this.perfil.capa.alt },
          width: w,
          height: h,
          position: new THREE.Vector3(0, 2.0, zCenter - 1.5),
          rotationY: 0,
          roomIndex,
          roomId: cap.id,
        });
      } else if (cap.tipo === 'sobre') {
        const aspect = this.perfil.sobreFoto.aspect || 1.5;
        const h = 3.0;
        const w = h * aspect;
        this._createArtworkFrame({
          item: { ...this.perfil.sobreFoto, titulo: 'Giovanna Lobo Caridade', alt: this.perfil.sobreFoto.alt },
          width: w,
          height: h,
          position: new THREE.Vector3(-1.8, 1.95, zCenter - 1.2),
          rotationY: 0.22,
          roomIndex,
          roomId: cap.id,
        });
      } else if (cap.tipo === 'galeria') {
        const fotos = cap.fotos || [];
        const isDocumental = cap.estiloSala === 'documental';
        const isEnergia = cap.estiloSala === 'energia';
        const saturation = isDocumental ? 0.08 : 1.0;

        // Dispor quadros em duas paredes laterais + fundo para evitar poluição
        const maxVisible = Math.min(fotos.length, 16);
        for (let i = 0; i < maxVisible; i++) {
          const foto = fotos[i];
          const side = i % 2 === 0 ? -1 : 1;
          const row = Math.floor(i / 2);
          const zOffset = -row * 2.15 + 4.5;
          const yOffset = cap.estiloSala === 'clara' ? 1.75 + (i % 3 === 0 ? 0.45 : -0.15) : 1.85;
          const aspect = foto.aspect || 0.8;
          const baseH = cap.estiloSala === 'retrato' ? 2.35 : 1.9;
          const w = Math.min(2.4, Math.max(1.15, baseH * aspect));
          const h = w / aspect;

          this._createArtworkFrame({
            item: foto,
            width: w,
            height: h,
            position: new THREE.Vector3(side * 4.45, yOffset, zCenter + zOffset),
            rotationY: side * -0.92,
            roomIndex,
            roomId: cap.id,
            saturation,
            tiltOnHover: isEnergia,
          });
        }
      } else if (cap.tipo === 'videos') {
        const videos = cap.videos || [];
        videos.forEach((vid, i) => {
          const col = i % 3;
          const row = Math.floor(i / 3);
          const x = (col - 1) * 3.1;
          const y = 2.65 - row * 1.65;
          const z = zCenter - 1.5 - row * 1.8;
          const poster = vid.poster || {};
          const aspect = poster.aspect || 0.5625;
          const h = aspect > 1 ? 1.35 : 1.75;
          const w = h * aspect;

          this._createArtworkFrame({
            item: {
              ...vid,
              w512: poster.w512,
              w1024: poster.w1024,
              w1920: poster.w1920,
            },
            width: w,
            height: h,
            position: new THREE.Vector3(x, y, z),
            rotationY: (1 - col) * 0.14,
            roomIndex,
            roomId: cap.id,
            kind: 'video',
          });
        });
      } else if (cap.tipo === 'contato') {
        // Placa central luminosa interativa para WhatsApp
        const geo = new THREE.BoxGeometry(3.8, 1.35, 0.18);
        const mat = new THREE.MeshStandardMaterial({
          color: '#3a0d47',
          emissive: '#ec4899',
          emissiveIntensity: 0.45,
          roughness: 0.3,
          metalness: 0.4,
        });
        const monument = new THREE.Mesh(geo, mat);
        monument.position.set(0, 1.85, zCenter - 1.5);
        monument.userData = {
          kind: 'contact',
          item: { titulo: 'Conversar no WhatsApp com Giovanna Lobo' },
          roomIndex,
          roomId: cap.id,
          baseZ: zCenter - 1.5,
          baseY: 1.85,
          baseRotY: 0,
        };
        this.scene.add(monument);
        this.interactables.push(monument);
      }
    });
  }

  _buildParticles() {
    if (this.modoLeve) return;
    const count = 180;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 16;
      positions[i * 3 + 1] = Math.random() * 5.2;
      positions[i * 3 + 2] = -Math.random() * (this.totalLength + 12) + 6;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.PointsMaterial({
      color: '#ffb3c6',
      size: 0.045,
      transparent: true,
      opacity: 0.45,
      depthWrite: false,
    });
    this.particles = new THREE.Points(geo, mat);
    this.scene.add(this.particles);
  }

  async _preloadEssential() {
    const essentials = this.artworks.filter((a) => a.userData.roomIndex <= 1);
    let done = 0;
    const total = Math.max(1, essentials.length);

    await Promise.all(
      essentials.map((mesh) =>
        this._loadArtworkTexture(mesh, 'w1024').finally(() => {
          done += 1;
          this.onProgress?.(Math.round((done / total) * 100));
        })
      )
    );
    this.onProgress?.(100);
  }

  _loadArtworkTexture(mesh, tier = 'w512') {
    const data = mesh.userData;
    const url = data.item?.[tier] || data.item?.w512 || data.item?.w1024;
    if (!url || data.loadedTier === tier) return Promise.resolve();
    if (data.loadingTier === tier) return Promise.resolve();

    data.loadingTier = tier;
    return new Promise((resolve) => {
      this.textureLoader.load(
        url,
        (tex) => {
          if (this.disposed) {
            tex.dispose();
            resolve();
            return;
          }
          tex.colorSpace = THREE.SRGBColorSpace;
          tex.minFilter = THREE.LinearMipmapLinearFilter;
          const prev = data.artMat.uniforms.uTexture.value;
          if (prev && prev !== tex) prev.dispose();
          data.artMat.uniforms.uTexture.value = tex;
          data.artMat.uniforms.uHasTexture.value = 1;
          data.artMat.uniforms.uLoaded.value = 1;
          data.loadedTier = tier;
          data.loadingTier = null;
          resolve();
        },
        undefined,
        () => {
          data.loadingTier = null;
          resolve();
        }
      );
    });
  }

  _disposeArtworkTexture(mesh) {
    const data = mesh.userData;
    const tex = data.artMat.uniforms.uTexture.value;
    if (tex) {
      tex.dispose();
      data.artMat.uniforms.uTexture.value = null;
      data.artMat.uniforms.uHasTexture.value = 0;
      data.artMat.uniforms.uLoaded.value = 0;
      data.loadedTier = null;
    }
  }

  _updateLazyTextures() {
    const camZ = this.camera.position.z;
    for (const mesh of this.artworks) {
      const dist = Math.abs(mesh.userData.baseZ - camZ);
      if (dist > 54 && mesh.userData.roomIndex > 1) {
        if (mesh.userData.loadedTier) this._disposeArtworkTexture(mesh);
      } else if (dist < 18 && !this.modoLeve) {
        this._loadArtworkTexture(mesh, 'w1024');
      } else if (dist < 38) {
        if (!mesh.userData.loadedTier) this._loadArtworkTexture(mesh, 'w512');
      }
    }
  }

  setTargetProgress(t) {
    this.targetT = Math.max(0, Math.min(1, t));
  }

  nudgeProgress(delta) {
    this.setTargetProgress(this.targetT + delta);
  }

  goToRoom(roomId) {
    const anchor = this.roomAnchors.find((r) => r.id === roomId);
    if (anchor) {
      this.setTargetProgress(anchor.t);
    }
  }

  setLowMode(enabled) {
    this.modoLeve = Boolean(enabled);
    const maxDpr = this.isMobile ? 1.5 : 2;
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, this.modoLeve ? 1.15 : maxDpr));
    if (this.particles) this.particles.visible = !this.modoLeve;
  }

  _bindEvents() {
    this._onResize = () => {
      this.camera.aspect = window.innerWidth / window.innerHeight;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(window.innerWidth, window.innerHeight);
    };

    this._onPointerMove = (e) => {
      this.pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      this.pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
    };

    this._onClick = () => {
      this.raycaster.setFromCamera(this.pointer, this.camera);
      const hits = this.raycaster.intersectObjects(this.interactables, false);
      if (hits.length > 0) {
        const hit = hits[0].object;
        if (hits[0].distance < 24) {
          this.onSelectItem?.(hit.userData);
        }
      }
    };

    window.addEventListener('resize', this._onResize);
    this.canvas.addEventListener('pointermove', this._onPointerMove);
    this.canvas.addEventListener('click', this._onClick);
  }

  _animate() {
    if (this.disposed) return;
    this._raf = requestAnimationFrame(() => this._animate());

    const dt = Math.min(0.05, this.clock.getDelta());
    const lerpSpeed = this.reducedMotion ? 1 : 0.085;
    this.currentT += (this.targetT - this.currentT) * lerpSpeed;

    const pos = this.curve.getPointAt(this.currentT);
    const lookT = Math.min(1, this.currentT + 0.045);
    const lookTarget = this.curve.getPointAt(lookT);

    const parallaxX = this.reducedMotion || this.isMobile ? 0 : this.pointer.x * 0.45;
    const parallaxY = this.reducedMotion || this.isMobile ? 0 : this.pointer.y * 0.22;

    this.camera.position.set(pos.x + parallaxX, pos.y + parallaxY, pos.z);
    this.camera.lookAt(lookTarget.x, 1.85, lookTarget.z - 8.5);

    // Atualiza cor ambiente da sala mais próxima
    let nearestIdx = 0;
    let bestDist = Infinity;
    for (const anchor of this.roomAnchors) {
      const d = Math.abs(anchor.t - this.currentT);
      if (d < bestDist) {
        bestDist = d;
        nearestIdx = anchor.index;
      }
    }

    if (nearestIdx !== this.activeRoomIndex) {
      this.activeRoomIndex = nearestIdx;
      this.onRoomChange?.(this.capitulos[nearestIdx], nearestIdx, this.currentT);
    }

    const targetBg = this.roomAnchors[nearestIdx].corAmbiente;
    this.scene.background.lerp(targetBg, 0.05);
    this.scene.fog.color.copy(this.scene.background);

    // Hover raycast
    this.raycaster.setFromCamera(this.pointer, this.camera);
    const hits = this.raycaster.intersectObjects(this.interactables, false);
    const newHover = hits.length > 0 && hits[0].distance < 22 ? hits[0].object : null;

    if (newHover !== this.hoveredMesh) {
      this.hoveredMesh = newHover;
      this.canvas.style.cursor = newHover ? 'pointer' : 'grab';
      this.onHoverItem?.(newHover ? newHover.userData : null);
    }

    // Anima quadros (hover/saturação documental/inclinação esportiva)
    for (const mesh of this.artworks) {
      const isHover = mesh === this.hoveredMesh;
      const mat = mesh.userData.artMat;
      const targetHover = isHover ? 1.0 : 0.0;
      mat.uniforms.uHover.value += (targetHover - mat.uniforms.uHover.value) * 0.14;

      const targetSat = isHover ? 1.0 : mesh.userData.baseSaturation;
      mat.uniforms.uSaturation.value += (targetSat - mat.uniforms.uSaturation.value) * 0.12;

      if (mesh.userData.tiltOnHover && !this.reducedMotion) {
        const targetRot = mesh.userData.baseRotY + (isHover ? 0.06 : 0);
        mesh.userData.group.rotation.y += (targetRot - mesh.userData.group.rotation.y) * 0.12;
      }
    }

    if (this.particles && !this.reducedMotion) {
      this.particles.rotation.y += dt * 0.015;
    }

    this._updateLazyTextures();
    this.renderer.render(this.scene, this.camera);
  }

  dispose() {
    this.disposed = true;
    cancelAnimationFrame(this._raf);
    window.removeEventListener('resize', this._onResize);
    this.canvas.removeEventListener('pointermove', this._onPointerMove);
    this.canvas.removeEventListener('click', this._onClick);
    for (const mesh of this.artworks) {
      this._disposeArtworkTexture(mesh);
      mesh.geometry.dispose();
      mesh.material.dispose();
    }
    this.renderer.dispose();
  }
}
