async function loadModels() {
  const loader = new THREE.FBXLoader();
  const load = path => new Promise((resolve, reject) => loader.load(path, resolve, undefined, reject));
  return Promise.all([load('3d/cameramodel.fbx'), load('3d/groundmodel.fbx'), load('3d/figuremodel.fbx')]);
}

function materialsOf(model) {
  const materials = [];
  model.traverse(node => {
    if (node.isMesh) [].concat(node.material).forEach(material => materials.push({ node, material }));
  });
  return materials;
}

function fixMaterials(model) {
  for (const { node, material } of materialsOf(model)) {
    if (material.map) material.color.setHex(0xffffff);
    if (material.alphaMap) {
      material.alphaMap = null;
      material.transparent = false;
      material.opacity = 1;
      material.needsUpdate = true;
    }
    if (node.matrixWorld.determinant() < 0) material.side = THREE.DoubleSide;
  }
}

function coverInSnow(ground) {
  for (const { material } of materialsOf(ground)) {
    material.map = null;
    material.emissiveMap = null;
    material.color.setHex(0xffffff);
    material.emissive.setHex(0x8a96a8);
    material.needsUpdate = true;
  }
}

function groundHeightAt(ground, x, z, fallback) {
  const ray = new THREE.Raycaster(new THREE.Vector3(x, 1e6, z), new THREE.Vector3(0, -1, 0));
  const hit = ray.intersectObject(ground, true)[0];
  return hit ? hit.point.y : fallback;
}

function rebindSkeletons(figure) {
  figure.traverse(node => {
    if (!node.isSkinnedMesh) return;
    const bones = node.skeleton.bones.map(bone => figure.getObjectByName(bone.name) || bone);
    node.bind(new THREE.Skeleton(bones, node.skeleton.boneInverses), node.bindMatrix);
  });
}

function motionOf(clip) {
  let largest = 0;
  for (const track of clip.tracks) {
    const stride = track.getValueSize();
    for (let index = stride; index < track.values.length; index++) largest = Math.max(largest, Math.abs(track.values[index] - track.values[index % stride]));
  }
  return largest;
}

function animate(figure) {
  const clips = (figure.animations || []).map(clip => ({ clip, motion: motionOf(clip) })).sort((first, second) => second.motion - first.motion);
  if (!clips.length || clips[0].motion <= 1e-3) return null;

  const clip = clips[0].clip;
  const mixer = new THREE.AnimationMixer(figure);
  const action = mixer.clipAction(clip);
  if (Math.max(...clip.tracks.map(track => track.times.length)) <= 2) action.setLoop(THREE.LoopPingPong);
  action.play();
  mixer.update(0);
  return mixer;
}
