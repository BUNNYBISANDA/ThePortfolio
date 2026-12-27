import type { PerspectiveCamera } from 'three';

/** One world unit is one CSS pixel on the z = 0 plane, so WebGL and DOM share coordinates. */
export function fitPixels(camera: PerspectiveCamera, width: number, height: number) {
  const fov = 22, dist = height / 2 / Math.tan((fov * Math.PI) / 360);
  camera.fov = fov;
  camera.aspect = width / height;
  camera.near = dist / 4;
  camera.far = dist * 3;
  camera.position.set(0, 0, dist);
  camera.updateProjectionMatrix();
}
