import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { VRButton } from "three/addons/webxr/VRButton.js";
import { HOLDINGS, ORBITS } from "./data.js";

const canvas = document.querySelector("#scene");
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.xr.enabled = true;
document.body.appendChild(VRButton.createButton(renderer));

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x050816);
scene.fog = new THREE.Fog(0x050816, 24, 52);

const camera = new THREE.PerspectiveCamera(55, 1, 0.1, 100);
camera.position.set(0, 9, 20);

const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true;
controls.maxDistance = 38;
controls.minDistance = 7;

scene.add(new THREE.AmbientLight(0xffffff, 0.75));
const sunLight = new THREE.PointLight(0xffe6a3, 140, 60);
scene.add(sunLight);

const core = new THREE.Mesh(
  new THREE.SphereGeometry(1.35, 48, 32),
  new THREE.MeshStandardMaterial({
    color: 0xffc857,
    emissive: 0x8a5200,
    emissiveIntensity: 0.85,
    roughness: 0.35,
  }),
);
core.name = "Portfolio core";
scene.add(core);

function makeLabel(text) {
  const labelCanvas = document.createElement("canvas");
  labelCanvas.width = 256;
  labelCanvas.height = 96;
  const ctx = labelCanvas.getContext("2d");
  ctx.font = "700 42px Inter, system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "rgba(244, 247, 255, 0.95)";
  ctx.shadowColor = "rgba(0, 0, 0, 0.8)";
  ctx.shadowBlur = 10;
  ctx.fillText(text, 128, 48);
  const texture = new THREE.CanvasTexture(labelCanvas);
  const sprite = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: texture, transparent: true, depthWrite: false }),
  );
  sprite.scale.set(1.7, 0.64, 1);
  return sprite;
}

function addOrbitRing(radius) {
  const points = [];
  for (let i = 0; i <= 160; i += 1) {
    const angle = (i / 160) * Math.PI * 2;
    points.push(new THREE.Vector3(Math.cos(angle) * radius, 0, Math.sin(angle) * radius));
  }
  const geometry = new THREE.BufferGeometry().setFromPoints(points);
  const material = new THREE.LineBasicMaterial({
    color: 0x315a9e,
    transparent: true,
    opacity: 0.55,
  });
  scene.add(new THREE.Line(geometry, material));
}

Object.values(ORBITS).forEach(addOrbitRing);

// Small starfield so the scene reads as a spatial environment in a headset,
// not just a chart floating on a flat background.
const starGeometry = new THREE.BufferGeometry();
const starPositions = [];
for (let i = 0; i < 900; i += 1) {
  const radius = 34 + Math.random() * 18;
  const theta = Math.random() * Math.PI * 2;
  const phi = Math.acos(2 * Math.random() - 1);
  starPositions.push(
    radius * Math.sin(phi) * Math.cos(theta),
    radius * Math.cos(phi) * 0.55,
    radius * Math.sin(phi) * Math.sin(theta),
  );
}
starGeometry.setAttribute("position", new THREE.Float32BufferAttribute(starPositions, 3));
scene.add(
  new THREE.Points(
    starGeometry,
    new THREE.PointsMaterial({ color: 0xbdd7ff, size: 0.07, transparent: true, opacity: 0.8 }),
  ),
);

const riskColor = new THREE.Color();
const returnColor = new THREE.Color();
function colorFor(holding, mode) {
  if (mode === "return") {
    // Red for a down day, green for an up day, muted near zero.
    const strength = THREE.MathUtils.clamp(Math.abs(holding.dayReturn) / 0.015, 0.15, 1);
    returnColor.set(holding.dayReturn >= 0 ? 0x2ee6a8 : 0xff5c7a);
    return returnColor.multiplyScalar(0.45 + strength * 0.55);
  }
  // Blue (lower risk) through amber to red (higher risk).
  riskColor.setHSL(0.62 - holding.risk * 0.62, 0.85, 0.58);
  return riskColor;
}

