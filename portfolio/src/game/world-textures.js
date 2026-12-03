import { CanvasTexture, RepeatWrapping, SRGBColorSpace } from 'three';

// Small deterministic paint textures, shared by all surfaces of each kind.
export function createWorldTexture(kind) {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 256;
  const context = canvas.getContext('2d');
  if (!context) return null;
  let seed = 719;
  const random = () => ((seed = seed * 16807 % 2147483647) - 1) / 2147483646;
  context.fillStyle = kind === 'grass' ? '#c5cbb0' : '#ddd9ca';
  context.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1800; i++) {
    context.fillStyle = random() > .5 ? '#ffffff15' : '#34443b14';
    context.fillRect(random() * 256, random() * 256, 2 + random() * 12, 1 + random() * 4);
  }
  if (kind === 'stone') {
    context.strokeStyle = '#585f5330';
    context.lineWidth = 2;
    for (let y = 0; y < 256; y += 64) {
      context.beginPath(); context.moveTo(0, y); context.lineTo(256, y); context.stroke();
      for (let x = y % 128 ? 32 : 0; x < 256; x += 96) {
        context.beginPath(); context.moveTo(x, y); context.lineTo(x, y + 64); context.stroke();
      }
    }
  }
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.wrapS = texture.wrapT = RepeatWrapping;
  texture.repeat.setScalar(kind === 'grass' ? 12 : 1);
  return texture;
}
