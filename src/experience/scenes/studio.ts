import { CanvasTexture, PMREMGenerator, RepeatWrapping, type Scene, type WebGLRenderer } from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

/** Soft studio reflections generated on the GPU — no HDR file to download. */
export function applyStudio(gl: WebGLRenderer, scene: Scene) {
  const pmrem = new PMREMGenerator(gl);
  const room = new RoomEnvironment();
  const rt = pmrem.fromScene(room, .04);
  scene.environment = rt.texture;
  room.dispose();
  pmrem.dispose();
  return () => { scene.environment = null; rt.dispose(); };
}

/** Procedural brushed-metal roughness. */
export function brushed() {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const g = c.getContext('2d')!;
  g.fillStyle = '#8a8a8a';
  g.fillRect(0, 0, 256, 256);
  let seed = 7;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 1400; i++) {
    const v = 90 + rand() * 120;
    g.fillStyle = `rgba(${v},${v},${v},.45)`;
    g.fillRect(rand() * 256 - 40, rand() * 256, 40 + rand() * 120, 1);
  }
  const t = new CanvasTexture(c);
  t.wrapS = t.wrapT = RepeatWrapping;
  t.repeat.set(.22, .22);
  return t;
}
