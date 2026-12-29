import { useRef, useMemo } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { useArtTexture } from '../useArtTexture';
import * as THREE from 'three';

const AVATAR_TEXTURE_PATHS = [
    '/textures/corridor/avatar_chandan_corridor_body.svg',
    '/textures/corridor/avatar_chandan_corridor_hand.svg',
];

const setTexturesSRGB = (textures) => {
    textures.forEach((tex) => {
        tex.colorSpace = THREE.SRGBColorSpace;
    });
};

/**
 * Avatar Component - Hand-drawn sketch style character
 * 
 * New sketchy avatar with WOW effects:
 * - Parallax depth effect on scroll
 * - Hand-drawn line style matching entrance
 * - Dodges when camera approaches (frame-rate independent damping)
 * - Smooth 60fps hand-waving animation pivoted at the wrist
 */
const Avatar = ({ position = [10, -20, 30] }) => {
    const meshRef = useRef();
    const handRef = useRef();
    const groupRef = useRef();
    const { camera } = useThree();

    // Dodge state
    const dodgeX = useRef(0);
    const targetDodgeX = useRef(0);
    const worldPosVec = useRef(new THREE.Vector3());

    // Load body and hand textures
    const [bodyTexture, handTexture] = useArtTexture(AVATAR_TEXTURE_PATHS, setTexturesSRGB);

    const layout = useMemo(() => {
        const baseHeight = 2.3;
        const img = bodyTexture?.image;
        const imgW = img?.width || 374;
        const imgH = img?.height || 1024;
        const width = baseHeight * (imgW / imgH);

        const handImg = handTexture?.image;
        const handPx = handImg?.width || 262;
        const handSize = baseHeight * (handPx / imgH);

        // Wrist pivot coordinates inside the 374x1024 body image: (337, 249)
        const pivotX = (337 / 374 - 0.5) * width;
        const pivotY = (0.5 - 249 / 1024) * baseHeight;

        return { width, height: baseHeight, handSize, pivotX, pivotY };
    }, [bodyTexture, handTexture]);

    // Main animation loop
    useFrame((state, delta) => {
        if (!groupRef.current || !meshRef.current) return;

        // === DODGE LOGIC ===
        groupRef.current.getWorldPosition(worldPosVec.current);
        const distance = camera.position.z - worldPosVec.current.z;

        // Skip animation updates for distant/offscreen corridor segments
        if (Math.abs(distance) > 35) return;

        const dt = Math.min(delta, 0.05);
        const DODGE_START = 3;
        const DODGE_PEAK = 0;
        const DODGE_END = -2;
        const DODGE_AMOUNT = -1.5;

        if (distance > DODGE_PEAK && distance < DODGE_START) {
            const t = (DODGE_START - distance) / (DODGE_START - DODGE_PEAK);
            targetDodgeX.current = DODGE_AMOUNT * easeOutQuad(t);
        } else if (distance <= DODGE_PEAK && distance > DODGE_END) {
            const t = (distance - DODGE_END) / (DODGE_PEAK - DODGE_END);
            targetDodgeX.current = DODGE_AMOUNT * easeOutQuad(t);
        } else {
            targetDodgeX.current = 0;
        }

        dodgeX.current = THREE.MathUtils.damp(dodgeX.current, targetDodgeX.current, 6, dt);

        groupRef.current.position.x = position[0] + dodgeX.current;
        groupRef.current.position.y = position[1];

        // === HAND WAVE ANIMATION ===
        if (handRef.current) {
            handRef.current.rotation.z = Math.sin(state.clock.elapsedTime * 4.5) * 0.21;
        }
    });

    return (
        <group ref={groupRef} position={position}>
            <mesh
                ref={handRef}
                position={[layout.pivotX, layout.pivotY, -0.002]}
                renderOrder={0}
            >
                <planeGeometry args={[layout.handSize, layout.handSize]} />
                <meshBasicMaterial
                    map={handTexture}
                    color="#ffffff"
                    transparent={true}
                    side={THREE.DoubleSide}
                    depthWrite={false}
                />
            </mesh>
            <mesh ref={meshRef} renderOrder={1}>
                <planeGeometry args={[layout.width, layout.height]} />
                <meshBasicMaterial
                    map={bodyTexture}
                    color="#ffffff"
                    transparent={true}
                    side={THREE.DoubleSide}
                    depthWrite={false}
                />
            </mesh>
        </group>
    );
};

// Easing function
const easeOutQuad = (t) => t * (2 - t);

export default Avatar;