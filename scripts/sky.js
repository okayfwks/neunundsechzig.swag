const skyVertexShader = `
varying vec3 direction;

void main() {
  direction = position;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

const skyFragmentShader = `
precision mediump float;

varying vec3 direction;
uniform float time;
uniform vec3 topColor;
uniform vec3 horizonColor;
uniform vec3 cloudColor;

float hash(vec2 point) {
  return fract(sin(dot(point, vec2(127.1, 311.7))) * 43758.5453);
}

float noise(vec2 point) {
  vec2 cell = floor(point);
  vec2 local = fract(point);
  vec2 blend = local * local * (3.0 - 2.0 * local);
  float bottom = mix(hash(cell), hash(cell + vec2(1.0, 0.0)), blend.x);
  float top = mix(hash(cell + vec2(0.0, 1.0)), hash(cell + vec2(1.0, 1.0)), blend.x);
  return mix(bottom, top, blend.y);
}

float clouds(vec2 point) {
  float sum = 0.0;
  float weight = 0.55;
  for (int octave = 0; octave < 5; octave++) {
    sum += weight * noise(point);
    point = point * 2.03 + 17.3;
    weight *= 0.5;
  }
  return sum;
}

void main() {
  vec3 look = normalize(direction);
  vec3 color = mix(horizonColor, topColor, pow(clamp(look.y, 0.0, 1.0), 0.55));
  vec2 drift = look.xz / max(look.y, 0.04) * 0.55 + vec2(time * 0.004, time * 0.0015);
  float cover = smoothstep(0.46, 0.8, clouds(drift * 1.6));
  color = mix(color, cloudColor, cover * smoothstep(0.0, 0.09, look.y) * 0.95);
  gl_FragColor = vec4(color, 1.0);
}
`;

function createSky(topColor, horizonColor) {
  const material = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    uniforms: {
      time: { value: 0 },
      topColor: { value: new THREE.Color(topColor) },
      horizonColor: { value: new THREE.Color(horizonColor) },
      cloudColor: { value: new THREE.Color(0xf4f9ff) },
    },
    vertexShader: skyVertexShader,
    fragmentShader: skyFragmentShader,
  });
  const sky = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), material);
  sky.frustumCulled = false;
  sky.renderOrder = -1;
  sky.scale.setScalar(18000);
  return sky;
}
