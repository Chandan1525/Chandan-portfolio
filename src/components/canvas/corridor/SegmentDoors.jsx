import { DoorBulb } from './CorridorLighting';
import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { useTexture } from '@react-three/drei';
import { DoubleSide, MathUtils } from 'three';

const textures = {
    wall: '/textures/corridor/wall_texture.webp',
    left: '/textures/corridor/doors/doorrleft.webp',
    right: '/textures/corridor/doors/dorright.webp',
    leftHandle: '/textures/corridor/doors/handle_left_sketch.webp',
    rightHandle: '/textures/corridor/doors/handle_right_sketch.webp',
    frame: '/textures/corridor/doors/frame_sketch.webp',
    loop: '/textures/corridor/decorations/while_true_loop.webp',
    idea: '/textures/corridor/decorations/idea_process.webp',
    coffee: '/textures/corridor/decorations/coffee_debug.webp',
};

const leafWidth = 0.96;
const height = 2.5;

function Panel({ map, size, position }) {
    return (
        <mesh position={position}>
            <planeGeometry args={size} />
            <meshBasicMaterial color="#e0e0e0" map={map} alphaTest={0.35} side={DoubleSide} />
        </mesh>
    );
}

export default function SegmentDoors({ position, corridorHeight, corridorWidth }) {
    const art = useTexture(textures);
    const left = useRef();
    const right = useRef();
    const sideWidth = corridorWidth / 2 - leafWidth;
    const above = corridorHeight - height;

    useFrame(({ camera }) => {
        // Follow scroll in both directions, including fast jumps between segments.
        const distance = camera.position.z - position[2];
        const angle = (1 - MathUtils.smoothstep(distance, 0.9, 3.8)) * Math.PI / 2;
        left.current.rotation.y = angle;
        right.current.rotation.y = -angle;
    });

    return (
        <group position={position}>
            <group position={[0, -corridorHeight / 2, 0]}>
                {[-1, 1].map(side => (
                    <group key={side}>
                        <Panel map={art.wall} size={[sideWidth, corridorHeight]}
                            position={[side * (leafWidth + sideWidth / 2), corridorHeight / 2, 0]} />
                        <group ref={side < 0 ? left : right} position={[side * leafWidth, height / 2, 0]}>
                            <Panel map={side < 0 ? art.left : art.right}
                                size={[leafWidth, height]} position={[-side * leafWidth / 2, 0, 0]} />
                            <Panel map={side < 0 ? art.leftHandle : art.rightHandle}
                                size={[leafWidth, height]} position={[-side * leafWidth / 2, 0, 0.01]} />
                        </group>
                    </group>
                ))}
                <Panel map={art.wall} size={[2 * leafWidth, above]} position={[0, height + above / 2, 0]} />
                <Panel map={art.frame} size={[2.1, 2.58]} position={[0, 1.29, 0.02]} />
                <DoorBulb position={[0, 2.65, 0.04]} />
                <Panel map={art.loop} size={[1.42, 0.71]} position={[0, 3.02, 0.01]} />
                <Panel map={art.idea} size={[1.35, 2.7]} position={[-2.32, 1.83, 0.01]} />
                <Panel map={art.coffee} size={[2.12, 1.06]} position={[2.25, 1.78, 0.01]} />
            </group>
        </group>
    );
}
