import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Text } from '@react-three/drei';
import * as THREE from 'three';

// =========================================
// CONFIG
// =========================================
const PARTICLE_COUNT = 60;
const MIN_RADIUS = 4;
const MAX_RADIUS = 12;
const VERTICAL_SPREAD = 25;
const BASE_OPACITY = 0.18;

// Thresholds for seamless loop
const LOOP_BOTTOM = -15;
const LOOP_TOP = 15;
const LOOP_HEIGHT = LOOP_TOP - LOOP_BOTTOM;

// Symbol definitions with their visual weight
const SYMBOLS = [
    // Code brackets - larger
    { text: '{/}', size: 0.8, weight: 2 },
    { text: '</>', size: 0.8, weight: 2 },
    { text: '{ }', size: 0.7, weight: 1 },
    { text: '{ • }', size: 0.7, weight: 1 },

    // Operators & punctuation - medium
    { text: ';', size: 0.5, weight: 3 },
    { text: '::', size: 0.4, weight: 2 },
    { text: '=>', size: 0.5, weight: 2 },
    { text: '//', size: 0.5, weight: 2 },
    { text: '&&', size: 0.4, weight: 1 },

    // Binary - small scattered
    { text: '0', size: 0.3, weight: 4 },
    { text: '1', size: 0.3, weight: 4 },
    { text: '01', size: 0.35, weight: 3 },
    { text: '0101', size: 0.4, weight: 2 },
    { text: '00', size: 0.35, weight: 2 },

    // Arrows & misc
    { text: '↑', size: 0.4, weight: 2 },
    { text: '→', size: 0.4, weight: 1 },
    { text: '←', size: 0.4, weight: 1 },
    { text: '×', size: 0.3, weight: 2 },
    { text: '•', size: 0.25, weight: 3 },
    { text: '○', size: 0.3, weight: 2 },

    // Pixel-like patterns
    { text: '▪▪\n▪', size: 0.25, weight: 2 },
    { text: '▪ ▪\n ▪', size: 0.25, weight: 1 },
    { text: '▪▪▪', size: 0.2, weight: 2 },
];
const weighted = SYMBOLS.flatMap(symbol => Array(symbol.weight).fill(symbol));
const particles = Array.from({ length: PARTICLE_COUNT }, (_, i) => {
    const angle = i * 2.39996;
    const radius = THREE.MathUtils.lerp(MIN_RADIUS, MAX_RADIUS, (i * 0.618) % 1);
    return {
        ...weighted[(i * 17) % weighted.length],
        x: Math.sin(angle) * radius,
        z: Math.cos(angle) * radius,
        y: ((i * 0.37) % 1 - 0.5) * VERTICAL_SPREAD,
    };
});

export default function FloatingCodeParticles({ towerRotationRef, fallOffsetRef }) {
    const group = useRef(null);
    const offset = useRef(0);
    const eye = useMemo(() => new THREE.Vector3(), []);
    const localEye = useMemo(() => new THREE.Vector3(), []);
    useFrame(({ camera }, delta) => {
        offset.current -= fallOffsetRef.current * delta;
        const field = group.current;
        // The studio's local z=0 is the far end of the doorway passage.
        // Measure against the stationary room, not the rotating particle field.
        camera.getWorldPosition(eye);
        field.parent.worldToLocal(localEye.copy(eye));
        const reveal = THREE.MathUtils.smoothstep(-localEye.z, 0, 0.8);
        field.visible = reveal > 0;
        if (!field.visible) return;

        field.rotation.y = towerRotationRef.current;
        const sin = Math.sin(field.rotation.y), cos = Math.cos(field.rotation.y);
        field.children.forEach((mesh, i) => {
            // Keep even the widest camera-facing glyph clear of the passage.
            const depth = mesh.position.x * sin - mesh.position.z * cos;
            mesh.visible = depth > 1;
            if (!mesh.visible) return;
            mesh.fillOpacity = BASE_OPACITY * reveal * THREE.MathUtils.smoothstep(depth, 1, 2);
            const y = particles[i].y + offset.current;
            mesh.position.y = LOOP_BOTTOM + THREE.MathUtils.euclideanModulo(y - LOOP_BOTTOM, LOOP_HEIGHT);
            mesh.lookAt(eye);
        });
    });

    return (
        <group ref={group} visible={false}>
            {particles.map(({ x, y, z, size, text }, i) => (
                <Text key={i} position={[x, y, z]} fontSize={size} color="#333"
                    fillOpacity={BASE_OPACITY} material-depthWrite={false}>
                    {text}
                </Text>
            ))}
        </group>
    );
}
