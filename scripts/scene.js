const fogColor = 0xa9cfe6;
const motionRate = 144;
const pixelRows = 405;
const world = {};

function createRenderer() {
  try {
    return new THREE.WebGLRenderer({ canvas: $('#scene'), antialias: false });
  } catch (error) {
    return null;
  }
}

async function startScene(models) {
  if (!window.THREE) return;
  const renderer = createRenderer();
  if (!renderer) return;

  renderer.setClearColor(fogColor);
  world.renderer = renderer;
  world.scene = new THREE.Scene();
  world.scene.fog = new THREE.FogExp2(fogColor, .003);
  world.camera = new THREE.PerspectiveCamera(22, 1, 10, 40000);
  world.lens = { fov: 22, aspect: 16 / 9 };
  world.sun = new THREE.DirectionalLight(0xfff3dd, .6);
  world.glow = new THREE.PointLight(0x7dff5a, 1.2, 2600, 1.6);
  world.sky = createSky(0x1d5ec4, fogColor);
  world.snow = createSnow();
  world.scene.add(new THREE.AmbientLight(0xa6c6e4, .34), world.sun, world.glow, world.sky, world.snow);
  world.framing = { position: new THREE.Vector3(0, 500, 2500), target: new THREE.Vector3() };
  world.fogDensity = .003;
  world.mixer = null;
  world.pointer = { x: 0, y: 0 };
  world.clock = new THREE.Clock();
  world.isStill = matchMedia('(prefers-reduced-motion: reduce)').matches;
  cameraGoal.position = world.framing.position.clone();
  cameraGoal.target = world.framing.target.clone();

  addEventListener('pointermove', followPointer);
  addEventListener('resize', fitView);
  fitView();
  drawFrame();

  placeModels(await models);
  renderer.render(world.scene, world.camera);
}

function placeModels([cameraModel, ground, figure]) {
  world.scene.add(ground, figure);
  fixMaterials(ground);
  fixMaterials(figure);
  coverInSnow(ground);
  world.scene.updateMatrixWorld(true);
  cameraModel.updateMatrixWorld(true);

  const box = new THREE.Box3().setFromObject(figure);
  const height = box.getSize(new THREE.Vector3()).y;
  const center = box.getCenter(new THREE.Vector3());
  const pose = readPose(cameraModel, center, height, world.lens);
  frameShots({ eye: pose.eye, aim: pose.aim, center, height, ground, lowest: box.min.y });
  world.framing.position.copy(cameraShots.home.position);
  world.framing.target.copy(cameraShots.home.target);
  moveCamera(currentScreen);

  world.sun.position.copy(center).add(new THREE.Vector3(-height * 3, height * 6, height * 4));
  world.glow.position.copy(center).add(new THREE.Vector3(0, height * .3, height * .6));
  world.glow.distance = height * 6;
  spreadSnow(world.snow, center, height, groundHeightAt(ground, center.x, center.z, box.min.y));

  rebindSkeletons(figure);
  world.mixer = animate(figure);
  fitView();
  world.fogDensity = .00022;
}

function followPointer(event) {
  world.pointer.x = event.clientX / innerWidth - .5;
  world.pointer.y = event.clientY / innerHeight - .5;
}

function fitView() {
  const aspect = innerWidth / innerHeight;
  const lens = { fov: world.lens.fov, aspect: aspect < 1 ? 1 : world.lens.aspect };
  world.renderer.setPixelRatio(1 / Math.max(2, Math.round(Math.min(innerWidth, innerHeight) / pixelRows)));
  world.renderer.setSize(innerWidth, innerHeight, false);
  world.camera.aspect = aspect;
  world.camera.fov = aspect >= lens.aspect ? lens.fov : THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(lens.fov) / 2) * lens.aspect / aspect));
  world.camera.updateProjectionMatrix();
}

function drawFrame() {
  const { camera, framing, pointer, sky } = world;
  const delta = Math.min(world.clock.getDelta(), .1);
  const time = world.clock.elapsedTime;
  const frames = delta * motionRate;
  const glide = world.isStill ? 1 : 1 - .975 ** frames;
  const up = new THREE.Vector3(0, 1, 0);

  framing.position.lerp(cameraGoal.position, glide);
  framing.target.lerp(cameraGoal.target, glide);
  const reach = framing.position.distanceTo(framing.target) * .05;
  const side = new THREE.Vector3().subVectors(framing.target, framing.position).cross(up).normalize();
  camera.position.copy(framing.position);
  camera.position.addScaledVector(side, (pointer.x * 1.2 + Math.sin(time * .2) * .4) * reach);
  camera.position.addScaledVector(up, (-pointer.y * .8 + Math.sin(time * .3) * .15) * reach);
  camera.lookAt(framing.target);
  sky.position.copy(camera.position);
  world.scene.fog.density += (world.fogDensity - world.scene.fog.density) * glide;

  if (!world.isStill) {
    sky.material.uniforms.time.value = time;
    if (world.mixer) world.mixer.update(delta);
    fallSnow(world.snow, time, frames);
    world.glow.intensity = 1.2 + Math.sin(time * 1.7) * .2;
  }

  world.renderer.render(world.scene, camera);
  requestAnimationFrame(drawFrame);
}
