import * as THREE from 'three';
import { CSS3DRenderer, CSS3DObject } from 'three/examples/jsm/renderers/CSS3DRenderer.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import gsap from 'gsap';
import { COLORS, SCR, MODELS, PORTFOLIO_URL, USE_LIVE_IFRAME, SCREENSHOT_PATH } from './config';

export interface IntroSceneOptions {
  glCanvas: HTMLCanvasElement;
  cssContainer: HTMLElement;
  scanOverlay: HTMLElement;
  gradeOverlay: HTMLElement;
  dofOverlay: HTMLElement;
  vigOverlay: HTMLElement;
  grainOverlay: HTMLElement;
  flashOverlay: HTMLElement;
  uiOverlay: HTMLElement;
  skipButton: HTMLElement;
  onProgress?: (ratio: number) => void;
  onReady?: () => void;
  onReveal?: () => void;
}

export class IntroScene {
  private options: IntroSceneOptions;
  private scene: THREE.Scene;
  private cssScene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private renderer: THREE.WebGLRenderer;
  private cssRenderer: CSS3DRenderer;
  private clock: THREE.Clock;
  private look: THREE.Vector3;
  private raycaster: THREE.Raycaster;
  private mouse: THREE.Vector2;
  private parallax: THREE.Vector2;
  private hoverTarget: string | null = null;
  private isEntered = false;
  private isBusy = false;
  private animFrameId: number | null = null;
  private disposers: Array<() => void> = [];

  // Important dynamic scene elements
  private monitorGroup!: THREE.Group;
  private glassMesh!: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>;
  private holeMesh!: THREE.Mesh;
  private frameWrap!: HTMLDivElement;
  private stageElement!: HTMLIFrameElement | HTMLImageElement;
  private knob1: THREE.Mesh | null = null;
  private ledMesh!: THREE.Mesh<THREE.SphereGeometry, THREE.MeshBasicMaterial>;
  private headphonesGroup!: THREE.Group;
  private proceduralParts: Record<string, THREE.Object3D[]> = {};
  private activeTag: string | null = null;
  private woodMaterial!: THREE.MeshStandardMaterial;

  constructor(options: IntroSceneOptions) {
    this.options = options;
    this.clock = new THREE.Clock();
    this.look = new THREE.Vector3(0, 1.5, 0);
    this.raycaster = new THREE.Raycaster();
    this.mouse = new THREE.Vector2(-9, -9);
    this.parallax = new THREE.Vector2(0, 0);

    // 1. WebGL Scene & Renderer
    this.scene = new THREE.Scene();
    this.renderer = new THREE.WebGLRenderer({
      canvas: options.glCanvas,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    this.renderer.setClearColor(0x000000, 0);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    this.renderer.outputColorSpace = THREE.SRGBColorSpace;

    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 0.82;
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

    // 2. CSS3D Scene & Renderer
    this.cssScene = new THREE.Scene();
    this.cssRenderer = new CSS3DRenderer();
    options.cssContainer.appendChild(this.cssRenderer.domElement);

    // 3. Camera
    this.camera = new THREE.PerspectiveCamera(36, 1, 0.1, 60);

    // 4. Build monitor display in CSS3D
    this.buildCss3dMonitor();

    // 5. Build 3D environment & procedural geometry
    this.buildLighting();
    this.buildProceduralScene();

    // 6. Bind events & resize
    this.setupEventListeners();
    this.resize();
    this.camera.position.copy(this.getHomePosition());

    // 7. Load external GLB models and track progress
    this.loadModels();

    // 8. Start render loop
    this.startLoop();
  }

  private isMobile(): boolean {
    return window.innerWidth < 700;
  }

  private getHomePosition(): THREE.Vector3 {
    return new THREE.Vector3(0.1, 1.6, this.isMobile() ? 9.0 : 6.6);
  }

  private getEndPosition(): THREE.Vector3 {
    const t = Math.tan(THREE.MathUtils.degToRad(this.camera.fov / 2));
    const d = Math.max(SCR.h / 2 / t, SCR.w / 2 / (t * this.camera.aspect)) * 1.0;
    return new THREE.Vector3(0, SCR.y, SCR.z + d);
  }

  private createTexture(w: number, h: number, draw: (ctx: CanvasRenderingContext2D, width: number, height: number) => void): THREE.CanvasTexture {
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      draw(ctx, w, h);
    }
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 8;
    return texture;
  }

  private createRoundedBoxGeometry(w: number, h: number, d: number, r = 0.04, b = 0.008): THREE.BufferGeometry {
    const s = new THREE.Shape();
    const x = -w / 2 + b;
    const y = -h / 2 + b;
    const W = w - 2 * b;
    const H = h - 2 * b;

    s.moveTo(x + r, y);
    s.lineTo(x + W - r, y);
    s.quadraticCurveTo(x + W, y, x + W, y + r);
    s.lineTo(x + W, y + H - r);
    s.quadraticCurveTo(x + W, y + H, x + W - r, y + H);
    s.lineTo(x + r, y + H);
    s.quadraticCurveTo(x, y + H, x, y + H - r);
    s.lineTo(x, y + r);
    s.quadraticCurveTo(x, y, x + r, y);

    const depth = d - 2 * b;
    const geo = new THREE.ExtrudeGeometry(s, {
      depth,
      bevelEnabled: true,
      bevelThickness: b,
      bevelSize: b,
      bevelSegments: 3,
      curveSegments: 6,
    });
    geo.translate(0, 0, -depth / 2);
    return geo;
  }

  private addMesh(
    geo: THREE.BufferGeometry,
    mat: THREE.Material,
    x: number,
    y: number,
    z: number,
    parent: THREE.Object3D = this.scene,
    shadow = true
  ): THREE.Mesh {
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(x, y, z);
    mesh.castShadow = shadow;
    mesh.receiveShadow = shadow;

    if (this.activeTag) {
      if (!this.proceduralParts[this.activeTag]) {
        this.proceduralParts[this.activeTag] = [];
      }
      this.proceduralParts[this.activeTag].push(mesh);
    }

    parent.add(mesh);
    return mesh;
  }

  private buildCss3dMonitor(): void {
    // Container that holds the 4:3 CRT screen content (1024x768)
    this.frameWrap = document.createElement('div');
    this.frameWrap.id = 'dtm-frameWrap';

    // Letterboxed stage representation (1882x982 native aspect ratio)
    if (USE_LIVE_IFRAME && PORTFOLIO_URL) {
      const iframe = document.createElement('iframe');
      iframe.id = 'dtm-stage';
      iframe.title = 'Portfolio Preview';
      iframe.tabIndex = -1;
      const url = new URL(PORTFOLIO_URL, window.location.href);
      url.searchParams.set('embed', '1');
      iframe.src = url.toString();
      this.stageElement = iframe;
    } else {
      const img = document.createElement('img');
      img.id = 'dtm-stage';
      img.alt = 'Portfolio Desktop Preview';
      img.src = SCREENSHOT_PATH;
      this.stageElement = img;
    }

    this.frameWrap.appendChild(this.stageElement);

    const cssObj = new CSS3DObject(this.frameWrap);
    cssObj.position.set(0, SCR.y, SCR.z + 0.001);
    cssObj.scale.setScalar(SCR.w / 1024);
    this.cssScene.add(cssObj);
  }

  private buildLighting(): void {
    // 1. PMREM Image-based reflections from simulated vintage studio window
    const pmremGenerator = new THREE.PMREMGenerator(this.renderer);
    const envScene = new THREE.Scene();

    const skyTex = this.createTexture(8, 256, (ctx, w, h) => {
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, '#F4EBD8');
      g.addColorStop(0.5, '#D9CBB0');
      g.addColorStop(1, '#6B5036');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
    });

    const sphereMesh = new THREE.Mesh(
      new THREE.SphereGeometry(20, 32, 16),
      new THREE.MeshBasicMaterial({ map: skyTex, side: THREE.BackSide })
    );
    envScene.add(sphereMesh);

    // Warm studio window quad
    const windowMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(8, 6),
      new THREE.MeshBasicMaterial({ color: 0xFFF1D6, side: THREE.DoubleSide })
    );
    windowMesh.material.color.multiplyScalar(2.2);
    windowMesh.position.set(-12, 6, 10);
    windowMesh.lookAt(0, 0, 0);
    envScene.add(windowMesh);

