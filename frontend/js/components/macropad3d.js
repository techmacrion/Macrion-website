/**
 * ============================================================================
 * MACRION 3D INTERACTIVE HARDWARE SHOWCASE (V12.0 - GLASSMORPHISM & ALIGNED HARDWARE)
 * ============================================================================
 * Refined per user specifications:
 * 1. Switch Height Reduced & Kept Just Under Keycaps:
 *    - Switch body sits from Y = 0.8 to 6.0 mm, upper dome collar at Y = 6.2 mm.
 *    - Keycaps sit at Y = 6.3 mm, so switch dome sits precisely 0.1 mm just UNDER the keycaps.
 *    - MX cross stem inserts cleanly into keycap internal socket without protruding above.
 * 2. Bottom Row Keycaps Brought 100% Inside Casing:
 *    - Re-spaced 2x3 grid to realistic physical coordinates: Top Row Z = 2.5 mm, Bottom Row Z = 21.55 mm.
 *    - Bottom edge of bottom keycaps is at Z = 30.15 mm, providing a generous 4.85 mm solid
 *      casing margin from the Z = 35.0 mm perimeter edge (zero overhang!).
 *    - Recessed casing key well fully frames all 6 keys with solid, continuous beveled walls.
 * 3. Transparent Glassmorphic Enclosure:
 *    - Reworked frostedCaseMat to genuine glassmorphic clear case (opacity: 0.46, crystal ice tint,
 *      roughness: 0.10, clearcoat: 1.0, depthWrite: false over solid interior components).
 *    - Eliminates the flat white plastic look while showcasing the PCB traces, dancing star silkscreen,
 *      gold pads, and internal components through the glass with zero GPU lag.
 * 4. Standoff Columns Flush with Casing:
 *    - Corner screw standoffs height = 7.8 mm (PCB top Y = 0.8 to Casing top Y = 8.6 mm).
 * 5. Keycaps & Knob Elevation (4.5 mm above casing):
 *    - Aligned at exact same top level: Y = 13.1 mm (4.5 mm above the Y = 8.6 mm casing deck).
 * 6. Authentic Kailh MX Hotswap Sockets:
 *    - True CPG151101S01 dogleg boomerang shape with dual receptacle lobes, entry slots,
 *      diagonal bridge, gold solder tabs, and contact leaf clips.
 * 7. 128 × 32 OLED Display:
 *    - Slim 4:1 aspect ratio with 512×128 canvas and 4 glowing cyan multi-eye status icons.
 * ============================================================================
 */

