const cameraShots = {};
const cameraGoal = {};

function moveCamera(screen) {
  const shot = cameraShots[screen] || cameraShots.home;
  if (!shot) return;
  cameraGoal.position.copy(shot.position);
  cameraGoal.target.copy(shot.target);
}

function findCamera(model) {
  let found = null;
  model.traverse(node => {
    if (node.isCamera && !found) found = node;
  });
  return found;
}

function readPose(cameraModel, center, height, lens) {
  const camera = findCamera(cameraModel);
  if (!camera) return { eye: new THREE.Vector3(center.x, center.y, center.z + height * 6), aim: center.clone() };

  const eye = camera.getWorldPosition(new THREE.Vector3());
  const forward = new THREE.Vector3(1, 0, 0).applyQuaternion(camera.getWorldQuaternion(new THREE.Quaternion()));
  lens.fov = camera.fov || lens.fov;
  lens.aspect = camera.aspect || lens.aspect;
  return { eye, aim: eye.clone().addScaledVector(forward, eye.distanceTo(center)) };
}

function shotAround(rig, angle, dolly, lift, pan) {
  const up = new THREE.Vector3(0, 1, 0);
  const turn = point => point.clone().sub(rig.center).applyAxisAngle(up, THREE.MathUtils.degToRad(angle)).add(rig.center);
  const target = turn(rig.aim);
  const position = turn(rig.eye).sub(target).multiplyScalar(dolly).add(target);
  position.y = Math.max(position.y + lift * rig.height, groundHeightAt(rig.ground, position.x, position.z, rig.lowest) + rig.height * .4);
  if (pan) target.sub(position).applyAxisAngle(up, THREE.MathUtils.degToRad(pan)).add(position);
  return { position, target };
}

function skyAbove(shot, height) {
  const forward = shot.target.clone().sub(shot.position).setY(0).normalize();
  const target = shot.position.clone().addScaledVector(forward, height).add(new THREE.Vector3(0, height * 2.2, 0));
  return { position: shot.position.clone(), target };
}

function frameShots(rig) {
  cameraShots.home = shotAround(rig, 0, 1.12, 0, -5);
  cameraShots.shop = shotAround(rig, -22, .92, 0);
  cameraShots.music = shotAround(rig, 28, 1, .15);
  cameraShots.about = shotAround(rig, -14, 1.12, .3);
  cameraShots.members = shotAround(rig, 14, .9, 0, -12);
  cameraShots.member = shotAround(rig, 0, 1.25, .5);
  cameraShots.secret = skyAbove(cameraShots.home, rig.height);
  cameraShots.product = cameraShots.shop;
  cameraShots.cart = cameraShots.shop;
}
