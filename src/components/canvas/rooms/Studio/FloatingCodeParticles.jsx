import { useRef } from 'react';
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
    useFrame(({ camera }, delta) => {
        offset.current -= fallOffsetRef.current * delta;
        group.current.rotation.y = towerRotationRef.current;
        group.current.children.forEach((mesh, i) => {
            const y = particles[i].y + offset.current;
            mesh.position.y = LOOP_BOTTOM + THREE.MathUtils.euclideanModulo(y - LOOP_BOTTOM, LOOP_HEIGHT);
            mesh.lookAt(camera.position);
        });
    });

    return (
        <group ref={group}>
            {particles.map(({ x, y, z, size, text }, i) => (
                <Text key={i} position={[x, y, z]} fontSize={size} color="#333"
                    fillOpacity={BASE_OPACITY} material-depthWrite={false}>
                    {text}
                </Text>
            ))}
        </group>
    );
}
