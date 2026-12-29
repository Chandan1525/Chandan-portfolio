import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Color, MathUtils } from 'three';
import { useScene } from '../../../context/SceneContext';
import { NIGHT_LIGHT_THRESHOLD } from './paperLighting';

export function fade(progress, enabled, delta) {
    return MathUtils.clamp(progress + (enabled ? delta : -delta) / 0.5, 0, 1);
}

export function useCorridorLighting() {
    const { lightIntensity } = useScene();
    const lightingRef = useRef({
        ambient: { value: 1 },
        ceiling: { value: 0 },
        progress: 0,
        dark: false,
        sky: new Color(),
    });

    useFrame(({ scene }, delta) => {
        const lighting = lightingRef.current;
        const level = lightIntensity.current;
        lighting.dark = level <= NIGHT_LIGHT_THRESHOLD;
        lighting.progress = fade(lighting.progress, lighting.dark, delta);
        lighting.ceiling.value = MathUtils.smoothstep(lighting.progress, 0, 1);
        // Keep a little paper detail even between pools of light at zero.
        lighting.ambient.value = MathUtils.damp(lighting.ambient.value, 0.055 + 0.945 * level, 24, delta);
        const sky = lighting.ambient.value * 250 / 255;
        lighting.sky.setRGB(sky, sky, sky, 'srgb');
        scene.background.copy(lighting.sky);
        scene.fog.color.copy(lighting.sky);
    }, -1);

    return lightingRef;
}
