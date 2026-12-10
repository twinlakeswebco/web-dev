import { CompressedCubeTexture, RGBAFormat, HalfFloatType, LinearSRGBColorSpace, LinearMipmapLinearFilter, LinearFilter, Texture } from 'three';

/** Lossless, offline PMREM of the original RoomEnvironment. No lighting is approximated.
 * Half-float grayscale samples are delta-coded in two byte planes; alpha is exactly one.
 * Three r187 accepts uncompressed RGBA mip data in CompressedCubeTexture.
 */
export async function loadStudioEnvironment() {
  const response = await fetch('/assets/scene/studio-environment.bin');
  if (!response.ok || !response.body) throw new Error(`Studio environment ${response.status}`);
  const bytes = new Uint8Array(await new Response(response.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
  const levels = [256, 128, 64, 32, 16, 8];
  const samples = levels.reduce((sum, size) => sum + size * size * 6, 0);
  if (bytes.length !== samples * 2) throw new Error('Invalid studio environment');
  const faces = Array.from({ length: 6 }, () => ({ width: 256, height: 256, mipmaps: [] as { width: number; height: number; data: Uint16Array }[] }));
  let offset = 0, previous = 0;
  for (const size of levels) for (const face of faces) {
    const data = new Uint16Array(size * size * 4);
    for (let i = 0; i < size * size; i++, offset++) {
      previous = (previous + bytes[offset] + (bytes[offset + samples] << 8)) & 65535;
      const pixel = i * 4;
      data[pixel] = data[pixel + 1] = data[pixel + 2] = previous;
      data[pixel + 3] = 15360;
    }
    face.mipmaps.push({ width: size, height: size, data });
  }
  // The upstream type restricts the constructor to compressed formats, but the renderer
  // explicitly supports RGBAFormat here. Set the supported raw format after construction.
  const texture = new CompressedCubeTexture(faces, undefined, HalfFloatType);
  (texture as Texture).format = RGBAFormat;
  Object.assign(texture, { isPMREMTexture: true });
  texture.colorSpace = LinearSRGBColorSpace;
  texture.minFilter = LinearMipmapLinearFilter;
  texture.magFilter = LinearFilter;
  texture.generateMipmaps = false;
  texture.needsUpdate = true;
  return texture;
}