function initMacropadStudio() {
  const container = document.getElementById('macropad-scene');
  if (!container) {
    if (typeof document !== 'undefined' && document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', initMacropadStudio);
    }
    return;
  }

  if (typeof THREE === 'undefined') {
    let retries = 0;
    const interval = setInterval(() => {
      retries++;
      if (typeof THREE !== 'undefined') {
        clearInterval(interval);
        initMacropadStudio();
      } else if (retries > 60) {
        clearInterval(interval);
        console.error('Three.js is required for Macropad 3D Studio visualization.');
      }
    }, 50);
    return;
  }

  container.innerHTML = '';

  // Minimal borderless canvas directly in container (No CAD box, no toolbar, no HUD)
  const canvas = document.createElement('canvas');
  canvas.className = 'macropad-canvas';
  canvas.id = 'macropad-canvas';
  container.appendChild(canvas);

  // -------------------------------------------------------------------------
  // 1. THREE.JS SCENE SETUP & OPTIMIZED HIGH-DYNAMIC-RANGE STUDIO ENVIRONMENT
  // -------------------------------------------------------------------------
  const scene = new THREE.Scene();
  scene.background = null; // Transparent canvas seamlessly integrates with page background

  // 6-Face High-Dynamic-Range Studio Cubemap with Overhead Softbox & Linear Rim Strips
  function generateStudioCubeTexture() {
    const faces = [];
    const size = 128; // Lightweight 128px for instantaneous load and zero GPU lag

    for (let f = 0; f < 6; f++) {
      const c = document.createElement('canvas');
      c.width = size;
      c.height = size;
      const ctx = c.getContext('2d');

      // Base deep neutral studio gradient
      const bgGrad = ctx.createLinearGradient(0, 0, 0, size);
      bgGrad.addColorStop(0, '#f8fafc');
      bgGrad.addColorStop(0.45, '#dbe3ec');
      bgGrad.addColorStop(1, '#a8b6c6');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, size, size);

      // Face 2 (+Y, Overhead Ceiling): High-intensity diffusion softbox
      if (f === 2) {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(10, 10, size - 20, size - 20);
        ctx.strokeStyle = '#e2eaf4';
        ctx.lineWidth = 8;
        ctx.strokeRect(10, 10, size - 20, size - 20);
      }
      // Face 0 (+X, Right Studio Softbox): Warm golden key panel
      else if (f === 0) {
        const radGrad = ctx.createRadialGradient(size / 2, size / 2, 6, size / 2, size / 2, size * 0.48);
        radGrad.addColorStop(0, '#ffffff');
        radGrad.addColorStop(0.35, '#fff5ea');
        radGrad.addColorStop(0.7, '#ffeed4');
        radGrad.addColorStop(1, '#b4c0cf');
        ctx.fillStyle = radGrad;
        ctx.fillRect(0, 0, size, size);
      }
      // Face 1 (-X, Left Rim Strip): Ultra-sharp cool white rim light strip
      else if (f === 1) {
        ctx.fillStyle = '#18202a';
        ctx.fillRect(0, 0, size, size);
        const stripGrad = ctx.createLinearGradient(size * 0.35, 0, size * 0.65, 0);
        stripGrad.addColorStop(0, 'rgba(255,255,255,0)');
        stripGrad.addColorStop(0.4, '#ffffff');
        stripGrad.addColorStop(0.6, '#ffffff');
        stripGrad.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = stripGrad;
        ctx.fillRect(size * 0.35, 0, size * 0.3, size);
      }
      // Face 3 (-Y, Floor): Warm ground reflection bounce
      else if (f === 3) {
        ctx.fillStyle = '#b8b2a5';
        ctx.fillRect(0, 0, size, size);
      }
      // Face 4 (+Z, Front View): Soft frontal catchlight
      else if (f === 4) {
        const radGrad = ctx.createRadialGradient(size * 0.6, size * 0.4, 4, size * 0.6, size * 0.4, size * 0.42);
        radGrad.addColorStop(0, '#ffffff');
        radGrad.addColorStop(0.5, '#f0f5fc');
        radGrad.addColorStop(1, '#a8b6c6');
        ctx.fillStyle = radGrad;
        ctx.fillRect(0, 0, size, size);
      }
      // Face 5 (-Z, Back): Dark contrast negative-fill studio wall
      else if (f === 5) {
        ctx.fillStyle = '#1e2530';
        ctx.fillRect(0, 0, size, size);
      }

      faces.push(c);
    }

    const cubeTex = new THREE.CubeTexture(faces);
    cubeTex.needsUpdate = true;
    return cubeTex;
  }

  const studioEnvMap = generateStudioCubeTexture();
  scene.environment = studioEnvMap;

  const fov = 34;
  const initialWidth = container.clientWidth || 960;
  const initialHeight = Math.max(container.clientHeight || 580, 500);
  const aspect = initialWidth / initialHeight;
  const camera = new THREE.PerspectiveCamera(fov, aspect, 1, 1400);

  // Cinematic isometric camera viewpoint
  let zoomDist = 265;
  let targetZoomDist = 265;
  const defaultCamPos = new THREE.Vector3(150, 140, 155);
  camera.position.copy(defaultCamPos);
  camera.lookAt(0, 11, 0);

  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    powerPreference: 'high-performance'
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  renderer.setSize(initialWidth, initialHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate = false; // applyExpansion() asks for a redraw when parts move
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.35;

  // -------------------------------------------------------------------------
  // 2. DRAMATIC STUDIO LIGHTING RIG (SHADOWS & SPECULAR EDGE HIGHLIGHTS)
  // -------------------------------------------------------------------------
  const ambientLight = new THREE.AmbientLight(0xfff6ee, 0.62);
  scene.add(ambientLight);

  // 1. Primary Key Light: High-intensity directional studio light casting tight contact shadows
  const keyLight = new THREE.DirectionalLight(0xfff8f0, 3.6);
  keyLight.position.set(75, 180, 70);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.width = 1024;
  keyLight.shadow.mapSize.height = 1024;
  keyLight.shadow.camera.near = 25;
  keyLight.shadow.camera.far = 440;
  keyLight.shadow.camera.left = -52;
  keyLight.shadow.camera.right = 52;
  keyLight.shadow.camera.top = 60;
  keyLight.shadow.camera.bottom = -60;
  keyLight.shadow.bias = -0.0003;
  keyLight.shadow.radius = 2.0;
  scene.add(keyLight);

  // 2. Razor-Sharp Specular Edge Rim Light: Grazing angle creating brilliant contour glints
  const rimLight = new THREE.DirectionalLight(0xffffff, 2.8);
  rimLight.position.set(-85, 135, -95);
  scene.add(rimLight);

  // 3. Overhead Softbox Light: Illuminates top thumb dishes, knob top, and PCB silkscreen
  const overheadLight = new THREE.DirectionalLight(0xffffff, 2.0);
  overheadLight.position.set(0, 190, 0);
  scene.add(overheadLight);

  // 4. Front Catchlight: Catches concave thumb dish highlights on keycaps
  const dishSpecularLight = new THREE.DirectionalLight(0xfff6ea, 1.5);
  dishSpecularLight.position.set(40, 95, 115);
  scene.add(dishSpecularLight);

  // 5. Cool Sky Ambient Fill: Soft blue fill keeping deep shadow crevices readable
  const skyFillLight = new THREE.DirectionalLight(0xd4e6fc, 0.9);
  skyFillLight.position.set(-95, 80, -60);
  scene.add(skyFillLight);

  // 6. Underside Warm Golden Bounce: Illuminates gold ENIG pads, hotswap sockets, and bottom screws
  const underBounceLight = new THREE.DirectionalLight(0xffdfb0, 1.1);
  underBounceLight.position.set(0, -95, 0);
  scene.add(underBounceLight);

  // -------------------------------------------------------------------------
  // 3. STUDIO FLOOR & CONTACT DROP SHADOWS
  // -------------------------------------------------------------------------
  const floorGeom = new THREE.PlaneGeometry(900, 900);
  floorGeom.rotateX(-Math.PI / 2);
  floorGeom.translate(0, -68, 0);

  const floorMat = new THREE.ShadowMaterial({ opacity: 0.42 });
  const floorMesh = new THREE.Mesh(floorGeom, floorMat);
  floorMesh.receiveShadow = true;
  // scene.add(floorMesh);

  // High-Density Multi-Stop Ground Ambient Contact Shadow
  const shadowCanvas = document.createElement('canvas');
  shadowCanvas.width = 256;
  shadowCanvas.height = 256;
  const shadowCtx = shadowCanvas.getContext('2d');
  const shadowGrad = shadowCtx.createRadialGradient(128, 128, 8, 128, 128, 120);
  shadowGrad.addColorStop(0, 'rgba(0, 0, 0, 0.72)');
  shadowGrad.addColorStop(0.28, 'rgba(0, 0, 0, 0.40)');
  shadowGrad.addColorStop(0.65, 'rgba(0, 0, 0, 0.12)');
  shadowGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  shadowCtx.fillStyle = shadowGrad;
  shadowCtx.fillRect(0, 0, 256, 256);

  const contactShadowTex = new THREE.CanvasTexture(shadowCanvas);
  const contactPlaneGeom = new THREE.PlaneGeometry(138, 138);
  contactPlaneGeom.rotateX(-Math.PI / 2);
  contactPlaneGeom.translate(0, -67.8, 0);
  const contactShadowMesh = new THREE.Mesh(
    contactPlaneGeom,
    new THREE.MeshBasicMaterial({
      map: contactShadowTex,
      transparent: true,
      opacity: 0.92,
      depthWrite: false
    })
  );
  // scene.add(contactShadowMesh);

  // -------------------------------------------------------------------------
  // 4. TRANSPARENT GLASSMORPHIC & DIFFERENTIATED PBR MATERIALS
  // -------------------------------------------------------------------------
  // 1. Crystal Mahjong Keycap Material (Solid, slightly translucent crystal tile with clearcoat)
  const mahjongKeycapMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    roughness: 0.04,
    metalness: 0.02,
    clearcoat: 1.0,
    clearcoatRoughness: 0.02,
    transparent: true,
    opacity: 0.88,
    depthWrite: true,
    reflectivity: 0.95
  });

  // 2. Switch Polycarbonate Translucent Upper Dome
  const switchClearHousingMat = new THREE.MeshPhysicalMaterial({
    color: 0xecf3f9,
    roughness: 0.08,
    metalness: 0.04,
    clearcoat: 0.90,
    clearcoatRoughness: 0.04,
    transparent: true,
    opacity: 0.80,
    depthWrite: true
  });

  // 3. Switch Base Housing (Differentiated solid footing)
  const switchBaseMat = new THREE.MeshStandardMaterial({
    color: 0xd6e2ec,
    roughness: 0.22,
    metalness: 0.08
  });

  // 4. Genuine Transparent Glassmorphic Clear Casing Material
  // Glossy transparent clear case with subtle icy tint, soft frosted transmission,
  // high clearcoat reflections, showcasing the internal PCB traces, dancing star silkscreen,
  // and components through the glass without looking like white plastic!
  const frostedCaseMat = new THREE.MeshPhysicalMaterial({
    color: 0xe8f4fd,
    roughness: 0.10, // Glossy glassmorphic surface
    metalness: 0.02,
    clearcoat: 1.0,  // Razor-sharp glass specular reflections
    clearcoatRoughness: 0.02,
    transparent: true,
    opacity: 0.46,   // Authentic glassmorphic transparency showcasing internal hardware
    depthWrite: false, // Allows clean, glitch-free view of interior components
    reflectivity: 0.98
  });

  const bottomPlateMat = new THREE.MeshPhysicalMaterial({
    color: 0xe8f4fd,
    roughness: 0.12,
    metalness: 0.02,
    clearcoat: 0.95,
    clearcoatRoughness: 0.03,
    transparent: true,
    opacity: 0.50,
    depthWrite: false
  });

  // 5. Tactile Rotary Knob Material
  const frostedKnobMat = new THREE.MeshPhysicalMaterial({
    color: 0xf2f7fc,
    roughness: 0.14,
    metalness: 0.04,
    clearcoat: 0.95,
    clearcoatRoughness: 0.03,
    transparent: true,
    opacity: 0.90,
    depthWrite: true
  });

  // 6. Authentic Kailh MX Hotswap Socket Body Material (Ivory / cream molded nylon)
  const hotswapSocketMat = new THREE.MeshStandardMaterial({
    color: 0xede7d8,
    roughness: 0.38,
    metalness: 0.05
  });

  const enigGoldMat = new THREE.MeshStandardMaterial({
    color: 0xf2bc4a,
    metalness: 0.95,
    roughness: 0.15
  });

  const steelSpringMat = new THREE.MeshStandardMaterial({
    color: 0xdde4ec,
    metalness: 0.96,
    roughness: 0.12
  });

  const stainlessSteelMat = new THREE.MeshStandardMaterial({
    color: 0xd4dae2,
    metalness: 0.94,
    roughness: 0.18
  });

  const whitePcbMat = new THREE.MeshStandardMaterial({
    color: 0xf9fafc,
    roughness: 0.26,
    metalness: 0.08
  });

  const mlccCapMat = new THREE.MeshStandardMaterial({
    color: 0xc8aa86,
    roughness: 0.30,
    metalness: 0.12
  });

  const smdResistorMat = new THREE.MeshStandardMaterial({
    color: 0x16181c,
    roughness: 0.28,
    metalness: 0.20
  });

  const diodeGlassMat = new THREE.MeshPhysicalMaterial({
    color: 0xcc2222,
    roughness: 0.12,
    metalness: 0.10,
    transparent: true,
    opacity: 0.92
  });

  function createRoundedRectShape(w, h, r) {
    const s = new THREE.Shape();
    const x0 = -w / 2;
    const y0 = -h / 2;
    s.moveTo(x0 + r, y0);
    s.lineTo(x0 + w - r, y0);
    s.quadraticCurveTo(x0 + w, y0, x0 + w, y0 + r);
    s.lineTo(x0 + w, y0 + h - r);
    s.quadraticCurveTo(x0 + w, y0 + h, x0 + w - r, y0 + h);
    s.lineTo(x0 + r, y0 + h);
    s.quadraticCurveTo(x0, y0 + h, x0, y0 + h - r);
    s.lineTo(x0, y0 + r);
    s.quadraticCurveTo(x0, y0, x0 + r, y0);
    return s;
  }

  // -------------------------------------------------------------------------
  // 5. ROOT SCENE HIERARCHY & MOVABLE EXPLOSION GROUPS
  // -------------------------------------------------------------------------
  const modelRoot = new THREE.Group();
  scene.add(modelRoot);

  const gKeycaps      = new THREE.Group();
  const gKnob         = new THREE.Group();
  const gOLED         = new THREE.Group();
  const gTopCase      = new THREE.Group();
  const gSwitches     = new THREE.Group();
  const gStandoffs    = new THREE.Group();
  const gPCB          = new THREE.Group(); // Reference Anchor at Y = 0
  const gBottomSMD    = new THREE.Group();
  const gBottomPlate  = new THREE.Group();
  const gBottomScrews = new THREE.Group(); // Screws fasten from BOTTOM ONLY

  modelRoot.add(gBottomScrews);
  modelRoot.add(gBottomPlate);
  modelRoot.add(gBottomSMD);
  modelRoot.add(gPCB);
  modelRoot.add(gStandoffs);
  modelRoot.add(gSwitches);
  modelRoot.add(gTopCase);
  modelRoot.add(gOLED);
  modelRoot.add(gKnob);
  modelRoot.add(gKeycaps);

  const holeCoords = [
    [-29.5, -29.5],
    [29.5, -29.5],
    [-29.5, 29.5],
    [29.5, 29.5]
  ];

  // 2 × 3 Grid of 6 Switches positioned 100% INSIDE the 70 × 70 mm casing
  // Standard 19.05 mm MX spacing.
  // Top Row: Z = 2.5 mm
  // Bottom Row: Z = 21.55 mm -> Bottom edge of keycaps is at Z = 30.15 mm (4.85 mm margin from Z = 35 mm perimeter!)
  const keyLayout = [
    // Top Row (Z = 2.5 mm)
    { x: -19.05, z: 2.5,   stemColor: 0xe63946, ledColor: 0xff007f, floatOffset: 6.5 },
    { x: 0.0,    z: 2.5,   stemColor: 0xff8fa3, ledColor: 0xff5a00, floatOffset: 0.0 },
    { x: 19.05,  z: 2.5,   stemColor: 0x38bdf8, ledColor: 0xffaa00, floatOffset: 8.5 },

    // Bottom Row (Z = 21.55 mm)
    { x: -19.05, z: 21.55, stemColor: 0x2563eb, ledColor: 0xff006e, floatOffset: 3.5 },
    { x: 0.0,    z: 21.55, stemColor: 0xf1f5f9, ledColor: 0xff7700, floatOffset: -2.0 },
    { x: 19.05,  z: 21.55, stemColor: 0x34d399, ledColor: 0x00ff66, floatOffset: 6.0 }
  ];

  // -------------------------------------------------------------------------
  // 6. DETAILED WHITE ENIG PCB (70 × 70 × 1.6 mm) WITH 2048px SILKSCREEN
  // -------------------------------------------------------------------------
  const pcbShape = createRoundedRectShape(70, 70, 8.0);

  holeCoords.forEach(([hx, hz]) => {
    const hole = new THREE.Path();
    hole.absarc(hx, hz, 1.6, 0, Math.PI * 2, true);
    pcbShape.holes.push(hole);
  });

  // Center Slim Window Cutout for 128 × 32 OLED Module (22 × 6.6 mm)
  const windowHole = new THREE.Path();
  windowHole.moveTo(-8.5, -22.8);
  windowHole.lineTo(13.5, -22.8);
  windowHole.lineTo(13.5, -16.2);
  windowHole.lineTo(-8.5, -16.2);
  windowHole.closePath();
  pcbShape.holes.push(windowHole);

  keyLayout.forEach(k => {
    const swCenter = new THREE.Path();
    swCenter.absarc(k.x, k.z, 2.0, 0, Math.PI * 2, true);
    pcbShape.holes.push(swCenter);
  });

  const pcbGeom = new THREE.ExtrudeGeometry(pcbShape, {
    depth: 1.6,
    bevelEnabled: false
  });
  pcbGeom.rotateX(Math.PI / 2);
  pcbGeom.translate(0, 0.8, 0);

  const pcbMesh = new THREE.Mesh(pcbGeom, whitePcbMat);
  pcbMesh.castShadow = true;
  pcbMesh.receiveShadow = true;
  gPCB.add(pcbMesh);

  // High-Resolution Silkscreen Canvas Texture (2048 × 2048)
  const silkCanvas = document.createElement('canvas');
  silkCanvas.width = 2048;
  silkCanvas.height = 2048;
  const sCtx = silkCanvas.getContext('2d');

  sCtx.fillStyle = '#f9fafc';
  sCtx.fillRect(0, 0, 2048, 2048);

  // Subtle copper routing traces with gold-plated vias
  sCtx.strokeStyle = 'rgba(215, 168, 68, 0.35)';
  sCtx.lineWidth = 7;
  sCtx.beginPath();
  sCtx.moveTo(400, 800); sCtx.lineTo(600, 800); sCtx.lineTo(750, 650); sCtx.lineTo(1200, 650);
  sCtx.moveTo(450, 1000); sCtx.lineTo(850, 1000); sCtx.lineTo(950, 900);
  sCtx.moveTo(1500, 600); sCtx.lineTo(1500, 950); sCtx.lineTo(1350, 1050);
  sCtx.stroke();

  // 4 Dancing Star Figures holding hands across upper center (Visible through glass!)
  sCtx.strokeStyle = '#141820';
  sCtx.fillStyle = '#141820';
  sCtx.lineWidth = 9;
  sCtx.lineCap = 'round';
  sCtx.lineJoin = 'round';

  const starChain = [
    [700, 480],
    [860, 420],
    [1020, 460],
    [1180, 380],
    [1300, 320]
  ];
  sCtx.beginPath();
  starChain.forEach(([sx, sy], idx) => {
    if (idx === 0) sCtx.moveTo(sx, sy);
    else sCtx.lineTo(sx, sy);
  });
  sCtx.stroke();

  function drawStar(ctx, cx, cy, spikes, outerRadius, innerRadius) {
    let rot = (Math.PI / 2) * 3;
    let x = cx;
    let y = cy;
    const step = Math.PI / spikes;

    ctx.beginPath();
    ctx.moveTo(cx, cy - outerRadius);
    for (let i = 0; i < spikes; i++) {
      x = cx + Math.cos(rot) * outerRadius;
      y = cy + Math.sin(rot) * outerRadius;
      ctx.lineTo(x, y);
      rot += step;

      x = cx + Math.cos(rot) * innerRadius;
      y = cy + Math.sin(rot) * innerRadius;
      ctx.lineTo(x, y);
      rot += step;
    }
    ctx.lineTo(cx, cy - outerRadius);
    ctx.closePath();
    ctx.fill();
  }

  starChain.forEach(([sx, sy]) => {
    drawStar(sCtx, sx, sy, 5, 26, 12);
  });
  drawStar(sCtx, 1420, 240, 5, 22, 10);
  drawStar(sCtx, 1500, 180, 5, 18, 8);

  // Vector renderer for the signature graffiti Macrion logo (Stylized M, a, c, R, ringed i with crossbars, drip o, n)
  function drawMacrionGraffitiWordmark(ctx, cx, cy, w, h, angle = 0) {
    ctx.save();
    ctx.translate(cx, cy);
    if (angle) ctx.rotate(angle);
    ctx.fillStyle = '#0a0d14';
    ctx.strokeStyle = '#0a0d14';
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    const sx = w / 500;
    const sy = h / 200;
    ctx.scale(sx, sy);
    ctx.translate(-250, -100);

    // M (Bold flared graffiti legs)
    ctx.beginPath();
    ctx.lineWidth = 18;
    ctx.moveTo(35, 175);
    ctx.bezierCurveTo(40, 105, 45, 50, 60, 25);
    ctx.bezierCurveTo(70, 15, 85, 40, 95, 95);
    ctx.bezierCurveTo(105, 140, 110, 150, 120, 95);
    ctx.bezierCurveTo(130, 45, 145, 25, 160, 40);
    ctx.bezierCurveTo(175, 60, 180, 115, 175, 175);
    ctx.stroke();

    // a (Filled loop with right stem)
    ctx.beginPath();
    ctx.lineWidth = 15;
    ctx.arc(215, 130, 28, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.lineWidth = 14;
    ctx.moveTo(243, 102);
    ctx.lineTo(243, 158);
    ctx.stroke();

    // c (Thick open crescent)
    ctx.beginPath();
    ctx.lineWidth = 16;
    ctx.arc(285, 130, 26, Math.PI * 0.32, Math.PI * 1.78);
    ctx.stroke();

    // R (Upper bowl and flared lower kick)
    ctx.beginPath();
    ctx.lineWidth = 16;
    ctx.moveTo(320, 165);
    ctx.lineTo(320, 72);
    ctx.bezierCurveTo(348, 68, 365, 82, 365, 108);
    ctx.bezierCurveTo(365, 128, 345, 136, 320, 136);
    ctx.stroke();
    ctx.beginPath();
    ctx.lineWidth = 16;
    ctx.moveTo(342, 135);
    ctx.lineTo(368, 172);
    ctx.stroke();

    // i (Signature astrological / planetary cross symbol: Circle head with crossbars)
    ctx.beginPath();
    ctx.lineWidth = 15;
    // Top Circle Head
    ctx.arc(400, 68, 26, 0, Math.PI * 2);
    ctx.stroke();
    // Inner drip into circle head
    ctx.beginPath();
    ctx.lineWidth = 8;
    ctx.moveTo(400, 48);
    ctx.lineTo(400, 78);
    ctx.stroke();
    // Vertical Stem
    ctx.beginPath();
    ctx.lineWidth = 16;
    ctx.moveTo(400, 94);
    ctx.lineTo(400, 175);
    ctx.stroke();
    // Dual Horizontal Crossbars
    ctx.beginPath();
    ctx.lineWidth = 14;
    ctx.moveTo(372, 118);
    ctx.lineTo(428, 118);
    ctx.moveTo(375, 145);
    ctx.lineTo(425, 145);
    ctx.stroke();

    // o with vertical bottom drip
    ctx.beginPath();
    ctx.lineWidth = 15;
    ctx.arc(448, 130, 22, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.lineWidth = 12;
    ctx.moveTo(452, 150);
    ctx.lineTo(452, 188); // Drip tail
    ctx.stroke();

    // n (Arch with terminal flick)
    ctx.beginPath();
    ctx.lineWidth = 15;
    ctx.moveTo(480, 165);
    ctx.lineTo(480, 108);
    ctx.bezierCurveTo(490, 92, 510, 92, 516, 112);
    ctx.lineTo(516, 168);
    ctx.stroke();

    ctx.restore();
  }

  // 1. Primary Left Edge: Draw stylized official logo vertically (replacing plain text and cube)
  drawMacrionGraffitiWordmark(sCtx, 240, 1340, 620, 260, -Math.PI / 2);

  // 2. Center Deck: Draw horizontal logo above the keycaps (matching physical hardware)
  drawMacrionGraffitiWordmark(sCtx, 1100, 710, 480, 200, 0);

  // Dynamic Image Loader for high-res logo stamp onto PCB silkscreen
  if (typeof Image !== 'undefined') {
    const pcbLogoImg = new Image();
    pcbLogoImg.onload = () => {
      const off = document.createElement('canvas');
      off.width = pcbLogoImg.width;
      off.height = pcbLogoImg.height;
      const octx = off.getContext('2d');
      octx.drawImage(pcbLogoImg, 0, 0);
      octx.globalCompositeOperation = 'source-in';
      octx.fillStyle = '#0a0d14';
      octx.fillRect(0, 0, off.width, off.height);

      // Left Edge vertical stamp (replaces text and cube)
      sCtx.save();
      sCtx.translate(240, 1340);
      sCtx.rotate(-Math.PI / 2);
      sCtx.drawImage(off, -310, -130, 620, 260);
      sCtx.restore();

      // Center deck horizontal stamp (matches physical hardware)
      sCtx.save();
      sCtx.drawImage(off, 860, 610, 480, 200);
      sCtx.restore();

      silkTex.needsUpdate = true;
    };
    pcbLogoImg.src = 'macrion-logo.webp';
  }

  // Immersion Gold (ENIG) Solder Pads framing Center 128×32 OLED Window
  sCtx.fillStyle = '#f0bc4a';
  for (let p = 0; p < 6; p++) {
    const py = 370 + p * 32;
    sCtx.fillRect(750, py, 36, 14);
    sCtx.fillRect(1430, py, 36, 14);
  }
  for (let p = 0; p < 11; p++) {
    const px = 810 + p * 54;
    sCtx.fillRect(px, 570, 16, 36);
  }

  // Right Edge: Poetic Quote in lowercase
  sCtx.save();
  sCtx.translate(1940, 1680);
  sCtx.rotate(-Math.PI / 2);
  sCtx.font = '36px "JetBrains Mono", monospace';
  sCtx.fillStyle = '#3c4652';
  sCtx.fillText('before becoming carbon based organisms.', 0, 0);
  sCtx.fillText('perhaps we were fragments from the same dying star.', 0, 52);
  sCtx.restore();

  const silkTex = new THREE.CanvasTexture(silkCanvas);
  silkTex.anisotropy = 4;
  // Same rounded outline as the board, so no square corners stick out of the case
  const silkPlaneGeom = new THREE.ShapeGeometry(createRoundedRectShape(69.2, 69.2, 7.6));
  const silkPos = silkPlaneGeom.attributes.position;
  for (let i = 0; i < silkPos.count; i++) {
    silkPlaneGeom.attributes.uv.setXY(i, silkPos.getX(i) / 69.2 + 0.5, silkPos.getY(i) / 69.2 + 0.5);
  }
  silkPlaneGeom.rotateX(-Math.PI / 2);
  silkPlaneGeom.translate(0, 0.81, 0);
  const silkMesh = new THREE.Mesh(
    silkPlaneGeom,
    new THREE.MeshStandardMaterial({
      map: silkTex,
      roughness: 0.28,
      metalness: 0.1,
      side: THREE.DoubleSide
    })
  );
  silkMesh.receiveShadow = true;
  gPCB.add(silkMesh);

  // Plated Gold Mounting Rings around the 4 M3 holes
  holeCoords.forEach(([hx, hz]) => {
    const ring = new THREE.RingGeometry(1.65, 3.4, 32);
    ring.rotateX(-Math.PI / 2);
    ring.translate(hx, 0.82, hz);
    const ringMesh = new THREE.Mesh(ring, enigGoldMat);
    gPCB.add(ringMesh);
  });

  // -------------------------------------------------------------------------
  // 7. SIMPLE CLEAN TACTILE ROTARY KNOB (TOP-LEFT: X = -21, Z = -20)
  // -------------------------------------------------------------------------
  const encBase = new THREE.Group();
  const encBodyGeom = new THREE.BoxGeometry(11.5, 3.8, 11.5);
  encBodyGeom.translate(0, 1.9, 0);
  const encBodyMesh = new THREE.Mesh(encBodyGeom, stainlessSteelMat);
  encBodyMesh.castShadow = true;
  encBase.add(encBodyMesh);

  const encBushingGeom = new THREE.CylinderGeometry(3.8, 3.8, 3.2, 24);
  encBushingGeom.translate(0, 5.0, 0);
  const encBushingMesh = new THREE.Mesh(encBushingGeom, enigGoldMat);
  encBase.add(encBushingMesh);

  const encShaftGeom = new THREE.CylinderGeometry(3.0, 3.0, 10.0, 24);
  encShaftGeom.translate(0, 8.5, 0);
  const encShaftMesh = new THREE.Mesh(encShaftGeom, stainlessSteelMat);
  encShaftMesh.castShadow = true;
  encBase.add(encShaftMesh);

  encBase.position.set(-21, 0.8, -20);
  gPCB.add(encBase);

  // Simple, tactile cylindrical knob (Height = 7.2 mm, Diameter = 17.6 mm).
  // Sits at Y = 5.9 mm, reaching top level Y = 13.1 mm.
  // EXACT SAME LEVEL AS KEYCAPS, BOTH SIT 4.5 mm (4-5 mm) ABOVE TOP CASING!
  const knobGroup = new THREE.Group();
  const knobShape = new THREE.Shape();
  const knobLobes = 24;
  const rOuter = 8.8;
  const rInner = 8.35;

  for (let i = 0; i <= knobLobes * 4; i++) {
    const angle = (i / (knobLobes * 4)) * Math.PI * 2;
    const wave = Math.sin(angle * knobLobes);
    const r = rInner + (rOuter - rInner) * (0.5 + 0.5 * wave);
    const x = Math.cos(angle) * r;
    const y = Math.sin(angle) * r;
    if (i === 0) knobShape.moveTo(x, y);
    else knobShape.lineTo(x, y);
  }

  const knobGeom = new THREE.ExtrudeGeometry(knobShape, {
    depth: 7.2,
    bevelEnabled: true,
    bevelThickness: 0.6,
    bevelSize: 0.5,
    bevelSegments: 3
  });
  knobGeom.rotateX(Math.PI / 2);
  knobGeom.translate(0, 7.2, 0);

  const knobMesh = new THREE.Mesh(knobGeom, frostedKnobMat);
  knobMesh.castShadow = true;
  knobMesh.receiveShadow = true;
  knobGroup.add(knobMesh);

  // Flat top face with clean, subtle shallow center dimple
  const dishCoreGeom = new THREE.CylinderGeometry(3.2, 1.8, 0.6, 24);
  dishCoreGeom.translate(0, 7.1, 0);
  const dishCoreMesh = new THREE.Mesh(dishCoreGeom, stainlessSteelMat);
  knobGroup.add(dishCoreMesh);

  // Knob Ambient Contact Shadow Disk onto Top Case
  const knobShadowCanvas = document.createElement('canvas');
  knobShadowCanvas.width = 128;
  knobShadowCanvas.height = 128;
  const ksCtx = knobShadowCanvas.getContext('2d');
  const ksGrad = ksCtx.createRadialGradient(64, 64, 8, 64, 64, 58);
  ksGrad.addColorStop(0, 'rgba(0, 0, 0, 0.72)');
  ksGrad.addColorStop(0.5, 'rgba(0, 0, 0, 0.30)');
  ksGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ksCtx.fillStyle = ksGrad;
  ksCtx.fillRect(0, 0, 128, 128);

  const knobShadowTex = new THREE.CanvasTexture(knobShadowCanvas);
  const knobShadowGeom = new THREE.PlaneGeometry(22, 22);
  knobShadowGeom.rotateX(-Math.PI / 2);
  knobShadowGeom.translate(0, 3.65, 0);
  const knobShadowMesh = new THREE.Mesh(
    knobShadowGeom,
    new THREE.MeshBasicMaterial({ map: knobShadowTex, transparent: true, opacity: 0.75, depthWrite: false })
  );
  gTopCase.add(knobShadowMesh);
  knobShadowMesh.position.set(-21, 0, -20);

  // Adjacent Pink/Magenta Light Bleed illuminating Knob lower flank
  const knobGlowLight = new THREE.PointLight(0xff007f, 1.1, 26, 1.8);
  knobGlowLight.position.set(-19.5, 7.5, -12);
  gPCB.add(knobGlowLight);

  knobGroup.position.set(-21, 0, -20);
  gKnob.add(knobGroup);

  // -------------------------------------------------------------------------
  // 8. 0.91" 128 × 32 PIXELS OLED DISPLAY MODULE (4:1 SLIM RECTANGULAR WINDOW)
  // -------------------------------------------------------------------------
  const oledModuleGroup = new THREE.Group();

  // OLED Carrier Substrate PCB (Deep matte navy blue, 25.0 × 1.4 × 7.2 mm)
  // Perfectly centered at X = 2.5, Z = -19.5 mm:
  // - Left edge is at X = 2.5 - 12.5 = -10.0 mm. Knob right edge is at X = -12.2 mm (2.2 mm clean clearance!).
  // - Bottom edge is at Z = -19.5 + 3.6 = -15.9 mm. Keycaps top edge is at Z = -6.1 mm (9.8 mm clean clearance!).
  // DOES NOT TOUCH THE KNOB. DOES NOT TOUCH THE KEYS.
  const oledPcbGeom = new THREE.BoxGeometry(25.0, 1.4, 7.2);
  oledPcbGeom.translate(0, 3.2, 0);
  const oledPcbMesh = new THREE.Mesh(
    oledPcbGeom,
    new THREE.MeshStandardMaterial({ color: 0x0a1c3d, roughness: 0.28, metalness: 0.1 })
  );
  oledPcbMesh.castShadow = true;
  oledModuleGroup.add(oledPcbMesh);

  // 4 Gold I2C Pin Headers (GND, VCC, SCK, SDA) on Left Edge
  for (let p = 0; p < 4; p++) {
    const pinGeom = new THREE.CylinderGeometry(0.32, 0.32, 3.2, 12);
    pinGeom.translate(-11.0, 1.8, -2.4 + p * 1.6);
    const pinMesh = new THREE.Mesh(pinGeom, enigGoldMat);
    oledModuleGroup.add(pinMesh);
  }

  // Exact 128 × 32 OLED Display Canvas (512 × 128 pixels, 4× supersampled for crispness)
  const oledCanvas = document.createElement('canvas');
  oledCanvas.width = 512;
  oledCanvas.height = 128;
  const oCtx = oledCanvas.getContext('2d');

  oCtx.fillStyle = '#010306';
  oCtx.fillRect(0, 0, 512, 128);

  // Glowing Cyan Outer Frame & Pixel Status Lines
  oCtx.strokeStyle = '#00f0ff';
  oCtx.lineWidth = 4;
  oCtx.strokeRect(6, 6, 500, 116);

  // 4 Circular Multi-Eye Glyphs arranged horizontally across the 128 × 32 display
  const eyeConfigs = [
    { type: 'single' }, // Center single eye dot
    { type: 'five' },   // 5 dice dots
    { type: 'four' },   // 4 diamond dots
    { type: 'five' }    // 5 dice dots
  ];

  eyeConfigs.forEach((cfg, idx) => {
    const cx = 64 + idx * 128;
    const cy = 64;
    const r = 26;

    oCtx.beginPath();
    oCtx.arc(cx, cy, r, 0, Math.PI * 2);
    oCtx.strokeStyle = '#00f0ff';
    oCtx.lineWidth = 5;
    oCtx.stroke();

    oCtx.fillStyle = '#00f0ff';

    if (cfg.type === 'single') {
      oCtx.beginPath();
      oCtx.arc(cx, cy, 7.5, 0, Math.PI * 2);
      oCtx.fill();
    } else if (cfg.type === 'five') {
      [
        [0, 0],
        [-11, -11],
        [11, -11],
        [-11, 11],
        [11, 11]
      ].forEach(([dx, dy]) => {
        oCtx.beginPath();
        oCtx.arc(cx + dx, cy + dy, 4.2, 0, Math.PI * 2);
        oCtx.fill();
      });
    } else if (cfg.type === 'four') {
      [
        [0, -12],
        [12, 0],
        [0, 12],
        [-12, 0]
      ].forEach(([dx, dy]) => {
        oCtx.beginPath();
        oCtx.arc(cx + dx, cy + dy, 4.5, 0, Math.PI * 2);
        oCtx.fill();
      });
    }
  });

  const oledTex = new THREE.CanvasTexture(oledCanvas);
  const screenGeom = new THREE.PlaneGeometry(20.0, 5.6);
  screenGeom.rotateX(-Math.PI / 2);
  screenGeom.translate(0, 4.0, 0);
  const screenMesh = new THREE.Mesh(
    screenGeom,
    new THREE.MeshBasicMaterial({ map: oledTex, side: THREE.DoubleSide })
  );
  oledModuleGroup.add(screenMesh);

  // High-Gloss Protective Glass Cover Plate with Studio Reflections
  const oledGlassGeom = new THREE.PlaneGeometry(20.5, 5.8);
  oledGlassGeom.rotateX(-Math.PI / 2);
  oledGlassGeom.translate(0, 4.12, 0);
  const oledGlassMesh = new THREE.Mesh(
    oledGlassGeom,
    new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      roughness: 0.02,
      metalness: 0.02,
      clearcoat: 1.0,
      clearcoatRoughness: 0.01,
      transparent: true,
      opacity: 0.35,
      depthWrite: false
    })
  );
  oledModuleGroup.add(oledGlassMesh);

  const oledGlowLight = new THREE.PointLight(0x00f0ff, 1.1, 24, 1.8);
  oledGlowLight.position.set(0, 5.5, 0);
  oledModuleGroup.add(oledGlowLight);

  // Centered cleanly between Rotary Knob (ends at X = -12.2) and MCU Board (starts at X = 7.5)
  oledModuleGroup.position.set(2.5, 0.8, -19.5);
  gOLED.add(oledModuleGroup);

  // CR2032 Coin Cell Battery under OLED on PCB (Diameter 20mm, Height 2.0mm)
  const coinCellGeom = new THREE.CylinderGeometry(9.8, 9.8, 1.8, 32);
  coinCellGeom.translate(2.5, 1.7, -19.5);
  const coinCellMesh = new THREE.Mesh(
    coinCellGeom,
    new THREE.MeshStandardMaterial({ color: 0xd6dde6, roughness: 0.22, metalness: 0.92 })
  );
  coinCellMesh.receiveShadow = true;
  gPCB.add(coinCellMesh);

  // -------------------------------------------------------------------------
  // 8B. HIGH-SPEED DUAL-CORE MICROCONTROLLER & PRECISION USB TYPE-C RECEPTACLE
  // -------------------------------------------------------------------------
  const mcuGroup = new THREE.Group();

  // 1. MCU Carrier PCB (Royal Blue Solder Mask, 18.0 × 23.5 × 1.2 mm)
  const mcuPcbGeom = new THREE.BoxGeometry(18.0, 1.2, 23.5);
  mcuPcbGeom.translate(0, 0.6, 0);
  const mcuPcbMesh = new THREE.Mesh(
    mcuPcbGeom,
    new THREE.MeshStandardMaterial({ color: 0x0c326b, roughness: 0.28, metalness: 0.12 })
  );
  mcuPcbMesh.receiveShadow = true;
  mcuGroup.add(mcuPcbMesh);

  // Castellated gold edge solder pads with bright solder fillets
  const padGeom = new THREE.BoxGeometry(0.8, 0.35, 0.9);
  const solderFilletGeom = new THREE.CylinderGeometry(0.4, 0.4, 1.2, 8);
  solderFilletGeom.rotateX(Math.PI / 2);
  const solderMat = new THREE.MeshStandardMaterial({ color: 0xd0d8e2, roughness: 0.22, metalness: 0.92 });

  for (let i = 0; i < 14; i++) {
    const pz = -9.5 + i * 1.35;
    // Left pads
    const pMeshL = new THREE.Mesh(padGeom, enigGoldMat);
    pMeshL.position.set(-8.6, 1.2, pz);
    mcuGroup.add(pMeshL);
    const sMeshL = new THREE.Mesh(solderFilletGeom, solderMat);
    sMeshL.position.set(-9.0, 0.6, pz);
    mcuGroup.add(sMeshL);

    // Right pads
    const pMeshR = new THREE.Mesh(padGeom, enigGoldMat);
    pMeshR.position.set(8.6, 1.2, pz);
    mcuGroup.add(pMeshR);
    const sMeshR = new THREE.Mesh(solderFilletGeom, solderMat);
    sMeshR.position.set(9.0, 0.6, pz);
    mcuGroup.add(sMeshR);
  }

  // 5 bottom pads
  for (let i = 0; i < 5; i++) {
    const px = -5.0 + i * 2.5;
    const pMeshB = new THREE.Mesh(padGeom, enigGoldMat);
    pMeshB.position.set(px, 1.2, 11.3);
    pMeshB.rotation.y = Math.PI / 2;
    mcuGroup.add(pMeshB);
  }

  // 2. High-Speed Dual-Core Controller IC (QFN-56 Package)
  const chipGeom = new THREE.BoxGeometry(6.8, 0.85, 6.8);
  chipGeom.translate(0, 1.2 + 0.425, 1.0);
  const chipMesh = new THREE.Mesh(
    chipGeom,
    new THREE.MeshStandardMaterial({ color: 0x141618, roughness: 0.40, metalness: 0.15 })
  );
  chipMesh.castShadow = true;
  mcuGroup.add(chipMesh);

  // IC Pin-1 Index Dot
  const dotGeom = new THREE.CylinderGeometry(0.3, 0.3, 0.1, 12);
  dotGeom.translate(-2.5, 1.2 + 0.86, -1.5);
  const dotMesh = new THREE.Mesh(dotGeom, new THREE.MeshBasicMaterial({ color: 0x606a78 }));
  mcuGroup.add(dotMesh);

  // IC 56 Perimeter Leads
  const leadMat = new THREE.MeshStandardMaterial({ color: 0xd8e0ea, roughness: 0.18, metalness: 0.94 });
  const leadHGeom = new THREE.BoxGeometry(0.35, 0.25, 0.6);
  const leadVGeom = new THREE.BoxGeometry(0.6, 0.25, 0.35);

  for (let i = 0; i < 14; i++) {
    const d = -2.8 + i * 0.43;
    const lt = new THREE.Mesh(leadHGeom, leadMat);
    lt.position.set(d, 1.2 + 0.15, 1.0 - 3.7);
    mcuGroup.add(lt);
    const lb = new THREE.Mesh(leadHGeom, leadMat);
    lb.position.set(d, 1.2 + 0.15, 1.0 + 3.7);
    mcuGroup.add(lb);
    const ll = new THREE.Mesh(leadVGeom, leadMat);
    ll.position.set(-3.7, 1.2 + 0.15, 1.0 + d);
    mcuGroup.add(ll);
    const lr = new THREE.Mesh(leadVGeom, leadMat);
    lr.position.set(3.7, 1.2 + 0.15, 1.0 + d);
    mcuGroup.add(lr);
  }

  // 3. Quartz Crystal Oscillator
  const xtalGeom = new THREE.BoxGeometry(3.2, 0.8, 2.5);
  xtalGeom.translate(0, 1.2 + 0.4, 7.2);
  const xtalMesh = new THREE.Mesh(
    xtalGeom,
    new THREE.MeshStandardMaterial({ color: 0xe0e6ee, roughness: 0.18, metalness: 0.95 })
  );
  mcuGroup.add(xtalMesh);

  // 4. Dual Boot & Reset Micro Pushbuttons
  [-3.5, 3.5].forEach(bz => {
    const btnBaseGeom = new THREE.BoxGeometry(3.0, 1.4, 2.0);
    btnBaseGeom.translate(-5.5, 1.2 + 0.7, bz);
    const btnBaseMesh = new THREE.Mesh(btnBaseGeom, smdResistorMat);
    mcuGroup.add(btnBaseMesh);

    const plungerGeom = new THREE.CylinderGeometry(0.55, 0.55, 0.4, 12);
    plungerGeom.translate(-5.5, 1.2 + 1.5, bz);
    const plungerMesh = new THREE.Mesh(plungerGeom, stainlessSteelMat);
    mcuGroup.add(plungerMesh);
  });

  // 5. Authentic USB Type-C Female Receptacle (Pill/Stadium Metal Shell & Gold Pins)
  const usbcW = 8.94;
  const usbcH = 3.20;
  const usbcR = 1.40;
  const hw = (usbcW - 2 * usbcR) / 2;
  const hh = usbcH / 2;

  const usbcOuter = new THREE.Shape();
  usbcOuter.moveTo(-hw, hh);
  usbcOuter.lineTo(hw, hh);
  usbcOuter.absarc(hw, hh - usbcR, usbcR, Math.PI / 2, -Math.PI / 2, true);
  usbcOuter.lineTo(-hw, -hh);
  usbcOuter.absarc(-hw, -hh + usbcR, usbcR, -Math.PI / 2, Math.PI / 2, true);
  usbcOuter.closePath();

  const cavW = 8.24;
  const cavH = 2.50;
  const cavR = 1.15;
  const hcw = (cavW - 2 * cavR) / 2;
  const hch = cavH / 2;

  const usbcHole = new THREE.Path();
  usbcHole.moveTo(-hcw, hch);
  usbcHole.lineTo(hcw, hch);
  usbcHole.absarc(hcw, hch - cavR, cavR, Math.PI / 2, -Math.PI / 2, true);
  usbcHole.lineTo(-hcw, -hch);
  usbcHole.absarc(-hcw, -hch + cavR, cavR, -Math.PI / 2, Math.PI / 2, true);
  usbcHole.closePath();
  usbcOuter.holes.push(usbcHole);

  const usbcShellGeom = new THREE.ExtrudeGeometry(usbcOuter, {
    depth: 7.3,
    bevelEnabled: true,
    bevelThickness: 0.22,
    bevelSize: 0.16,
    bevelSegments: 2
  });
  // Center height is Y = 1.2 + 1.6 = 2.8 mm. Extrudes along Z from -11.75 to -4.45 mm.
  usbcShellGeom.translate(0, 1.2 + hh, -11.75);
  const usbcShellMesh = new THREE.Mesh(usbcShellGeom, stainlessSteelMat);
  usbcShellMesh.castShadow = true;
  mcuGroup.add(usbcShellMesh);

  // Cavity Backplate
  const backplateShape = new THREE.Shape();
  backplateShape.moveTo(-hcw, hch);
  backplateShape.lineTo(hcw, hch);
  backplateShape.absarc(hcw, hch - cavR, cavR, Math.PI / 2, -Math.PI / 2, true);
  backplateShape.lineTo(-hcw, -hch);
  backplateShape.absarc(-hcw, -hch + cavR, cavR, -Math.PI / 2, Math.PI / 2, true);
  backplateShape.closePath();
  const backplateGeom = new THREE.ShapeGeometry(backplateShape);
  backplateGeom.translate(0, 1.2 + hh, -11.75 + 7.2);
  const backplateMesh = new THREE.Mesh(
    backplateGeom,
    new THREE.MeshStandardMaterial({ color: 0x111316, roughness: 0.65, metalness: 0.1 })
  );
  mcuGroup.add(backplateMesh);

  // Central Contact Tongue (Insulated Black Dielectric Wafer)
  const tongueGeom = new THREE.BoxGeometry(6.6, 0.68, 5.2);
  tongueGeom.translate(0, 1.2 + hh, -11.75 + 2.0 + 2.6);
  const tongueMesh = new THREE.Mesh(tongueGeom, smdResistorMat);
  mcuGroup.add(tongueMesh);

  // 24 Internal Gold-Plated Contact Pins (12 Top + 12 Bottom)
  const usbcPinGeom = new THREE.BoxGeometry(0.24, 0.08, 3.8);
  for (let i = 0; i < 12; i++) {
    const px = -2.75 + i * 0.50;
    // Top contact fingers
    const pt = new THREE.Mesh(usbcPinGeom, enigGoldMat);
    pt.position.set(px, 1.2 + hh + 0.35, -11.75 + 2.4 + 1.9);
    mcuGroup.add(pt);
    // Bottom contact fingers
    const pb = new THREE.Mesh(usbcPinGeom, enigGoldMat);
    pb.position.set(px, 1.2 + hh - 0.35, -11.75 + 2.4 + 1.9);
    mcuGroup.add(pb);
  }

  // 4 PCB Shield Solder Tabs (Through-Hole Mounting Anchors)
  [-4.6, 4.6].forEach(tx => {
    [-10.0, -6.0].forEach(tz => {
      const tabGeom = new THREE.BoxGeometry(0.8, 1.2, 1.2);
      tabGeom.translate(tx, 1.2, tz);
      const tabMesh = new THREE.Mesh(tabGeom, solderMat);
      mcuGroup.add(tabMesh);
    });
  });

  // Placed at top-right (X = 16.5 mm, Z = -23.25 mm), aligning Type-C receptacle mouth flush with rear casing edge at Z = -35.0 mm!
  mcuGroup.position.set(16.5, 0.8, -23.25);
  gPCB.add(mcuGroup);

  // -------------------------------------------------------------------------
  // 9. 6 × MECHANICAL SWITCHES (HEIGHT REDUCED TO SIT PRECISELY UNDER KEYCAPS)
  // -------------------------------------------------------------------------
  // Total switch body reaches Y = 6.2 mm. Keycaps sit at Y = 6.3 mm.
  // Switch dome sits precisely 0.1 mm under keycap bottom.
  // Cross stem inserts cleanly into keycap internal socket up to Y = 10.2 mm.
  keyLayout.forEach(k => {
    const swGroup = new THREE.Group();

    // 1. Lower Housing Base
    const basePlateGeom = new THREE.BoxGeometry(14.4, 1.2, 14.4);
    basePlateGeom.translate(0, 1.4, 0);
    const basePlateMesh = new THREE.Mesh(basePlateGeom, switchBaseMat);
    basePlateMesh.castShadow = true;
    basePlateMesh.receiveShadow = true;
    swGroup.add(basePlateMesh);

    const baseBodyGeom = new THREE.BoxGeometry(13.8, 2.2, 13.8);
    baseBodyGeom.translate(0, 2.5, 0);
    const baseBodyMesh = new THREE.Mesh(baseBodyGeom, switchBaseMat);
    baseBodyMesh.castShadow = true;
    baseBodyMesh.receiveShadow = true;
    swGroup.add(baseBodyMesh);

    // Center bottom stem-guide tube entering PCB
    const swCenterTubeGeom = new THREE.CylinderGeometry(1.9, 1.9, 2.8, 20);
    swCenterTubeGeom.translate(0, -1.0, 0);
    const swCenterTubeMesh = new THREE.Mesh(swCenterTubeGeom, switchBaseMat);
    swGroup.add(swCenterTubeMesh);

    // 2 Side PCB-mount guide pegs
    [-4.8, 4.8].forEach(pegX => {
      const pegGeom = new THREE.CylinderGeometry(0.75, 0.75, 2.2, 12);
      pegGeom.translate(pegX, -0.8, 0);
      const pegMesh = new THREE.Mesh(pegGeom, switchBaseMat);
      swGroup.add(pegMesh);
    });

    // 2 Gold-plated terminal pins extending into hotswap sockets
    [[-3.8, 2.5], [2.5, 4.8]].forEach(([px, pz]) => {
      const pinGeom = new THREE.BoxGeometry(0.65, 3.2, 0.28);
      pinGeom.translate(px, -1.2, pz);
      const pinMesh = new THREE.Mesh(pinGeom, enigGoldMat);
      swGroup.add(pinMesh);
    });

    // 2. Upper Housing Dome: Compact Truncated Pyramid (Reaches Y = 5.8 mm)
    const topDomeGeom = new THREE.CylinderGeometry(
      (10.6 * Math.SQRT2) / 2,
      (14.0 * Math.SQRT2) / 2,
      2.6,
      4,
      1,
      false,
      Math.PI / 4
    );
    topDomeGeom.translate(0, 4.7, 0);
    const topDomeMesh = new THREE.Mesh(topDomeGeom, switchClearHousingMat);
    topDomeMesh.castShadow = true;
    topDomeMesh.receiveShadow = true;
    swGroup.add(topDomeMesh);

    // Center collar (Reaches Y = 6.2 mm, sitting just 0.1 mm under keycap base at Y = 6.3 mm!)
    const chimneyGeom = new THREE.BoxGeometry(6.6, 0.8, 6.6);
    chimneyGeom.translate(0, 6.0, 0);
    const chimneyMesh = new THREE.Mesh(chimneyGeom, switchClearHousingMat);
    swGroup.add(chimneyMesh);

    // South LED lens slot
    const ledLensGeom = new THREE.BoxGeometry(5.4, 1.4, 1.6);
    ledLensGeom.translate(0, 4.2, -5.8);
    const ledLensMesh = new THREE.Mesh(ledLensGeom, switchClearHousingMat);
    swGroup.add(ledLensMesh);

    // 4 Side snap-latch clips
    [[-6.9, -3.2], [-6.9, 3.2], [6.9, -3.2], [6.9, 3.2]].forEach(([lx, lz]) => {
      const clipGeom = new THREE.BoxGeometry(0.7, 2.6, 2.0);
      clipGeom.translate(lx, 3.8, lz);
      const clipMesh = new THREE.Mesh(clipGeom, switchClearHousingMat);
      swGroup.add(clipMesh);
    });

    // 3. Internal Components: Coiled Steel Spring & Dual Gold Contact Leaves
    for (let r = 0; r < 4; r++) {
      const ringGeom = new THREE.TorusGeometry(1.5, 0.22, 8, 16);
      ringGeom.rotateX(Math.PI / 2);
      ringGeom.translate(0, 1.2 + r * 0.9, 0);
      const ringMesh = new THREE.Mesh(ringGeom, steelSpringMat);
      swGroup.add(ringMesh);
    }

    const leafGeom1 = new THREE.BoxGeometry(0.3, 3.6, 3.2);
    leafGeom1.translate(-3.6, 3.0, 1.6);
    const leafGeom2 = new THREE.BoxGeometry(0.3, 2.8, 2.0);
    leafGeom2.rotateZ(-0.25);
    leafGeom2.translate(-2.8, 3.2, 1.6);
    const leafMesh1 = new THREE.Mesh(leafGeom1, enigGoldMat);
    const leafMesh2 = new THREE.Mesh(leafGeom2, enigGoldMat);
    swGroup.add(leafMesh1);
    swGroup.add(leafMesh2);

    // 4. Colored Box Stem (Reaches Y = 10.2 mm, fitting deep inside keycap socket cavity)
    const stemMat = new THREE.MeshStandardMaterial({
      color: k.stemColor,
      roughness: 0.22,
      metalness: 0.08
    });

    // Central MX Cross (+)
    const stemCross1 = new THREE.BoxGeometry(4.0, 4.6, 1.25);
    const stemCross2 = new THREE.BoxGeometry(1.25, 4.6, 4.0);
    stemCross1.translate(0, 8.0, 0);
    stemCross2.translate(0, 8.0, 0);
    const stMesh1 = new THREE.Mesh(stemCross1, stemMat);
    const stMesh2 = new THREE.Mesh(stemCross2, stemMat);
    stMesh1.castShadow = true;
    stMesh2.castShadow = true;
    swGroup.add(stMesh1);
    swGroup.add(stMesh2);

    // Dustproof Box Wall surrounding the cross stem
    const boxWallShape = new THREE.Shape();
    boxWallShape.moveTo(-3.1, -3.1);
    boxWallShape.lineTo(3.1, -3.1);
    boxWallShape.lineTo(3.1, 3.1);
    boxWallShape.lineTo(-3.1, 3.1);
    boxWallShape.closePath();

    const boxInnerHole = new THREE.Path();
    boxInnerHole.moveTo(-2.3, -2.3);
    boxInnerHole.lineTo(2.3, -2.3);
    boxInnerHole.lineTo(2.3, 2.3);
    boxInnerHole.lineTo(-2.3, 2.3);
    boxInnerHole.closePath();
    boxWallShape.holes.push(boxInnerHole);

    const boxWallGeom = new THREE.ExtrudeGeometry(boxWallShape, {
      depth: 3.4,
      bevelEnabled: true,
      bevelThickness: 0.25,
      bevelSize: 0.25,
      bevelSegments: 2
    });
    boxWallGeom.rotateX(Math.PI / 2);
    boxWallGeom.translate(0, 8.4, 0);
    const boxWallMesh = new THREE.Mesh(boxWallGeom, stemMat);
    boxWallMesh.castShadow = true;
    swGroup.add(boxWallMesh);

    // 2 Vertical Slider Guide Rails
    [-2.8, 2.8].forEach(rx => {
      const railGeom = new THREE.BoxGeometry(0.8, 4.4, 1.8);
      railGeom.translate(rx, 5.4, 0);
      const railMesh = new THREE.Mesh(railGeom, stemMat);
      swGroup.add(railMesh);
    });

    swGroup.position.set(k.x, 0, k.z);
    gSwitches.add(swGroup);

    // 5. Per-Key Reverse-Mount WS2812B RGB LED shining upward
    const ledGeom = new THREE.BoxGeometry(2.4, 0.8, 2.4);
    ledGeom.translate(k.x, 0.4, k.z - 5.0);
    const ledMesh = new THREE.Mesh(
      ledGeom,
      new THREE.MeshBasicMaterial({ color: k.ledColor })
    );
    gPCB.add(ledMesh);

    // High-Intensity Dynamic Light Pool illuminating switch, stem, keycap, and glassmorphic enclosure
    const pLight = new THREE.PointLight(k.ledColor, 2.0, 36, 1.6);
    pLight.position.set(k.x, 4.8, k.z);
    gPCB.add(pLight);
  });

  // -------------------------------------------------------------------------
  // 10. 6 × MAHJONG MX STYLE KEYCAPS (ELEVATED 4.5 mm ABOVE TOP CASING DECK)
  // -------------------------------------------------------------------------
  // Keycap Height = 6.8 mm. Base sits at Y = 6.3 mm when assembled.
  // Top of keycaps reaches Y = 13.1 mm.
  // Casing top deck is at Y = 8.6 mm.
  // Result: EXACTLY 4.5 mm (within 4-5 mm range) ABOVE CASING!
  // Bottom row keycaps sit at Z = 21.55 mm, staying 4.85 mm INSIDE the casing edge!
  const keycapMeshes = [];
  const keycapShadowMeshes = [];

  const kcShadowCanvas = document.createElement('canvas');
  kcShadowCanvas.width = 128;
  kcShadowCanvas.height = 128;
  const kcsCtx = kcShadowCanvas.getContext('2d');
  const kcsGrad = kcsCtx.createRadialGradient(64, 64, 16, 64, 64, 62);
  kcsGrad.addColorStop(0, 'rgba(0, 0, 0, 0.85)');
  kcsGrad.addColorStop(0.45, 'rgba(0, 0, 0, 0.40)');
  kcsGrad.addColorStop(0.85, 'rgba(0, 0, 0, 0.10)');
  kcsGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  kcsCtx.fillStyle = kcsGrad;
  kcsCtx.fillRect(0, 0, 128, 128);
  const kcShadowTex = new THREE.CanvasTexture(kcShadowCanvas);

  keyLayout.forEach(k => {
    const kcGroup = new THREE.Group();

    // 1. Crystal Mahjong Tile Body (Height 6.8 mm, Bevel 0.6 mm)
    const capShape = createRoundedRectShape(17.2, 17.2, 2.4);
    const capGeom = new THREE.ExtrudeGeometry(capShape, {
      depth: 6.8,
      bevelEnabled: true,
      bevelThickness: 0.6,
      bevelSize: 0.5,
      bevelSegments: 4
    });
    capGeom.rotateX(Math.PI / 2);
    capGeom.translate(0, 6.8, 0);

    const capMesh = new THREE.Mesh(capGeom, mahjongKeycapMat);
    capMesh.castShadow = true;
    capMesh.receiveShadow = true;
    kcGroup.add(capMesh);

    // 2. Concave Spherical Thumb Dish Indent on top surface with polished specular highlight
    const dishGeom = new THREE.CylinderGeometry(2.4, 5.6, 0.65, 32);
    dishGeom.translate(0, 6.9, 0);
    const dishMesh = new THREE.Mesh(
      dishGeom,
      new THREE.MeshPhysicalMaterial({
        color: 0xffffff,
        roughness: 0.02,
        metalness: 0.04,
        clearcoat: 1.0,
        clearcoatRoughness: 0.01,
        transparent: true,
        opacity: 0.45,
        depthWrite: false
      })
    );
    kcGroup.add(dishMesh);

    // 3. Visible Internal Cylindrical Stem Column with MX Cross Socket Cavity & Color Halo
    const stemColGeom = new THREE.CylinderGeometry(2.7, 2.7, 4.4, 24);
    stemColGeom.translate(0, 2.6, 0);
    const stemColMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: k.ledColor,
      emissiveIntensity: 0.32,
      roughness: 0.20,
      metalness: 0.08,
      transparent: true,
      opacity: 0.94,
      depthWrite: true
    });
    const stemColMesh = new THREE.Mesh(stemColGeom, stemColMat);
    kcGroup.add(stemColMesh);

    const crossArm1 = new THREE.BoxGeometry(4.0, 4.2, 1.25);
    const crossArm2 = new THREE.BoxGeometry(1.25, 4.2, 4.0);
    crossArm1.translate(0, 2.6, 0);
    crossArm2.translate(0, 2.6, 0);
    const crMesh1 = new THREE.Mesh(crossArm1, stainlessSteelMat);
    const crMesh2 = new THREE.Mesh(crossArm2, stainlessSteelMat);
    kcGroup.add(crMesh1);
    kcGroup.add(crMesh2);

    kcGroup.position.set(k.x, 0, k.z);
    gKeycaps.add(kcGroup);
    keycapMeshes.push({ group: kcGroup, baseOffset: k.floatOffset });

    // 4. Per-Key Dynamic Crevice Contact Shadow Plane
    const kcShadowPlaneGeom = new THREE.PlaneGeometry(18.2, 18.2);
    kcShadowPlaneGeom.rotateX(-Math.PI / 2);
    kcShadowPlaneGeom.translate(k.x, 6.35, k.z);
    const kcShadowMesh = new THREE.Mesh(
      kcShadowPlaneGeom,
      new THREE.MeshBasicMaterial({ map: kcShadowTex, transparent: true, opacity: 0.82, depthWrite: false })
    );
    gSwitches.add(kcShadowMesh);
    keycapShadowMeshes.push(kcShadowMesh);
  });

  // -------------------------------------------------------------------------
  // 11. REWORKED CASING: 100% IN-BOUNDS KEY WELL & GLASSMORPHIC AESTHETICS
  // -------------------------------------------------------------------------
  // 70 × 70 mm casing profile with 8.0 mm corner fillets,
  // featuring an open precision rear port slot at X = 16.5 mm for direct Type-C plug access!
  const topShellShape = new THREE.Shape();
  const x0 = -35;
  const y0 = -35;
  const w = 70;
  const h = 70;
  const r = 8.0;

  // Start at bottom-left corner arc
  topShellShape.moveTo(x0 + r, y0);

  // Bottom edge (Rear casing wall Z = -35.0 mm): open port slot at X in [11.3, 21.7] mm!
  // Center is X = 16.5 mm (Width = 10.4 mm, Depth = 3.5 mm)
  topShellShape.lineTo(11.3, y0);
  topShellShape.lineTo(11.3, y0 + 3.5);
  topShellShape.lineTo(21.7, y0 + 3.5);
  topShellShape.lineTo(21.7, y0);
  topShellShape.lineTo(x0 + w - r, y0);

  // Bottom-right corner
  topShellShape.quadraticCurveTo(x0 + w, y0, x0 + w, y0 + r);
  // Right edge
  topShellShape.lineTo(x0 + w, y0 + h - r);
  // Top-right corner
  topShellShape.quadraticCurveTo(x0 + w, y0 + h, x0 + w - r, y0 + h);
  // Top edge (Front wall)
  topShellShape.lineTo(x0 + r, y0 + h);
  // Top-left corner
  topShellShape.quadraticCurveTo(x0, y0 + h, x0, y0 + h - r);
  // Left edge
  topShellShape.lineTo(x0, y0 + r);
  // Bottom-left corner
  topShellShape.quadraticCurveTo(x0, y0, x0 + r, y0);

  // Circular Port for Rotary Knob (Radius 10.2 mm)
  const encCut = new THREE.Path();
  encCut.absarc(-21, -20, 10.2, 0, Math.PI * 2, true);
  topShellShape.holes.push(encCut);

  // Slim Rectangular Bezel Port for 128 × 32 OLED Display (22 × 6.6 mm)
  // Centered at X = 2.5, Z = -19.5 mm:
  // - Clear of knob hole by 2.3 mm (Knob hole ends at X = -10.8 mm)
  // - Clear of key well by 9.4 mm (Key well starts at Z = -6.8 mm)
  const oledCut = new THREE.Path();
  oledCut.moveTo(-8.5, -22.8);
  oledCut.lineTo(13.5, -22.8);
  oledCut.lineTo(13.5, -16.2);
  oledCut.lineTo(-8.5, -16.2);
  oledCut.closePath();
  topShellShape.holes.push(oledCut);

  // Recessed Switch Well Cutout framing all 6 keys COMPLETELY inside the casing!
  // X: from -28.8 to +28.8 mm (6.2 mm side walls)
  // Z: from -6.8 to +31.2 mm (3.8 mm bottom wall from Z = 35 mm perimeter!)
  const keyWell = new THREE.Path();
  keyWell.moveTo(-28.8, -6.8);
  keyWell.lineTo(28.8, -6.8);
  keyWell.lineTo(28.8, 31.2);
  keyWell.lineTo(-28.8, 31.2);
  keyWell.closePath();
  topShellShape.holes.push(keyWell);

  // Top shell is smooth on top with NO screw holes (fastens from bottom into blind standoffs)
  const topShellGeom = new THREE.ExtrudeGeometry(topShellShape, {
    depth: 7.2,
    bevelEnabled: true,
    bevelThickness: 1.0,
    bevelSize: 0.8,
    bevelSegments: 4
  });
  topShellGeom.rotateX(Math.PI / 2);
  topShellGeom.translate(0, 3.6, 0);

  const topShellMesh = new THREE.Mesh(topShellGeom, frostedCaseMat);
  topShellMesh.castShadow = true;
  topShellMesh.receiveShadow = true;
  gTopCase.add(topShellMesh);

  // Sculpted Rear USB Type-C Port Bezel Cutout on Casing Wall (X = 16.5 mm, Z = -35.0 mm)
  const portBezelOuter = new THREE.Shape();
  const pbW = 11.2;
  const pbH = 4.6;
  const pbR = 2.3;
  const hpbW = (pbW - 2 * pbR) / 2;
  const hpbH = pbH / 2;
  portBezelOuter.moveTo(-hpbW, hpbH);
  portBezelOuter.lineTo(hpbW, hpbH);
  portBezelOuter.absarc(hpbW, hpbH - pbR, pbR, Math.PI / 2, -Math.PI / 2, true);
  portBezelOuter.lineTo(-hpbW, -hpbH);
  portBezelOuter.absarc(-hpbW, -hpbH + pbR, pbR, -Math.PI / 2, Math.PI / 2, true);
  portBezelOuter.closePath();

  const portBezelInner = new THREE.Path();
  const pbiW = 9.3;
  const pbiH = 3.5;
  const pbiR = 1.6;
  const hpbiW = (pbiW - 2 * pbiR) / 2;
  const hpbiH = pbiH / 2;
  portBezelInner.moveTo(-hpbiW, hpbiH);
  portBezelInner.lineTo(hpbiW, hpbiH);
  portBezelInner.absarc(hpbiW, hpbiH - pbiR, pbiR, Math.PI / 2, -Math.PI / 2, true);
  portBezelInner.lineTo(-hpbiW, -hpbiH);
  portBezelInner.absarc(-hpbiW, -hpbiH + pbiR, pbiR, -Math.PI / 2, Math.PI / 2, true);
  portBezelInner.closePath();
  portBezelOuter.holes.push(portBezelInner);

  const portBezelGeom = new THREE.ExtrudeGeometry(portBezelOuter, {
    depth: 3.5,
    bevelEnabled: true,
    bevelThickness: 0.35,
    bevelSize: 0.3,
    bevelSegments: 2
  });
  portBezelGeom.translate(16.5, 3.6, -35.0);
  const portBezelMesh = new THREE.Mesh(portBezelGeom, frostedCaseMat);
  portBezelMesh.castShadow = true;
  gTopCase.add(portBezelMesh);

  // Bottom Frosted Glass Base Plate (70 × 70 × 3.0 mm) with Counterbored Screw Holes
  const bottomPlateShape = createRoundedRectShape(70, 70, 8.0);
  holeCoords.forEach(([hx, hz]) => {
    const hole = new THREE.Path();
    hole.absarc(hx, hz, 1.6, 0, Math.PI * 2, true);
    bottomPlateShape.holes.push(hole);
  });

  const bottomPlateGeom = new THREE.ExtrudeGeometry(bottomPlateShape, {
    depth: 3.0,
    bevelEnabled: true,
    bevelThickness: 0.6,
    bevelSize: 0.5,
    bevelSegments: 3
  });
  bottomPlateGeom.rotateX(Math.PI / 2);
  bottomPlateGeom.translate(0, 1.5, 0);

  const bottomPlateMesh = new THREE.Mesh(bottomPlateGeom, bottomPlateMat);
  bottomPlateMesh.castShadow = true;
  bottomPlateMesh.receiveShadow = true;
  gBottomPlate.add(bottomPlateMesh);

  // 4 Clear Silicone Bumpon Rubber Feet at Corners
  holeCoords.forEach(([hx, hz]) => {
    const footGeom = new THREE.CylinderGeometry(4.0, 4.0, 1.6, 24);
    footGeom.translate(hx * 0.86, -0.8, hz * 0.86);
    const footMesh = new THREE.Mesh(
      footGeom,
      new THREE.MeshStandardMaterial({
        color: 0xe6edf5,
        roughness: 0.35,
        metalness: 0.05,
        transparent: true,
        opacity: 0.88,
        depthWrite: true
      })
    );
    footMesh.castShadow = true;
    gBottomPlate.add(footMesh);
  });

  // -------------------------------------------------------------------------
  // 12. HARDWARE: 4 CORNER STANDOFF SCREW COLUMNS FLUSH WITH CASING & M3 SCREWS
  // -------------------------------------------------------------------------
  // Standoff columns reduced to EXACT height = 7.8 mm (PCB top Y = 0.8 to Casing top Y = 8.6 mm)
  // Tops of standoffs sit flush at the EXACT SAME LEVEL as the top casing (no protruding!)
  holeCoords.forEach(([hx, hz]) => {
    const standoffGeom = new THREE.CylinderGeometry(2.2, 2.2, 7.8, 20);
    standoffGeom.translate(hx, 4.7, hz);
    const standoffMesh = new THREE.Mesh(standoffGeom, stainlessSteelMat);
    standoffMesh.castShadow = true;
    gStandoffs.add(standoffMesh);
  });

  // 4 M3 Socket Head Screws FASTENING FROM THE BOTTOM UPWARD (No screws at the top!)
  holeCoords.forEach(([hx, hz]) => {
    const sGroup = new THREE.Group();

    // Screw Head at the bottom (faces downward, flush in bottom plate counterbore)
    const headGeom = new THREE.CylinderGeometry(2.8, 2.8, 3.2, 24);
    headGeom.translate(0, -1.6, 0);
    const headMesh = new THREE.Mesh(headGeom, stainlessSteelMat);
    headMesh.castShadow = true;
    sGroup.add(headMesh);

    // Internal Hex Socket on the bottom face of the screw head
    const hexGeom = new THREE.CylinderGeometry(1.35, 1.35, 1.8, 6);
    hexGeom.translate(0, -2.4, 0);
    const hexMesh = new THREE.Mesh(hexGeom, smdResistorMat);
    sGroup.add(hexMesh);

    // Threaded shaft pointing UPWARD (+Y) through bottom plate, PCB, and standoffs
    const shaftGeom = new THREE.CylinderGeometry(1.5, 1.5, 10.5, 16);
    shaftGeom.translate(0, 5.25, 0);
    const shaftMesh = new THREE.Mesh(shaftGeom, stainlessSteelMat);
    shaftMesh.castShadow = true;
    sGroup.add(shaftMesh);

    sGroup.position.set(hx, 0, hz);
    gBottomScrews.add(sGroup);
  });

  // -------------------------------------------------------------------------
  // 13. AUTHENTIC KAILH MX HOTSWAP SOCKETS & UNDERSIDE HARDWARE
  // -------------------------------------------------------------------------
  // Modeled with true Kailh CPG151101S01 asymmetric dogleg boomerang body,
  // pin entry receptacle cavities, diagonal bridge, gold solder tabs, and contact leaves!
  keyLayout.forEach(k => {
    const hsGroup = new THREE.Group();

    // 1. Terminal 1 Receptacle Lobe (Pin 1: X = -3.8, Z = +2.5)
    const lobe1Geom = new THREE.BoxGeometry(4.0, 1.8, 4.2);
    lobe1Geom.translate(k.x - 3.8, -0.9, k.z + 2.5);
    const lobe1Mesh = new THREE.Mesh(lobe1Geom, hotswapSocketMat);
    lobe1Mesh.castShadow = true;
    hsGroup.add(lobe1Mesh);

    // Pin 1 Entry Cavity Slot
    const slot1Geom = new THREE.BoxGeometry(1.2, 1.82, 1.8);
    slot1Geom.translate(k.x - 3.8, -0.9, k.z + 2.5);
    const slot1Mesh = new THREE.Mesh(slot1Geom, smdResistorMat);
    hsGroup.add(slot1Mesh);

    // 2. Terminal 2 Receptacle Lobe (Pin 2: X = +2.5, Z = +4.8)
    const lobe2Geom = new THREE.BoxGeometry(4.0, 1.8, 4.2);
    lobe2Geom.translate(k.x + 2.5, -0.9, k.z + 4.8);
    const lobe2Mesh = new THREE.Mesh(lobe2Geom, hotswapSocketMat);
    lobe2Mesh.castShadow = true;
    hsGroup.add(lobe2Mesh);

    // Pin 2 Entry Cavity Slot
    const slot2Geom = new THREE.BoxGeometry(1.2, 1.82, 1.8);
    slot2Geom.translate(k.x + 2.5, -0.9, k.z + 4.8);
    const slot2Mesh = new THREE.Mesh(slot2Geom, smdResistorMat);
    hsGroup.add(slot2Mesh);

    // 3. Diagonal Bridging Body connecting Lobe 1 and Lobe 2 into Kailh dogleg boomerang shape
    const bridgeGeom = new THREE.BoxGeometry(7.2, 1.6, 2.8);
    bridgeGeom.rotateY(0.35); // diagonal tilt matching the offset between pin 1 and pin 2
    bridgeGeom.translate(k.x - 0.6, -0.9, k.z + 3.6);
    const bridgeMesh = new THREE.Mesh(bridgeGeom, hotswapSocketMat);
    bridgeMesh.castShadow = true;
    hsGroup.add(bridgeMesh);

    // 4. Two Gold-Plated Solder Wings/Tabs extending to PCB solder pads
    const tab1Geom = new THREE.BoxGeometry(2.4, 0.4, 1.8);
    tab1Geom.translate(k.x - 6.0, -0.2, k.z + 2.5);
    const tab1Mesh = new THREE.Mesh(tab1Geom, enigGoldMat);
    hsGroup.add(tab1Mesh);

    const tab2Geom = new THREE.BoxGeometry(2.4, 0.4, 1.8);
    tab2Geom.translate(k.x + 4.7, -0.2, k.z + 4.8);
    const tab2Mesh = new THREE.Mesh(tab2Geom, enigGoldMat);
    hsGroup.add(tab2Mesh);

    // 5. Internal Beryllium Copper Leaf Contact Clips inside the slots
    [[-3.8, 2.5], [2.5, 4.8]].forEach(([cx, cz]) => {
      const clipGeom = new THREE.BoxGeometry(0.35, 1.4, 1.4);
      clipGeom.translate(k.x + cx, -0.9, k.z + cz);
      const clipMesh = new THREE.Mesh(clipGeom, enigGoldMat);
      hsGroup.add(clipMesh);
    });

    gBottomSMD.add(hsGroup);

    // 1N5819WS SOD-123 Schottky Diode
    const dioGeom = new THREE.BoxGeometry(1.4, 0.9, 3.2);
    dioGeom.translate(k.x + 6.2, -0.9, k.z);
    const dioMesh = new THREE.Mesh(dioGeom, diodeGlassMat);
    dioMesh.castShadow = true;
    gBottomSMD.add(dioMesh);

    const bandGeom = new THREE.BoxGeometry(1.42, 0.92, 0.8);
    bandGeom.translate(k.x + 6.2, -0.9, k.z - 1.0);
    const bandMesh = new THREE.Mesh(
      bandGeom,
      new THREE.MeshBasicMaterial({ color: 0xffffff })
    );
    gBottomSMD.add(bandMesh);

    // 0805 MLCC Decoupling Capacitor
    const mlccGeom = new THREE.BoxGeometry(3.2, 1.2, 1.6);
    mlccGeom.translate(k.x, -0.9, k.z - 4.2);
    const mlccMesh = new THREE.Mesh(mlccGeom, mlccCapMat);
    mlccMesh.castShadow = true;
    gBottomSMD.add(mlccMesh);

    [-1.3, 1.3].forEach(cx => {
      const capEndGeom = new THREE.BoxGeometry(0.65, 1.22, 1.62);
      capEndGeom.translate(k.x + cx, -0.9, k.z - 4.2);
      const capEndMesh = new THREE.Mesh(capEndGeom, stainlessSteelMat);
      gBottomSMD.add(capEndMesh);
    });

    // 0805 SMD Resistor
    const resGeom = new THREE.BoxGeometry(3.2, 0.8, 1.6);
    resGeom.translate(k.x - 5.5, -0.9, k.z - 3.5);
    const resMesh = new THREE.Mesh(resGeom, smdResistorMat);
    resMesh.castShadow = true;
    gBottomSMD.add(resMesh);
  });

  // -------------------------------------------------------------------------
  // 14. EXPANSION & ASSEMBLY ENGINE (PERFECT LEVELING WHEN ASSEMBLED)
  // -------------------------------------------------------------------------
  const smoothstep = t => t * t * (3 - 2 * t);

  // Scroll-driven disassembly state: 0.0 (fully assembled) to 1.0 (fully expanded).
  let currentExpansion = 0.0;
  let targetExpansion  = 0.0;

  // Track the enclosing #inside section for scroll progress calculation
  const insideSection = document.getElementById('inside') || container.closest('section');

  function updateExpansionFromScroll() {
    if (!insideSection) return;
    const rect = insideSection.getBoundingClientRect();
    const totalScrollDist = rect.height - window.innerHeight;
    if (totalScrollDist > 0) {
      // Scale so expansion opens smoothly from 0% to 75% of section scroll travel.
      // The remaining 25% keeps it fully open and naturally scrolls past into #specs!
      const rawProgress = (-rect.top) / (totalScrollDist * 0.75);
      targetExpansion = Math.max(0, Math.min(1, rawProgress));
    }
  }

  window.addEventListener('scroll', updateExpansionFromScroll, { passive: true });
  window.addEventListener('resize', updateExpansionFromScroll, { passive: true });
  updateExpansionFromScroll();

  function applyExpansion(p) {
    const t = smoothstep(p);
    renderer.shadowMap.needsUpdate = true;

    // Assembled state:
    // Casing top deck = Y = 5.0 + 3.6 = 8.6 mm.
    // Standoff screw columns: reach Y = 8.6 mm (FLUSH WITH CASING DECK!).
    // Keycaps: Y = 6.3 + 6.8 = 13.1 mm (EXACTLY 4.5 mm ABOVE CASING DECK!).
    // Knob: Y = 5.9 + 7.2 = 13.1 mm (EXACT SAME LEVEL AS KEYCAPS, 4.5 mm ABOVE CASING!).
    // Switch dome top: Y = 6.2 mm (PRECISELY 0.1 mm UNDER KEYCAP BASE AT Y = 6.3 mm!).
    // OLED screen: Y = 3.6 + 4.0 = 7.6 mm (Recessed 1.0 mm inside casing slot).
    gKnob.position.y         = 5.9  + t * 84.0;
    gOLED.position.y         = 3.6  + t * 52.0;
    gTopCase.position.y      = 5.0  + t * 28.0;
    gSwitches.position.y     = 0.0  + t * 40.0;
    gStandoffs.position.y    = 0.0  + t * 14.0;
    gPCB.position.y          = 0.0;
    gBottomSMD.position.y    = -0.8 - t * 16.0;
    gBottomPlate.position.y  = -3.8 - t * 32.0;
    gBottomScrews.position.y = -3.8 - t * 54.0;

    keycapMeshes.forEach(km => {
      km.group.position.y = 6.3 + t * (66.0 + km.baseOffset);
      km.group.rotation.x = t * (km.baseOffset * 0.015);
      km.group.rotation.z = t * (km.baseOffset * -0.018);
    });

    const shadowOpacity = Math.max(0, 0.82 * (1.0 - t * 2.2));
    keycapShadowMeshes.forEach(sm => {
      sm.material.opacity = shadowOpacity;
    });

    knobShadowMesh.material.opacity = Math.max(0, 0.75 * (1.0 - t * 2.0));

    // contactShadowMesh.scale.setScalar(1.0 + t * 0.38);
    // contactShadowMesh.material.opacity = 0.92 - t * 0.38;
  }

  // Draw calls are the main CPU cost of this scene. Solid parts that share a
  // material and never move relative to each other become a single mesh.
  // Transparent parts stay separate so they keep sorting correctly.
  function mergeSolidMeshes(root, skip = []) {
    root.updateMatrixWorld(true);
    const toRoot = root.matrixWorld.clone().invert();
    const buckets = new Map();

    (function collect(node) {
      node.children.forEach(child => {
        if (skip.includes(child)) return;
        if (child.isMesh && !child.material.transparent) {
          const m = child.material;
          const key = [
            m.type, m.color.getHex(), m.roughness, m.metalness, m.side,
            m.map ? m.map.uuid : '', child.castShadow, child.receiveShadow
          ].join('|');
          if (!buckets.has(key)) buckets.set(key, []);
          buckets.get(key).push(child);
        }
        collect(child);
      });
    })(root);

    buckets.forEach(meshes => {
      if (meshes.length < 2) return;
      const parts = meshes.map(mesh => {
        const g = mesh.geometry.index ? mesh.geometry.toNonIndexed() : mesh.geometry.clone();
        return g.applyMatrix4(toRoot.clone().multiply(mesh.matrixWorld));
      });
      const merged = new THREE.BufferGeometry();
      [['position', 3], ['normal', 3], ['uv', 2]].forEach(([name, size]) => {
        const total = parts.reduce((n, g) => n + g.attributes[name].array.length, 0);
        const data = new Float32Array(total);
        let offset = 0;
        parts.forEach(g => {
          data.set(g.attributes[name].array, offset);
          offset += g.attributes[name].array.length;
        });
        merged.setAttribute(name, new THREE.BufferAttribute(data, size));
      });
      const mesh = new THREE.Mesh(merged, meshes[0].material);
      mesh.castShadow = meshes[0].castShadow;
      mesh.receiveShadow = meshes[0].receiveShadow;
      root.add(mesh);
      meshes.forEach(old => {
        old.parent.remove(old);
        old.geometry.dispose();
      });
    });
  }

  const movingKeycaps = keycapMeshes.map(km => km.group);
  modelRoot.children.forEach(group => mergeSolidMeshes(group, movingKeycaps));
  movingKeycaps.forEach(group => mergeSolidMeshes(group));

  // Apply initial assembled state
  applyExpansion(0.0);

  window.__macropad3d = { scene, camera, renderer, canvas, modelRoot, applyExpansion };

  // -------------------------------------------------------------------------
  // 15. INTERACTION: CLICK-TO-TOGGLE EXPAND / ASSEMBLE & ORBIT DRAG
  // -------------------------------------------------------------------------
  let isDragging = false;
  let prevMouseX = 0;
  let prevMouseY = 0;
  let rotX = 0;
  let rotY = 0;
  let targetRotX = 0;
  let targetRotY = 0;

  canvas.addEventListener('pointerdown', e => {
    isDragging = true;
    prevMouseX = e.clientX;
    prevMouseY = e.clientY;
    canvas.style.cursor = 'grabbing';
  });

  window.addEventListener('pointermove', e => {
    if (!isDragging) return;
    const dx = e.clientX - prevMouseX;
    const dy = e.clientY - prevMouseY;
    prevMouseX = e.clientX;
    prevMouseY = e.clientY;

    targetRotY += dx * 0.0075;
    targetRotX += dy * 0.0075;
    targetRotX = Math.max(-Math.PI / 4, Math.min(Math.PI / 3, targetRotX));
  });

  function endDrag() {
    if (!isDragging) return;
    isDragging = false;
    canvas.style.cursor = 'pointer';
  }

  window.addEventListener('pointerup', endDrag);
  // Touch scrolling cancels the pointer instead of releasing it
  window.addEventListener('pointercancel', endDrag);

  // Allow standard page scrolling across canvas without getting stuck.
  // Zooming can still be adjusted when Ctrl key is held, or pinch-to-zoom.
  canvas.addEventListener('wheel', e => {
    if (e.ctrlKey) {
      e.preventDefault();
      targetZoomDist += e.deltaY * 0.16;
      targetZoomDist = Math.max(160, Math.min(420, targetZoomDist));
    }
  }, { passive: false });

  // -------------------------------------------------------------------------
  // 16. ANIMATION RENDER LOOP WITH NATURAL FLOATING LEVITATION (FLUID 60 FPS)
  // -------------------------------------------------------------------------
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let rafId = null;
  let lastTime = 0;
  let idleTime = 0;

  function renderFrame(dt) {
    // Same easing speed on 60 Hz, 120 Hz and slow devices
    const ease = rate => 1 - Math.pow(1 - rate, dt * 60);

    const gap = targetExpansion - currentExpansion;
    if (gap !== 0) {
      currentExpansion = Math.abs(gap) < 0.0005 ? targetExpansion : currentExpansion + gap * ease(0.14);
      applyExpansion(currentExpansion);
    }

    if (!isDragging && !still) {
      targetRotY += 0.18 * dt;
      idleTime += 1.2 * dt;
    }

    rotX += (targetRotX - rotX) * ease(0.12);
    rotY += (targetRotY - rotY) * ease(0.12);
    zoomDist += (targetZoomDist - zoomDist) * ease(0.12);

    // Step back while the parts spread out so that nothing is cut off
    const dist = zoomDist * (1 + 0.28 * smoothstep(currentExpansion));
    const elev = 0.54 + rotX;
    const hDist = Math.cos(elev) * dist;
    // Float the camera rather than the model: it looks the same, and the
    // shadow map stays valid between frames.
    const bob = Math.sin(idleTime) * 1.5;

    camera.position.set(
      Math.sin(rotY + Math.PI / 4) * hDist,
      Math.sin(elev) * dist - bob,
      Math.cos(rotY + Math.PI / 4) * hDist
    );
    camera.lookAt(0, 10.5 - bob, 0);
    renderer.render(scene, camera);
  }

  function animate(now) {
    rafId = requestAnimationFrame(animate);
    const dt = Math.min((now - lastTime) / 1000, 0.05);
    lastTime = now;
    renderFrame(dt);
  }

  // -------------------------------------------------------------------------
  // 17. RESIZE HANDLING & ONLY RENDERING WHILE ON SCREEN
  // -------------------------------------------------------------------------
  let viewW = 0;
  let viewH = 0;

  function handleResize() {
    const w = container.clientWidth;
    const h = container.clientHeight;
    if (!w || !h || (w === viewW && h === viewH)) return;
    viewW = w;
    viewH = h;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
    renderFrame(0); // resizing clears the canvas, so redraw before it is shown
  }

  handleResize(); // the first frame also compiles the shaders, before the user scrolls here
  new ResizeObserver(handleResize).observe(container);

  new IntersectionObserver(entries => {
    const visible = entries[entries.length - 1].isIntersecting;
    if (visible && rafId === null) {
      lastTime = performance.now();
      rafId = requestAnimationFrame(animate);
    } else if (!visible && rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  }, { rootMargin: '100px' }).observe(container);
}

// Build the scene once the page has painted, so it doesn't delay the hero
function bootMacropadStudio() {
  if (window.requestIdleCallback) requestIdleCallback(initMacropadStudio, { timeout: 1500 });
  else setTimeout(initMacropadStudio, 200);
}

if (document.readyState === 'complete') bootMacropadStudio();
else window.addEventListener('load', bootMacropadStudio);
