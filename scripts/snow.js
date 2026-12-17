const snowflakeCount = 5000;

function createSnow() {
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(snowflakeCount * 3), 3));
  const snow = new THREE.Points(geometry, new THREE.PointsMaterial({ color: 0xffffff, transparent: true, opacity: .9 }));
  snow.visible = false;
  return snow;
}

function spreadSnow(snow, center, height, groundY) {
  const floor = groundY - center.y;
  const ceiling = floor + height * 4;
  const positions = snow.geometry.attributes.position.array;
  for (let index = 0; index < positions.length; index += 3) {
    positions[index] = (Math.random() - .5) * height * 14;
    positions[index + 1] = floor + Math.random() * (ceiling - floor);
    positions[index + 2] = (Math.random() - .5) * height * 14;
  }
  snow.geometry.attributes.position.needsUpdate = true;
  snow.position.copy(center);
  snow.material.size = height * .06;
  snow.userData = { floor, ceiling, speed: height * .003 };
  snow.visible = true;
}

function fallSnow(snow, time, frames) {
  if (!snow.visible) return;

  const { floor, ceiling } = snow.userData;
  const speed = snow.userData.speed * frames;
  const positions = snow.geometry.attributes.position.array;
  for (let index = 0; index < positions.length; index += 3) {
    positions[index] += Math.sin(time * .8 + index) * speed * .4;
    positions[index + 1] -= speed;
    if (positions[index + 1] < floor) positions[index + 1] = ceiling;
  }
  snow.geometry.attributes.position.needsUpdate = true;
  snow.rotation.y = time * .01;
}
