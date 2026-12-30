import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const canvas = document.getElementById('giovanna-3d-canvas');
if (canvas) {
  const container = canvas.parentElement;
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(container.clientWidth, container.clientHeight);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(36, container.clientWidth / container.clientHeight, 0.1, 100);
  camera.position.set(0, 0.55, 5.2);

  // Controles 3D reais para o visitante girar a bonequinha 360°
  const controls = new OrbitControls(camera, canvas);
  controls.enableZoom = false;
  controls.enablePan = false;
  controls.minPolarAngle = Math.PI * 0.35;
  controls.maxPolarAngle = Math.PI * 0.62;
  controls.dampingFactor = 0.06;
  controls.enableDamping = true;
  controls.target.set(0, 0.25, 0);

  // Iluminação de estúdio rosa e lilás
  scene.add(new THREE.AmbientLight(0xffe6f4, 1.35));

  const keyLight = new THREE.DirectionalLight(0xffffff, 2.0);
  keyLight.position.set(3, 5, 4);
  scene.add(keyLight);

  const pinkRim = new THREE.PointLight(0xff5ca8, 3.2, 12);
  pinkRim.position.set(-2.6, 2.2, 2.2);
  scene.add(pinkRim);

  const lilacRim = new THREE.PointLight(0xc084fc, 3.2, 12);
  lilacRim.position.set(2.8, 1.8, -1.8);
  scene.add(lilacRim);

  // Materiais
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xf4c2a3, roughness: 0.45, metalness: 0.02 });
  const hairMat = new THREE.MeshStandardMaterial({ color: 0xb8864b, roughness: 0.38, metalness: 0.08 });
  const topMat = new THREE.MeshStandardMaterial({ color: 0x1b1424, roughness: 0.55 });
  const metalMat = new THREE.MeshStandardMaterial({ color: 0xe9d5ff, roughness: 0.2, metalness: 0.85 });
  const eyeMat = new THREE.MeshStandardMaterial({ color: 0x2b1614, roughness: 0.15 });
  const eyeWhiteMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.2 });
  const lipMat = new THREE.MeshStandardMaterial({ color: 0xd96b86, roughness: 0.25 });
  const cheekMat = new THREE.MeshStandardMaterial({ color: 0xff8ab8, roughness: 0.6, transparent: true, opacity: 0.45 });

  // Vidro translúcido real para a câmera e acessórios
  const glassCameraMat = new THREE.MeshPhysicalMaterial({
    color: 0xd8b4fe,
    roughness: 0.16,
    metalness: 0.05,
    transmission: 0.72,
    thickness: 0.6,
    ior: 1.45,
    transparent: true,
    opacity: 0.92
  });

  const pinkBowMat = new THREE.MeshPhysicalMaterial({
    color: 0xff78be,
    roughness: 0.14,
    transmission: 0.55,
    thickness: 0.4,
    ior: 1.45,
    transparent: true,
    opacity: 0.94
  });

  const lensGlassMat = new THREE.MeshPhysicalMaterial({
    color: 0x9333ea,
    roughness: 0.08,
    metalness: 0.2,
    transmission: 0.65,
    ior: 1.5
  });

  // Grupo raiz da bonequinha 3D
  const character = new THREE.Group();
  scene.add(character);

  // --- TORSO E PESCOÇO ---
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.38, 1.05, 32), topMat);
  torso.position.y = -0.35;
  character.add(torso);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 0.3, 24), skinMat);
  neck.position.y = 0.25;
  character.add(neck);

  // --- CABEÇA ---
  const headGroup = new THREE.Group();
  headGroup.position.y = 0.78;
  character.add(headGroup);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.56, 36, 36), skinMat);
  head.scale.set(0.95, 1.04, 0.92);
  headGroup.add(head);

  // Bochechas rosadas
  const cheekGeo = new THREE.SphereGeometry(0.11, 16, 16);
  const cheekL = new THREE.Mesh(cheekGeo, cheekMat);
  cheekL.position.set(-0.28, -0.09, 0.42);
  cheekL.scale.set(1.2, 0.7, 0.3);
  const cheekR = cheekL.clone();
  cheekR.position.x = 0.28;
  headGroup.add(cheekL, cheekR);

  // Olhos 3D (com piscada)
  function createEye(x) {
    const g = new THREE.Group();
    g.position.set(x, 0.05, 0.45);
    const sclera = new THREE.Mesh(new THREE.SphereGeometry(0.1, 20, 20), eyeWhiteMat);
    sclera.scale.set(1, 1.15, 0.55);
    const iris = new THREE.Mesh(new THREE.SphereGeometry(0.068, 20, 20), eyeMat);
    iris.position.z = 0.04;
    const shine = new THREE.Mesh(new THREE.SphereGeometry(0.02, 12, 12), eyeWhiteMat);
    shine.position.set(0.025, 0.025, 0.095);
    g.add(sclera, iris, shine);
    return g;
  }
  const eyeL = createEye(-0.19);
  const eyeR = createEye(0.19);
  headGroup.add(eyeL, eyeR);

  // Sobrancelhas
  const browGeo = new THREE.TorusGeometry(0.09, 0.015, 8, 16, Math.PI * 0.75);
  const browL = new THREE.Mesh(browGeo, hairMat);
  browL.position.set(-0.19, 0.16, 0.47);
  browL.rotation.z = 0.35;
  const browR = browL.clone();
  browR.position.x = 0.19;
  browR.rotation.z = 0.4;
  headGroup.add(browL, browR);

  // Nariz + piercing delicado
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.06, 16, 16), skinMat);
  nose.position.set(0, -0.04, 0.52);
  nose.scale.set(0.9, 0.8, 0.9);
  const piercing = new THREE.Mesh(new THREE.SphereGeometry(0.013, 10, 10), metalMat);
  piercing.position.set(-0.042, -0.05, 0.55);
  headGroup.add(nose, piercing);

  // Sorriso 3D
  const smile = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.025, 12, 24, Math.PI), lipMat);
  smile.position.set(0, -0.17, 0.46);
  smile.rotation.z = Math.PI;
  smile.rotation.x = -0.15;
  headGroup.add(smile);

  // Óculos sem aro delicados (armação fina + lentes)
  const glassesGroup = new THREE.Group();
  glassesGroup.position.set(0, 0.04, 0.51);
  const lensGeo = new THREE.RingGeometry(0.001, 0.135, 24);
  const glassLensMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    roughness: 0.05,
    transmission: 0.85,
    transparent: true,
    opacity: 0.35,
    side: THREE.DoubleSide
  });
  const gLensL = new THREE.Mesh(lensGeo, glassLensMat);
  gLensL.position.set(-0.19, 0, 0);
  const gLensR = new THREE.Mesh(lensGeo, glassLensMat);
  gLensR.position.set(0.19, 0, 0);
  const bridge = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.12, 10), metalMat);
  bridge.rotation.z = Math.PI / 2;
  bridge.position.set(0, 0.02, 0.01);
  glassesGroup.add(gLensL, gLensR, bridge);
  headGroup.add(glassesGroup);

  // Cabelo longo castanho-dourado ondulado
  const hairTop = new THREE.Mesh(new THREE.SphereGeometry(0.59, 32, 32, 0, Math.PI * 2, 0, Math.PI * 0.58), hairMat);
  hairTop.position.set(0, 0.04, -0.02);
  hairTop.rotation.x = -0.18;
  headGroup.add(hairTop);

  const hairBack = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.68, 1.35, 28, 1, false, Math.PI * 0.65, Math.PI * 0.7), hairMat);
  hairBack.position.set(0, -0.45, -0.1);
  headGroup.add(hairBack);

  function createHairStrand(x, z, rotZ) {
    const strand = new THREE.Mesh(new THREE.CapsuleGeometry(0.14, 0.95, 8, 16), hairMat);
    strand.position.set(x, -0.42, z);
    strand.rotation.z = rotZ;
    return strand;
  }
  headGroup.add(createHairStrand(-0.46, 0.08, 0.14));
  headGroup.add(createHairStrand(0.46, 0.08, -0.14));
  headGroup.add(createHairStrand(-0.38, -0.22, 0.08));
  headGroup.add(createHairStrand(0.38, -0.22, -0.08));

  // Brincos de coração rosa glass
  const earringL = new THREE.Mesh(new THREE.OctahedronGeometry(0.06, 1), pinkBowMat);
  earringL.position.set(-0.54, -0.12, 0.04);
  const earringR = earringL.clone();
  earringR.position.x = 0.54;
  headGroup.add(earringL, earringR);

  // --- BRAÇO ESQUERDO SEGURANDO A CÂMERA GLASS 3D ---
  const leftArmGroup = new THREE.Group();
  leftArmGroup.position.set(-0.48, 0.05, 0.05);
  character.add(leftArmGroup);

  const leftArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.1, 0.52, 8, 16), skinMat);
  leftArm.position.set(-0.08, -0.24, 0.18);
  leftArm.rotation.set(-0.7, 0, 0.25);
  leftArmGroup.add(leftArm);

  // Câmera 3D em Vidro Rosa & Lilás
  const camGroup = new THREE.Group();
  camGroup.position.set(-0.18, -0.42, 0.48);
  camGroup.rotation.set(-0.1, 0.28, 0.05);
  const camBody = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.36, 0.22), glassCameraMat);
  const camLens = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.13, 0.16, 24), lensGlassMat);
  camLens.rotation.x = Math.PI / 2;
  camLens.position.z = 0.14;
  const bowL = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.12, 12), pinkBowMat);
  bowL.rotation.z = -Math.PI / 2;
  bowL.position.set(-0.22, 0.14, 0.12);
  const bowR = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.12, 12), pinkBowMat);
  bowR.rotation.z = Math.PI / 2;
  bowR.position.set(-0.12, 0.14, 0.12);
  camGroup.add(camBody, camLens, bowL, bowR);
  leftArmGroup.add(camGroup);

  // --- BRAÇO DIREITO ARTICULADO (DANDO OIZINHO!) ---
  const rightArmPivot = new THREE.Group();
  rightArmPivot.position.set(0.48, 0.06, 0.05);
  character.add(rightArmPivot);

  const upperArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.095, 0.36, 8, 16), skinMat);
  upperArm.position.set(0.18, 0.12, 0.08);
  upperArm.rotation.z = -0.85;
  rightArmPivot.add(upperArm);

  const forearmPivot = new THREE.Group();
  forearmPivot.position.set(0.36, 0.25, 0.14);
  rightArmPivot.add(forearmPivot);

  const forearm = new THREE.Mesh(new THREE.CapsuleGeometry(0.085, 0.32, 8, 16), skinMat);
  forearm.position.set(0.05, 0.22, 0.06);
  forearm.rotation.z = -0.15;
  forearmPivot.add(forearm);

  const hand = new THREE.Mesh(new THREE.SphereGeometry(0.11, 16, 16), skinMat);
  hand.scale.set(1.1, 1.2, 0.65);
  hand.position.set(0.09, 0.44, 0.09);
  forearmPivot.add(hand);

  // --- OBJETOS 3D GLASS FLUTUANDO AO REDOR ---
  const floatingCrystal1 = new THREE.Mesh(new THREE.OctahedronGeometry(0.16, 0), pinkBowMat);
  floatingCrystal1.position.set(-1.35, 1.15, -0.3);
  scene.add(floatingCrystal1);

  const floatingCrystal2 = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.045, 16, 32), glassCameraMat);
  floatingCrystal2.position.set(1.35, 0.95, -0.2);
  scene.add(floatingCrystal2);

  // Estado da animação de aceno ("oizinho")
  let waveBoostUntil = performance.now() + 4500;
  window.triggerGiovannaWave = () => {
    waveBoostUntil = performance.now() + 3200;
  };

  canvas.addEventListener('click', () => {
    window.triggerGiovannaWave();
  });

  // Resize responsivo
  const onResize = () => {
    if (!container) return;
    const w = container.clientWidth;
    const h = container.clientHeight;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  };
  window.addEventListener('resize', onResize);

  // Loop de animação 60fps
  const clock = new THREE.Clock();
  function animate() {
    requestAnimationFrame(animate);
    const t = clock.getElapsedTime();
    const now = performance.now();
    const isWavingActive = now < waveBoostUntil;

    // Respiração suave do corpo
    character.position.y = Math.sin(t * 1.8) * 0.05;
    headGroup.rotation.z = Math.sin(t * 1.4) * 0.04;
    headGroup.rotation.y = Math.sin(t * 0.8) * 0.08;

    // Piscada natural a cada ~3.5s
    const blinkCycle = t % 3.6;
    const eyeScaleY = blinkCycle > 3.45 ? 0.1 : 1.0;
    eyeL.scale.y = eyeScaleY;
    eyeR.scale.y = eyeScaleY;

    // Aceno amigável ("oizinho") constante suave, mais animado ao entrar ou clicar
    const waveSpeed = isWavingActive ? 6.5 : 3.2;
    const waveAmp = isWavingActive ? 0.42 : 0.22;
    forearmPivot.rotation.z = Math.sin(t * waveSpeed) * waveAmp;
    rightArmPivot.rotation.z = isWavingActive ? 0.12 : 0.0;

    // Cristais 3D flutuando
    floatingCrystal1.rotation.y = t * 0.8;
    floatingCrystal1.position.y = 1.15 + Math.sin(t * 1.6) * 0.1;
    floatingCrystal2.rotation.x = t * 0.6;
    floatingCrystal2.rotation.y = t * 0.9;
    floatingCrystal2.position.y = 0.95 + Math.cos(t * 1.4) * 0.1;

    controls.update();
    renderer.render(scene, camera);
  }
  animate();
}