const bodies = HOLDINGS.map((holding, index) => {
  const radius = 0.32 + Math.sqrt(holding.weight) * 1.15;
  const mesh = new THREE.Mesh(
    new THREE.SphereGeometry(radius, 40, 28),
    new THREE.MeshStandardMaterial({ roughness: 0.38, metalness: 0.08 }),
  );
  mesh.userData.holding = holding;
  const label = makeLabel(holding.symbol);
  label.position.y = radius + 0.42;
  mesh.add(label);
  scene.add(mesh);
  return {
    holding,
    mesh,
    orbitRadius: ORBITS[holding.assetClass],
    angle: index * 2.399963, // golden angle spacing
    speed: 0.16 / Math.sqrt(ORBITS[holding.assetClass]),
    tilt: (index % 3 - 1) * 0.08,
  };
});

let colorMode = "risk";
function applyColors() {
  bodies.forEach(({ holding, mesh }) => {
    mesh.material.color.copy(colorFor(holding, colorMode));
    mesh.material.emissive.copy(colorFor(holding, colorMode)).multiplyScalar(0.18);
  });
  document.querySelector("#mode-risk").classList.toggle("is-active", colorMode === "risk");
  document.querySelector("#mode-return").classList.toggle("is-active", colorMode === "return");
}
applyColors();

document.querySelector("#mode-risk").addEventListener("click", () => {
  colorMode = "risk";
  applyColors();
});
document.querySelector("#mode-return").addEventListener("click", () => {
  colorMode = "return";
  applyColors();
});

let motion = true;
const motionButton = document.querySelector("#toggle-motion");
motionButton.addEventListener("click", () => {
  motion = !motion;
  motionButton.textContent = motion ? "Pause orbits" : "Resume orbits";
});

const detail = {
  name: document.querySelector("#detail-name"),
  assetClass: document.querySelector("#detail-class"),
  weight: document.querySelector("#detail-weight"),
  risk: document.querySelector("#detail-risk"),
  dayReturn: document.querySelector("#detail-return"),
};

function selectHolding(holding) {
  detail.name.textContent = `${holding.symbol} · ${holding.name}`;
  detail.assetClass.textContent = holding.assetClass;
  detail.weight.textContent = `${(holding.weight * 100).toFixed(1)}%`;
  detail.risk.textContent = `${Math.round(holding.risk * 100)} / 100`;
  const sign = holding.dayReturn > 0 ? "+" : "";
  detail.dayReturn.textContent = `${sign}${(holding.dayReturn * 100).toFixed(2)}%`;
}
selectHolding(HOLDINGS[0]);

const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
canvas.addEventListener("pointerdown", (event) => {
  pointer.x = (event.clientX / window.innerWidth) * 2 - 1;
  pointer.y = -(event.clientY / window.innerHeight) * 2 + 1;
  raycaster.setFromCamera(pointer, camera);
  const hit = raycaster.intersectObjects(bodies.map((body) => body.mesh), false)[0];
  if (hit) selectHolding(hit.object.userData.holding);
});

async function reportXrSupport() {
  const status = document.querySelector("#xr-status");
  if (!navigator.xr) {
    status.textContent = "WebXR is not available in this browser; the 3D desktop view still works.";
    return;
  }
  const supported = await navigator.xr.isSessionSupported("immersive-vr").catch(() => false);
  status.textContent = supported
    ? "WebXR immersive-vr is available on this device."
    : "WebXR is present, but immersive-vr is not available on this device.";
}
reportXrSupport();

function resize() {
  const width = window.innerWidth;
  const height = window.innerHeight;
  renderer.setSize(width, height, false);
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
}
window.addEventListener("resize", resize);
resize();

const clock = new THREE.Clock();
renderer.setAnimationLoop(() => {
  const delta = Math.min(clock.getDelta(), 0.05);
  core.rotation.y += delta * 0.18;
  bodies.forEach((body) => {
    if (motion) body.angle += delta * body.speed;
    body.mesh.position.set(
      Math.cos(body.angle) * body.orbitRadius,
      Math.sin(body.angle * 2) * body.tilt,
      Math.sin(body.angle) * body.orbitRadius,
    );
    body.mesh.rotation.y += delta * 0.7;
  });
  controls.update();
  renderer.render(scene, camera);
});
