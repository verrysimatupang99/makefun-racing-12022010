import * as THREE from 'three';

export function createSkyDome(topColor, horizonColor) {
  const geometry = new THREE.SphereGeometry(980, 32, 16);
  const material = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      topColor: { value: new THREE.Color(topColor) },
      horizonColor: { value: new THREE.Color(horizonColor) }
    },
    vertexShader: `
      varying vec3 vWorld;
      void main() {
        vec4 world = modelMatrix * vec4(position, 1.0);
        vWorld = normalize(world.xyz);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform vec3 topColor;
      uniform vec3 horizonColor;
      varying vec3 vWorld;
      void main() {
        float h = clamp(vWorld.y * 1.7 + 0.22, 0.0, 1.0);
        vec3 color = mix(horizonColor, topColor, smoothstep(0.0, 1.0, h));
        float sunWarmth = pow(max(0.0, 1.0 - abs(vWorld.y - 0.08) * 5.0), 2.0) * 0.08;
        gl_FragColor = vec4(color + vec3(sunWarmth, sunWarmth * 0.55, 0.0), 1.0);
      }
    `
  });
  const mesh = new THREE.Mesh(geometry, material);
  mesh.name = 'gradient-sky-dome';
  mesh.renderOrder = -10;
  return mesh;
}
