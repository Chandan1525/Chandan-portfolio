import { useTexture } from '@react-three/drei';
import { useThree, useLoader } from '@react-three/fiber';
import { TextureLoader, LinearFilter, LinearMipmapLinearFilter } from 'three';

// Rasterize large vectors once at a smaller size on memory-constrained
// devices. Draw from the SVG itself so the browser samples its paths directly.
function fitToDevice(map, maxSize) {
  const image = map.image;
  if (!image?.src?.endsWith('.svg') || image.src.includes('/avatar_')) return;
  const scale = maxSize / Math.max(image.width, image.height);
  if (scale >= 1) return;
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(image.width * scale);
  canvas.height = Math.round(image.height * scale);
  const context = canvas.getContext('2d');
  if (!context) return;
  context.drawImage(image, 0, 0, canvas.width, canvas.height);
  map.image = canvas;
  map.needsUpdate = true;
}

// Configure the source before the floor, wall and panorama components clone it.
// The texture cache is shared between the warmup and all corridor segments.
export function useArtTexture(paths, onLoad) {
  return useFilteredMaps(useTexture(paths, onLoad));
}

// Keep the same Three loader cache used during room warmup.
export function useRoomTexture(paths) {
  return useFilteredMaps(useLoader(TextureLoader, paths));
}

function useFilteredMaps(textures) {
  const anisotropy = useThree(state => Math.min(8, state.gl.capabilities.getMaxAnisotropy()));
  const compact = navigator.deviceMemory <= 4 || window.matchMedia('(pointer: coarse)').matches;
  const maps = textures.isTexture ? [textures] : Object.values(textures);
  for (const map of maps) {
    if (compact) fitToDevice(map, 1536);
    if (map.anisotropy === anisotropy && map.magFilter === LinearFilter &&
        map.minFilter === LinearMipmapLinearFilter && map.generateMipmaps) continue;
    map.anisotropy = anisotropy;
    map.magFilter = LinearFilter;
    map.minFilter = LinearMipmapLinearFilter;
    map.generateMipmaps = true;
    map.needsUpdate = true;
  }
  return textures;
}