    const envMap = pmremGenerator.fromScene(envScene, 0.04).texture;
    this.scene.environment = envMap;
    pmremGenerator.dispose();

    // 2. Warm ambient hemisphere light
    const hemiLight = new THREE.HemisphereLight(0xFFF3DC, 0xB89F7A, 0.22);
    this.scene.add(hemiLight);

    // 3. Directional sun light with soft daylight shadows
    const sunLight = new THREE.DirectionalLight(0xFFE2B8, 0.9);
    sunLight.position.set(-3, 4.5, 4);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.set(2048, 2048);
    sunLight.shadow.radius = 4;
    sunLight.shadow.bias = -0.0005;
    Object.assign(sunLight.shadow.camera, {
      left: -5,
      right: 5,
      top: 5,
      bottom: -5,
    });
    this.scene.add(sunLight);
  }

  private buildProceduralScene(): void {
    const box = (w: number, h: number, d: number) => new THREE.BoxGeometry(w, h, d);
    const cyl = (a: number, b: number, h: number, s = 32) => new THREE.CylinderGeometry(a, b, h, s);
    const standardMat = (color: number, roughness = 0.7, metalness = 0) =>
      new THREE.MeshStandardMaterial({ color, roughness, metalness });
    const plasticMat = (color = 0xD8CDB2) => new THREE.MeshStandardMaterial({ color, roughness: 0.62 });
    const darkMat = standardMat(0x2A2B27, 0.55);

    // Procedural Wood Texture
    const woodTex = this.createTexture(1024, 512, (ctx, w, h) => {
      ctx.fillStyle = '#8B6849';
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 600; i++) {
        const y = Math.random() * h;
        const a = Math.random() * 0.25;
        ctx.strokeStyle = Math.random() < 0.5 ? `rgba(55,34,20,${a})` : `rgba(200,160,115,${a * 0.8})`;
        ctx.lineWidth = Math.random() * 2.4 + 0.3;
        ctx.beginPath();
        ctx.moveTo(0, y);
        for (let k = 0; k <= 8; k++) {
          ctx.lineTo((k * w) / 8, y + Math.sin(k * 1.3 + i) * 3);
        }
        ctx.stroke();
      }
    });
    woodTex.wrapS = THREE.RepeatWrapping;
    woodTex.wrapT = THREE.RepeatWrapping;

    const woodMat = new THREE.MeshStandardMaterial({
      map: woodTex,
      color: 0xB59C84,
      bumpMap: woodTex,
      bumpScale: 0.2,
      roughness: 0.5,
    });
    this.woodMaterial = woodMat;

    // Procedural Wall Plaster Texture
    const wallTex = this.createTexture(512, 512, (ctx, w, h) => {
      const g = ctx.createRadialGradient(w * 0.5, h * 0.4, 20, w * 0.5, h * 0.5, w * 0.75);
      g.addColorStop(0, '#E4D8C0');
      g.addColorStop(1, '#B9A887');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 4000; i++) {
        ctx.fillStyle = `rgba(120,100,70,${Math.random() * 0.05})`;
        ctx.fillRect(Math.random() * w, Math.random() * h, 2, 2);
      }
    });

    // --- Room Floor & Walls ---
    this.addMesh(box(16, 0.1, 14), standardMat(0xE2D6BC, 0.9), 0, -0.05, 0);
    this.addMesh(box(16, 8, 0.1), new THREE.MeshStandardMaterial({ map: wallTex, roughness: 1 }), 0, 4, -1.2);
    this.addMesh(box(0.1, 8, 14), new THREE.MeshStandardMaterial({ map: wallTex, roughness: 1 }), -5, 4, 0);

    // Wall Clock
    const wc = this.addMesh(cyl(0.2, 0.2, 0.05, 40), standardMat(COLORS.ivory, 0.4), 2.3, 3.0, -1.12);
    wc.rotation.x = Math.PI / 2;
    this.addMesh(box(0.014, 0.13, 0.01), darkMat, 2.3, 3.04, -1.09, this.scene, false);
    const hand = this.addMesh(box(0.012, 0.09, 0.01), darkMat, 2.33, 3.0, -1.09, this.scene, false);
    hand.rotation.z = -1.2;

    // --- Procedural Desk Stand-In ---
    this.activeTag = 'desk';
    this.addMesh(box(7, 0.1, 2.0), woodMat, 0, 0.75, 0.2);
    [
      [-3.4, -0.7],
      [3.4, -0.7],
      [-3.4, 1.0],
      [3.4, 1.0],
    ].forEach(([x, z]) => this.addMesh(box(0.1, 0.75, 0.1), standardMat(COLORS.walnut, 0.55), x, 0.375, z));
    this.addMesh(box(6.8, 0.36, 0.05), woodMat, 0, 0.55, 1.17);
    [-1.3, 1.3].forEach((x) => {
      this.addMesh(this.createRoundedBoxGeometry(2.4, 0.28, 0.03, 0.02), woodMat, x, 0.55, 1.2);
      this.addMesh(box(0.3, 0.03, 0.03), standardMat(COLORS.copper, 0.3, 0.7), x, 0.58, 1.23, this.scene, false);
    });

    // --- CRT Computer & Monitor Unit ---
    this.activeTag = 'crt';
    // System CPU Unit (Under CRT)
    this.addMesh(this.createRoundedBoxGeometry(1.5, 0.32, 0.9, 0.03), plasticMat(), 0, 0.96, 0.05);
    for (let i = 0; i < 9; i++) {
      this.addMesh(box(0.018, 0.2, 0.01), darkMat, -0.62 + i * 0.04, 0.98, 0.505, this.scene, false);
    }
    this.addMesh(box(0.55, 0.06, 0.01), darkMat, 0.3, 1.03, 0.505, this.scene, false);
    this.addMesh(box(0.55, 0.06, 0.01), darkMat, 0.3, 0.93, 0.505, this.scene, false);
    this.addMesh(box(0.04, 0.025, 0.012), new THREE.MeshBasicMaterial({ color: 0xB5412A }), 0.52, 1.03, 0.51, this.scene, false);

    // CRT Monitor Housing
    const MON_Y = 1.12;
    this.monitorGroup = new THREE.Group();
    this.monitorGroup.position.set(0, MON_Y, 0);
    this.scene.add(this.monitorGroup);

    this.addMesh(box(0.9, 0.03, 0.6), plasticMat(), 0, 0.015, 0, this.monitorGroup);
    this.addMesh(this.createRoundedBoxGeometry(1.5, 1.25, 0.7, 0.06), plasticMat(), 0, 0.72, 0, this.monitorGroup);
    this.addMesh(this.createRoundedBoxGeometry(1.1, 0.95, 0.55, 0.08), plasticMat(), 0, 0.72, -0.55, this.monitorGroup);
    // CRT Monitor Bezel framing matching the exact computer screen aspect ratio (SCR.w: 1.2, SCR.h: ~0.626)
    const scrHalfH = SCR.h / 2;
    const topBezelH = 1.25 - (0.72 + scrHalfH);
    const bottomBezelH = (0.72 - scrHalfH) - 0.08;

    this.addMesh(box(1.5, topBezelH, 0.08), plasticMat(), 0, 1.25 - topBezelH / 2, 0.39, this.monitorGroup);
    this.addMesh(box(1.5, bottomBezelH, 0.08), plasticMat(), 0, 0.08 + bottomBezelH / 2, 0.39, this.monitorGroup);
    [-0.675, 0.675].forEach((x) => this.addMesh(box(0.15, SCR.h, 0.08), plasticMat(), x, 0.72, 0.39, this.monitorGroup));
    for (let i = 0; i < 7; i++) {
      this.addMesh(box(0.014, 0.07, 0.01), darkMat, -0.6 + i * 0.035, 0.22, 0.435, this.monitorGroup, false);
    }
    this.addMesh(box(0.05, 0.05, 0.015), darkMat, 0.55, 0.22, 0.435, this.monitorGroup, false);

    // CRT Screen Alpha Hole (so CSS3D shows through without WebGL occlusion)
    const holeGeo = new THREE.PlaneGeometry(SCR.w, SCR.h);
    const holeMat = new THREE.MeshBasicMaterial({
      color: 0x000000,
      opacity: 0,
      transparent: true,
      blending: THREE.NoBlending,
    });
    this.holeMesh = this.addMesh(holeGeo, holeMat, 0, SCR.y - MON_Y, SCR.z, this.monitorGroup, false);
    this.holeMesh.name = 'monitor';

    // CRT Screen Glass Glow Layer
    const glassGeo = new THREE.PlaneGeometry(SCR.w, SCR.h);
    const glassMat = new THREE.MeshBasicMaterial({
      color: 0xFFF3D6,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
    this.glassMesh = this.addMesh(glassGeo, glassMat, 0, SCR.y - MON_Y, SCR.z + 0.002, this.monitorGroup, false) as THREE.Mesh<
      THREE.PlaneGeometry,
      THREE.MeshBasicMaterial
    >;

    this.activeTag = null;

    // --- Keyboard & Mouse ---
    const kb = this.addMesh(this.createRoundedBoxGeometry(1.15, 0.05, 0.4, 0.02), plasticMat(0xD2C6A8), -0.05, 0.83, 0.86);
    kb.rotation.x = -0.04;
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 13; c++) {
        this.addMesh(
          box(0.065, 0.028, 0.065),
          plasticMat(r === 3 && c > 2 && c < 9 ? 0xC9BC9C : 0xE6DCC3),
          -0.53 + c * 0.085,
          0.87 - r * 0.002,
          0.72 + r * 0.085
        );
      }
    }

    const mouseMesh = this.addMesh(new THREE.SphereGeometry(1, 24, 16), plasticMat(0xE4DBC4), 1.3, 0.83, 0.86);
    mouseMesh.scale.set(0.15, 0.05, 0.21);
    const mouseCord = this.addMesh(cyl(0.004, 0.004, 0.9, 6), darkMat, 1.2, 0.82, 0.6, this.scene, false);
    mouseCord.rotation.x = Math.PI / 2;

    // --- Speaker Box & Books ---
    this.activeTag = 'books';
    this.addMesh(this.createRoundedBoxGeometry(0.45, 0.3, 0.35, 0.03), darkMat, -0.98, 0.95, -0.15);
    [
      [0.75, 0x3A3B36, 0.03],
      [0.78, 0x6F7561, -0.04],
      [0.72, 0xA66F45, 0.05],
      [0.74, 0xE2D8BF, -0.02],
    ].forEach(([w, c, rot], i) => {
      const b = this.addMesh(this.createRoundedBoxGeometry(w as number, 0.09, 0.5, 0.015), standardMat(c as number, 0.8), -1.95, 0.845 + i * 0.095, 0.45);
      b.rotation.y = (rot as number) * 3;
    });

    // --- Cassette Radio ---
    this.activeTag = 'radio';
    const radio = new THREE.Group();
    radio.position.set(2.1, 0.8, -0.55);
    radio.scale.setScalar(1.12);
    radio.rotation.y = -0.04;
    this.scene.add(radio);
    radio.userData.name = 'radio';

    this.addMesh(this.createRoundedBoxGeometry(2.0, 0.75, 0.45, 0.04), standardMat(0x1E201C, 0.55), 0, 0.375, 0, radio);

    const tuneTex = this.createTexture(512, 64, (ctx, w, h) => {
      ctx.fillStyle = '#E8DFA8';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#3a3a2c';
      for (let i = 0; i < 60; i++) {
        ctx.fillRect(10 + i * 8, i % 5 ? 40 : 28, 1.5, i % 5 ? 10 : 22);
      }
      ctx.fillRect(0, h / 2 - 1, w, 2);
    });
    this.addMesh(new THREE.PlaneGeometry(1.7, 0.2), new THREE.MeshBasicMaterial({ map: tuneTex }), 0, 0.62, 0.228, radio, false);
    this.addMesh(this.createRoundedBoxGeometry(0.62, 0.42, 0.03, 0.02), plasticMat(0xC9BC9C), -0.3, 0.24, 0.225, radio);
    this.addMesh(box(0.4, 0.2, 0.01), standardMat(0x3A2A22, 0.5), -0.3, 0.26, 0.245, radio, false);

    const grilleTex = this.createTexture(256, 128, (ctx) => {
      ctx.fillStyle = '#2A2A26';
      ctx.fillRect(0, 0, 256, 128);
      ctx.fillStyle = '#A89A78';
      for (let i = 0; i < 24; i++) {
        for (let j = 0; j < 12; j++) {
          ctx.beginPath();
          ctx.arc(6 + i * 10.5 + (j % 2) * 5, 6 + j * 10.5, 2.4, 0, 7);
          ctx.fill();
        }
      }
    });
    this.addMesh(new THREE.PlaneGeometry(0.75, 0.42), new THREE.MeshBasicMaterial({ map: grilleTex }), 0.55, 0.24, 0.228, radio, false);

    [-0.55, -0.4, -0.25, 0.2, 0.35, 0.5, 0.65].forEach((x, i) => {
      const knob = this.addMesh(cyl(0.035, 0.035, 0.06, 16), darkMat, x * 1.4 + 0.1, 0.78, -0.05, radio, false);
      if (i === 3) {
        this.knob1 = knob;
      }
    });

    this.ledMesh = this.addMesh(new THREE.SphereGeometry(0.02), new THREE.MeshBasicMaterial({ color: 0xE0A060 }), 0.85, 0.5, 0.23, radio, false) as THREE.Mesh<
      THREE.SphereGeometry,
      THREE.MeshBasicMaterial
    >;

    // --- Rotary Telephone ---
    this.activeTag = 'phone';
    const phone = new THREE.Group();
    phone.position.set(2.5, 0.8, 0.3);
    phone.rotation.y = -0.3;
    this.scene.add(phone);

    const phoneGreyMat = standardMat(0x7F8E8A, 0.45);
    this.addMesh(this.createRoundedBoxGeometry(0.52, 0.14, 0.42, 0.05), phoneGreyMat, 0, 0.07, 0, phone);
    this.addMesh(cyl(0.12, 0.12, 0.02, 32), plasticMat(0xE8E0CC), 0, 0.155, 0, phone, false);
    this.addMesh(this.createRoundedBoxGeometry(0.58, 0.07, 0.11, 0.03), phoneGreyMat, 0, 0.22, -0.12, phone);
    [-0.27, 0.27].forEach((x) => this.addMesh(cyl(0.07, 0.07, 0.07, 16), phoneGreyMat, x, 0.19, -0.12, phone));

    this.activeTag = null;

    // --- Pen & Sticky Notes ---
    const pen = this.addMesh(cyl(0.01, 0.01, 0.4, 10), standardMat(0xF2F2EE, 0.4), 2.35, 0.815, 0.85);
    pen.rotation.z = Math.PI / 2;
    pen.rotation.y = 0.2;
    const notes = this.addMesh(box(0.28, 0.12, 0.28), standardMat(0xEFE6B8, 0.9), 2.7, 0.86, 0.7);
    notes.rotation.y = 0.2;

    // --- Vintage Studio Headphones ---
    this.headphonesGroup = new THREE.Group();
    this.headphonesGroup.position.set(-1.15, 0.8, 0.85);
    this.headphonesGroup.rotation.y = 0.4;
    this.headphonesGroup.scale.setScalar(0.85);
    this.scene.add(this.headphonesGroup);
    this.headphonesGroup.userData.name = 'hp';

    this.addMesh(cyl(0.12, 0.15, 0.3, 24), standardMat(COLORS.walnut, 0.6), 0, 0.15, 0, this.headphonesGroup);
    this.addMesh(new THREE.TorusGeometry(0.2, 0.02, 12, 40, Math.PI), standardMat(0x4A3426, 0.6), 0, 0.4, 0, this.headphonesGroup);
    [-0.2, 0.2].forEach((x) => {
      const earcup = this.addMesh(cyl(0.09, 0.09, 0.06, 24), standardMat(COLORS.cream, 0.7), x, 0.42, 0, this.headphonesGroup);
      earcup.rotation.z = Math.PI / 2;
    });

    // --- Monstera Plant ---
    this.activeTag = 'plant';
    const leafTex = this.createTexture(256, 256, (ctx, w, h) => {
      const g = ctx.createLinearGradient(0, 0, w, h);
      g.addColorStop(0, '#5E8F3E');
      g.addColorStop(1, '#2F5E2A');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(128, 10);
      ctx.bezierCurveTo(270, 10, 280, 190, 128, 252);
      ctx.bezierCurveTo(-24, 190, -14, 10, 128, 10);
      ctx.fill();

      ctx.globalCompositeOperation = 'destination-out';
      ctx.lineCap = 'round';
      ctx.lineWidth = 14;
      for (let i = 0; i < 6; i++) {
        const s = i < 3 ? -1 : 1;
        const y = 60 + (i % 3) * 50;
        ctx.beginPath();
        ctx.moveTo(128 + s * 135, y - 16);
        ctx.lineTo(128 + s * 48, y + 8);
        ctx.stroke();
      }

      ctx.globalCompositeOperation = 'source-over';
      ctx.strokeStyle = 'rgba(190,220,150,0.6)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(128, 250);
      ctx.lineTo(128, 30);
      ctx.stroke();
    });

    const leafMat = new THREE.MeshStandardMaterial({
      map: leafTex,
      alphaTest: 0.5,
      side: THREE.DoubleSide,
      roughness: 0.45,
    });

    const weaveTex = this.createTexture(128, 128, (ctx) => {
      ctx.fillStyle = '#8A6A45';
      ctx.fillRect(0, 0, 128, 128);
      for (let i = 0; i < 16; i++) {
        for (let j = 0; j < 16; j++) {
          ctx.fillStyle = (i + j) % 2 ? '#B08A5E' : '#6E5236';
          ctx.fillRect(i * 8, j * 8, 7, 7);
        }
      }
    });

    this.addMesh(cyl(0.2, 0.16, 0.35, 28), new THREE.MeshStandardMaterial({ map: weaveTex, roughness: 0.9 }), -1.75, 0.975, -0.45);

    [
      [-2.3, 2.1, -0.3, 0.4, 0.4, 1.0],
      [-1.5, 2.5, -0.5, -0.3, -0.5, 1.1],
      [-2.1, 1.7, -0.05, 0.2, 0.7, 0.85],
      [-1.2, 1.9, -0.2, -0.6, -0.7, 0.8],
      [-1.8, 2.7, -0.6, 0, 0.1, 0.9],
      [-2.5, 1.6, -0.4, 0.8, 0.8, 0.7],
    ].forEach(([tx, ty, tz, yaw, tilt, s]) => {
      const cv = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-1.75, 1.15, -0.45),
        new THREE.Vector3((tx - 1.75) / 2 + 0.1, ty * 0.65, tz - 0.1),
        new THREE.Vector3(tx, ty, tz),
      ]);
      this.addMesh(new THREE.TubeGeometry(cv, 12, 0.012, 6), standardMat(0x4F7A3A, 0.7), 0, 0, 0, this.scene, false);
      const leafGeo = new THREE.PlaneGeometry(1.2 * s, 1.33 * s);
      leafGeo.translate(0, 0.66 * s, 0);
      const l = new THREE.Mesh(leafGeo, leafMat);
      l.position.set(tx, ty, tz);
      l.rotation.set(-0.35, yaw, tilt);
      l.castShadow = true;
      this.scene.add(l);
      this.proceduralParts.plant.push(l);
    });

    // --- Foreground Wooden Chair Backrail ---
    this.activeTag = 'chair';
    const chair = new THREE.Group();
    chair.position.set(0, -0.42, 1.75);
    this.scene.add(chair);

    this.addMesh(this.createRoundedBoxGeometry(0.62, 0.09, 0.6, 0.03), standardMat(0xEDE3CB, 0.9), 0, 0.55, 0, chair);
    this.addMesh(this.createRoundedBoxGeometry(2.6, 0.2, 0.1, 0.08), standardMat(COLORS.copper, 0.4), 0, 1.0, -0.3, chair);
    [-1.3, 1.3].forEach((x) => this.addMesh(box(0.2, 0.5, 0.1), standardMat(COLORS.copper, 0.4), x, 0.78, -0.3, chair));
    [
      [-0.27, -0.27],
      [0.27, -0.27],
      [-0.27, 0.27],
      [0.27, 0.27],
    ].forEach(([x, z]) => this.addMesh(cyl(0.025, 0.025, 0.55), standardMat(COLORS.walnut, 0.5), x, 0.27, z, chair));

    this.activeTag = null;
  }

  private loadModels(): void {
    const manager = new THREE.LoadingManager();
    const modelKeys = Object.keys(MODELS);
    let loadedCount = 0;
    const totalCount = modelKeys.length;

    manager.onProgress = (_url, itemsLoaded, itemsTotal) => {
      const ratio = itemsTotal > 0 ? itemsLoaded / itemsTotal : 1;
      this.options.onProgress?.(ratio);
    };

    manager.onLoad = () => {
      this.options.onProgress?.(1);
      this.options.onReady?.();
    };

    const loader = new GLTFLoader(manager);

    modelKeys.forEach((key) => {
      const m = MODELS[key];
      loader.load(
        m.url,
        (gltf) => {
          loadedCount++;
          const obj = gltf.scene;
          const pivot = new THREE.Group();
          const toRemove: THREE.Object3D[] = [];

          // Node pruning for backdrops or unwanted meshes
          obj.traverse((n) => {
            if (!(n as THREE.Mesh).isMesh) return;
            const mesh = n as THREE.Mesh;
            const dropNames = m.drop || [];
            const hasDropName = dropNames.some(
              (d) => mesh.name.startsWith(d) || (mesh.parent && mesh.parent.name.startsWith(d))
            );
            const dropMat = m.dropMat && (mesh.material as THREE.Material)?.name === m.dropMat;
            if (hasDropName || dropMat) {
              toRemove.push(mesh);
            }
          });

          toRemove.forEach((n) => n.parent?.remove(n));

          obj.rotation.y = m.rotY || 0;
          obj.updateMatrixWorld(true);

          let box3 = new THREE.Box3().setFromObject(obj);
          const sz = box3.getSize(new THREE.Vector3());

          if (m.stretch) {
            obj.scale.set(m.stretch[0] / sz.x, m.stretch[1] / sz.y, m.stretch[2] / sz.z);
          } else {
            obj.scale.setScalar(m.h ? m.h / sz.y : (m.w ? m.w / sz.x : 1));
          }

          obj.updateMatrixWorld(true);
          box3 = new THREE.Box3().setFromObject(obj);
          obj.position.set(-(box3.min.x + box3.max.x) / 2, -box3.min.y, -(box3.min.z + box3.max.z) / 2);

          obj.traverse((n) => {
            if (!(n as THREE.Mesh).isMesh) return;
            const mesh = n as THREE.Mesh;
            mesh.castShadow = true;
            mesh.receiveShadow = true;

            if (m.wood) {
              // Generate procedural UVs for table surface
              const ge = mesh.geometry;
              const posAttr = ge.attributes.position;
              const normAttr = ge.attributes.normal;
              if (posAttr && normAttr) {
                const uv = new Float32Array(posAttr.count * 2);
                for (let i = 0; i < posAttr.count; i++) {
                  const ax = Math.abs(normAttr.getX(i));
                  const ay = Math.abs(normAttr.getY(i));
                  const az = Math.abs(normAttr.getZ(i));
                  let u = 0;
                  let v = 0;
                  if (ay >= ax && ay >= az) {
                    u = posAttr.getX(i);
                    v = posAttr.getZ(i);
                  } else if (az >= ax) {
                    u = posAttr.getX(i);
                    v = posAttr.getY(i);
                  } else {
                    u = posAttr.getZ(i);
                    v = posAttr.getY(i);
                  }
                  uv[2 * i] = u * 0.3;
                  uv[2 * i + 1] = v * 0.3;
                }
                ge.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
                if (this.woodMaterial) {
                  mesh.material = this.woodMaterial;
                }
              }
            } else {
              const mat = mesh.material as THREE.MeshStandardMaterial;
              if (mat && mat.map) {
                mat.map.anisotropy = 8;
              }
            }
          });

          pivot.add(obj);
          pivot.position.set(...m.pos);
          if (key === 'radio') {
            pivot.userData.name = 'radio';
          }
          this.scene.add(pivot);

          // Hide corresponding procedural stand-in shapes
          (m.hide || []).forEach((tag) => {
            (this.proceduralParts[tag] || []).forEach((part) => {
              if (part !== this.holeMesh && part !== this.glassMesh) {
                part.visible = false;
              }
            });
          });
        },
        undefined,
        (err) => {
          console.warn(`[3D Intro] Model fallback for ${m.url}:`, err);
          loadedCount++;
          if (loadedCount >= totalCount) {
            this.options.onReady?.();
          }
        }
      );
    });
  }

  private pick(): string | null {
    this.raycaster.setFromCamera(this.mouse, this.camera);
    const hits = this.raycaster.intersectObjects(this.scene.children, true);
    const validHit = hits.find((h) => h.object.visible);
    if (!validHit) return null;

    let obj: THREE.Object3D | null = validHit.object;
    if (obj.name === 'monitor') return 'monitor';

    while (obj) {
      if (obj.userData?.name) {
        return obj.userData.name as string;
      }
      obj = obj.parent;
    }

    return this.monitorGroup.children.includes(validHit.object) ? 'monitor' : null;
  }

  private setupEventListeners(): void {
    const onResize = () => this.resize();
    window.addEventListener('resize', onResize);
    this.disposers.push(() => window.removeEventListener('resize', onResize));

    const onPointerMove = (e: PointerEvent) => {
      this.mouse.set((e.clientX / window.innerWidth) * 2 - 1, -(e.clientY / window.innerHeight) * 2 + 1);
      this.parallax.set(this.mouse.x, this.mouse.y);
    };
    window.addEventListener('pointermove', onPointerMove);
    this.disposers.push(() => window.removeEventListener('pointermove', onPointerMove));

    const onCanvasClick = (e: MouseEvent) => {
      this.mouse.set((e.clientX / window.innerWidth) * 2 - 1, -(e.clientY / window.innerHeight) * 2 + 1);
      if (!this.isEntered && !this.isBusy && this.pick() === 'monitor') {
        this.enter();
      }
    };
    this.options.glCanvas.addEventListener('click', onCanvasClick);
    this.disposers.push(() => this.options.glCanvas.removeEventListener('click', onCanvasClick));

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Enter' && !this.isEntered && !this.isBusy) {
        this.enter();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    this.disposers.push(() => window.removeEventListener('keydown', onKeyDown));

    this.options.skipButton.onclick = () => {
      if (!this.isEntered && !this.isBusy) {
        this.skip();
      }
    };
  }

  public resize(): void {
    const w = window.innerWidth;
    const h = window.innerHeight;
    this.renderer.setSize(w, h);
    this.cssRenderer.setSize(w, h);
    this.camera.aspect = w / h;

    if (!this.isBusy && !this.isEntered) {
      const W = w < 700 ? 3.4 : 5.6;
      const d = this.getHomePosition().z;
      this.camera.fov = 2 * Math.atan(W / 2 / (this.camera.aspect * d)) * (180 / Math.PI);
      this.camera.position.copy(this.getHomePosition());
    }
    this.camera.updateProjectionMatrix();
  }

  public enter(): void {
    if (this.isEntered || this.isBusy) return;
    this.isBusy = true;
    this.options.skipButton.style.pointerEvents = 'none';

    gsap.to(this.options.uiOverlay, { opacity: 0, duration: 0.4 });

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      gsap.to(this.options.flashOverlay, {
        opacity: 1,
        duration: 0.4,
        onComplete: () => {
          this.reveal();
          this.options.flashOverlay.style.opacity = '0';
        },
      });
      return;
    }

    const end = this.getEndPosition();
    const tl = gsap.timeline({
      onComplete: () => {
        this.reveal();
      },
    });

    const glow = { v: 0 };
    tl.to(glow, {
      v: 1,
      duration: 0.9,
      ease: 'power2.out',
      onUpdate: () => {
        this.glassMesh.material.opacity = glow.v * 0.18;
        this.frameWrap.style.filter = `brightness(${1 + glow.v * 0.25})`;
        this.options.scanOverlay.style.opacity = `${glow.v * 0.7}`;
      },
    })
      .to(
        this.camera.position,
        {
          x: end.x * 0.5 + 0.4,
          y: end.y + 0.4,
          z: (this.camera.position.z + end.z) / 2 + 1,
          duration: 1.6,
          ease: 'power2.in',
        },
        0.3
      )
      .to(
        this.camera.position,
        {
          x: end.x,
          y: end.y,
          z: end.z,
          duration: 1.7,
          ease: 'power3.inOut',
        },
        1.9
      )
      .to(
        this.look,
        {
          x: 0,
          y: SCR.y,
          z: SCR.z,
          duration: 2.4,
          ease: 'power2.inOut',
        },
        0.6
      )
      .to(
        this.camera,
        {
          fov: this.camera.fov * 0.97,
          duration: 3,
          ease: 'power2.inOut',
          onUpdate: () => this.camera.updateProjectionMatrix(),
        },
        0.3
      )
      .to(
        [this.options.dofOverlay, this.options.vigOverlay, this.options.grainOverlay],
        {
          opacity: 0,
          duration: 1.4,
        },
        1.8
      );
  }

  public skip(): void {
    if (this.isEntered) return;
    this.isBusy = true;
    this.options.skipButton.style.pointerEvents = 'none';

    gsap.to(
      [
        this.options.glCanvas,
        this.options.cssContainer,
        this.options.scanOverlay,
        this.options.gradeOverlay,
        this.options.dofOverlay,
        this.options.vigOverlay,
        this.options.grainOverlay,
        this.options.uiOverlay,
        this.options.skipButton,
      ],
      {
        opacity: 0,
        duration: 0.5,
        onComplete: () => {
          this.reveal();
        },
      }
    );
  }

  private reveal(): void {
    this.isEntered = true;
    gsap.to(
      [
        this.options.glCanvas,
        this.options.cssContainer,
        this.options.scanOverlay,
        this.options.gradeOverlay,
        this.options.dofOverlay,
        this.options.vigOverlay,
        this.options.grainOverlay,
        this.options.uiOverlay,
        this.options.skipButton,
      ],
      {
        opacity: 0,
        duration: 0.6,
        onComplete: () => {
          this.options.onReveal?.();
        },
      }
    );
  }

  private startLoop(): void {
    const animate = () => {
      this.animFrameId = requestAnimationFrame(animate);
      this.render();
    };
    animate();
  }

  private render(): void {
    const t = this.clock.getElapsedTime();
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (!this.isEntered && !this.isBusy) {
      const h = this.getHomePosition();
      const s = reduced ? 0 : 1;
      this.camera.position.set(
        h.x + Math.sin(t * 0.25) * 0.12 * s + this.parallax.x * 0.12 * s,
        h.y + Math.cos(t * 0.2) * 0.05 * s + this.parallax.y * 0.1 * s,
        h.z + Math.sin(t * 0.15) * 0.1 * s
      );
      this.look.set(0, 1.5, 0);

      const hit = this.pick();
      if (hit !== this.hoverTarget) {
        this.hoverTarget = hit;
        this.options.glCanvas.style.cursor = hit ? 'pointer' : 'default';
      }
    }

    this.camera.lookAt(this.look);

    // Interactive hover feedback
    const targetGlow = this.hoverTarget === 'monitor' ? 0.12 : 0;
    if (!this.isBusy) {
      this.glassMesh.material.opacity += (targetGlow - this.glassMesh.material.opacity) * 0.12;
      this.frameWrap.style.filter = `brightness(${1 + this.glassMesh.material.opacity * 1.5})`;
    }

    if (this.knob1) {
      this.knob1.rotation.z = THREE.MathUtils.lerp(
        this.knob1.rotation.z,
        this.hoverTarget === 'radio' ? 1.5 : 0,
        0.08
      );
    }

    if (this.ledMesh) {
      this.ledMesh.material.color.setHex(
        this.hoverTarget === 'radio' || Math.sin(t * 2) > 0 ? 0xE0A060 : 0x8B6849
      );
    }

    if (this.headphonesGroup) {
      this.headphonesGroup.position.y =
        0.8 + (this.hoverTarget === 'hp' ? 0.04 + Math.sin(t * 6) * 0.005 : 0);
    }

    this.renderer.render(this.scene, this.camera);
    this.cssRenderer.render(this.cssScene, this.camera);
  }

  public dispose(): void {
    if (this.animFrameId !== null) {
      cancelAnimationFrame(this.animFrameId);
      this.animFrameId = null;
    }

    this.disposers.forEach((disposeFn) => disposeFn());
    this.disposers = [];

    // Traverse and dispose geometries, materials, and textures
    this.scene.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const mesh = obj as THREE.Mesh;
        mesh.geometry?.dispose();
        if (Array.isArray(mesh.material)) {
          mesh.material.forEach((mat) => {
            Object.values(mat).forEach((val) => {
              if (val && (val as THREE.Texture).isTexture) {
                (val as THREE.Texture).dispose();
              }
            });
            mat.dispose();
          });
        } else if (mesh.material) {
          Object.values(mesh.material).forEach((val) => {
            if (val && (val as THREE.Texture).isTexture) {
              (val as THREE.Texture).dispose();
            }
          });
          mesh.material.dispose();
        }
      }
    });

    if (this.scene.environment) {
      this.scene.environment.dispose();
    }

    this.renderer.dispose();

    // Clear CSS3D DOM element
    while (this.options.cssContainer.firstChild) {
      this.options.cssContainer.removeChild(this.options.cssContainer.firstChild);
    }
  }
}
