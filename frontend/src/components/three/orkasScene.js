import {
  AmbientLight,
  CapsuleGeometry,
  CatmullRomCurve3,
  Color,
  DirectionalLight,
  Group,
  Mesh,
  MeshPhysicalMaterial,
  PerspectiveCamera,
  PMREMGenerator,
  Scene,
  TorusGeometry,
  TubeGeometry,
  Vector3,
  WebGLRenderer,
} from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

const YELLOW = "#ffc629";

// The Orkas mark in 3D: lens, handle and briefcase
const createMark = () => {
  const mark = new Group();
  const white = new MeshPhysicalMaterial({
    color: "#ffffff",
    roughness: 0.22,
    clearcoat: 1,
    clearcoatRoughness: 0.15,
  });
  const yellow = new MeshPhysicalMaterial({
    color: YELLOW,
    roughness: 0.3,
    clearcoat: 0.8,
    clearcoatRoughness: 0.2,
  });

  mark.add(new Mesh(new TorusGeometry(1.5, 0.3, 40, 120), white));

  const handle = new Mesh(new CapsuleGeometry(0.3, 1.15, 16, 32), yellow);
  handle.rotation.z = Math.PI / 4;
  handle.position.set(1.8, -1.8, 0);
  mark.add(handle);

  const briefcase = new Group();
  const lid = new Mesh(new RoundedBoxGeometry(1.4, 0.46, 0.5, 6, 0.1), yellow);
  lid.position.y = 0.2;
  const base = new Mesh(new RoundedBoxGeometry(1.4, 0.46, 0.5, 6, 0.1), yellow);
  base.position.y = -0.32;
  const clasp = new Mesh(new RoundedBoxGeometry(0.26, 0.2, 0.58, 4, 0.05), white);
  clasp.position.y = -0.06;
  const grip = new Mesh(
    new TubeGeometry(
      new CatmullRomCurve3([
        new Vector3(-0.3, 0.38, 0),
        new Vector3(-0.28, 0.62, 0),
        new Vector3(0, 0.7, 0),
        new Vector3(0.28, 0.62, 0),
        new Vector3(0.3, 0.38, 0),
      ]),
      40,
      0.065,
      12,
    ),
    yellow,
  );
  briefcase.add(lid, base, clasp, grip);
  mark.add(briefcase);

  return { mark, briefcase };
};

/** Starts the scene inside `container`. Returns a function that stops and frees it. */
export const startOrkasScene = (container, { animate = true } = {}) => {
  const renderer = new WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
  container.appendChild(renderer.domElement);
  renderer.domElement.style.display = "block";

  const scene = new Scene();
  const camera = new PerspectiveCamera(35, 1, 0.1, 50);

  const pmrem = new PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  const environment = pmrem.fromScene(room, 0.04);
  scene.environment = environment.texture;
  scene.environmentIntensity = 0.38;
  room.dispose();
  pmrem.dispose();

  scene.add(new AmbientLight("#ffffff", 0.12));
  const key = new DirectionalLight("#ffffff", 1.35);
  key.position.set(3.5, 6, 4);
  const rim = new DirectionalLight(new Color("#8f7bff"), 2.5);
  rim.position.set(-5, -1, -3);
  scene.add(key, rim);

  const world = new Group();
  scene.add(world);
  const { mark, briefcase } = createMark();
  mark.position.set(-0.15, 0.15, 0);
  world.add(mark);

  const pointer = { x: 0, y: 0 };
  const onPointerMove = (event) => {
    pointer.x = (event.clientX / window.innerWidth) * 2 - 1;
    pointer.y = (event.clientY / window.innerHeight) * 2 - 1;
  };

  // Everything is a function of time, so the first frame is already a good still
  const draw = (seconds) => {
    mark.rotation.y = -0.35 + Math.sin(seconds * 0.6) * 0.35;
    mark.rotation.x = 0.08 + Math.sin(seconds * 0.45) * 0.08;
    briefcase.rotation.y = Math.sin(seconds * 0.9) * 0.5;
    briefcase.position.y = Math.sin(seconds * 1.4) * 0.05;
    world.rotation.y += (pointer.x * 0.3 - world.rotation.y) * 0.06;
    world.rotation.x += (pointer.y * 0.18 - world.rotation.x) * 0.06;
    renderer.render(scene, camera);
  };

  let elapsed = 0;
  let last = null;
  const loop = (time) => {
    if (last !== null) elapsed += Math.min((time - last) / 1000, 0.1);
    last = time;
    draw(elapsed);
  };

  const resize = () => {
    const { clientWidth: width, clientHeight: height } = container;
    if (!width || !height) return;
    renderer.setSize(width, height);
    camera.aspect = width / height;
    // Keep the whole composition (about 5 x 5 units) in view at any shape
    const halfFov = Math.tan((camera.fov * Math.PI) / 360);
    camera.position.z = Math.max(5.2 / (2 * halfFov), 5.2 / (2 * halfFov * camera.aspect)) + 0.6;
    camera.updateProjectionMatrix();
    draw(elapsed);
  };
  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(container);
  resize();

  // Do not use the GPU while the hero is scrolled out of view
  let visibilityObserver;
  if (animate) {
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    visibilityObserver = new IntersectionObserver(([entry]) => {
      last = null;
      renderer.setAnimationLoop(entry.isIntersecting ? loop : null);
    });
    visibilityObserver.observe(container);
  }

  return () => {
    renderer.setAnimationLoop(null);
    window.removeEventListener("pointermove", onPointerMove);
    resizeObserver.disconnect();
    visibilityObserver?.disconnect();
    scene.traverse((object) => {
      object.geometry?.dispose();
      object.material?.dispose();
    });
    environment.dispose();
    renderer.dispose();
    renderer.forceContextLoss();
    renderer.domElement.remove();
  };
};
