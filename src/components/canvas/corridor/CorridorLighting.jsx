import { illuminate } from './paperLighting';
import { useLayoutEffect, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { MathUtils, Vector3, Vector4 } from 'three';
import { fade } from './useCorridorLighting';

export function DoorBulb({ position }) {
    return (
        <group position={position}>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.08, 0.095, 0.08, 16]} />
                <meshBasicMaterial color="#48443e" />
            </mesh>
            <mesh name="door-bulb" position={[0, 0, 0.105]}>
                <sphereGeometry args={[0.076, 20, 14]} />
                <meshBasicMaterial color="#dad6cb" />
            </mesh>
        </group>
    );
}

const corridorEffect = {
    key: '-corridor',
    declarations: `
        uniform float paperAmbient, ceilingPower;
        uniform float lampZ[5];
        uniform vec4 bulbs[5];
    `,
    fragment: `
        vec3 illumination = vec3(paperAmbient);
        if (ceilingPower > 0.0) {
            float dz = 100.0;
            for (int i = 0; i < 5; i++) {
                dz = min(dz, abs(paperWorldPos.z - lampZ[i]));
            }
            vec3 offset = vec3(abs(paperWorldPos.x), 1.69 - paperWorldPos.y, dz);
            float pool = exp(-0.105 * dot(offset, offset));
            vec3 panel = max(abs(offset) - vec3(0.96, 0.02, 0.21), 0.0);
            float glow = exp(-14.0 * dot(panel, panel));
            illumination += ceilingPower * (vec3(0.86, 0.63, 0.36) * pool
                + vec3(0.85, 0.76, 0.53) * glow);
        }
        for (int i = 0; i < 5; i++) {
            if (bulbs[i].w > 0.0) {
                vec3 d = paperWorldPos - bulbs[i].xyz;
                float r2 = dot(d, d);
                illumination += bulbs[i].w * (vec3(0.92, 0.58, 0.25) * exp(-0.85 * r2)
                    + vec3(1.0, 0.88, 0.68) * exp(-38.0 * r2));
            }
        }
        gl_FragColor.rgb *= illumination;
    `,
};

export function LitSegment({ lighting, children }) {
    const group = useRef();
    const doors = useRef([]);
    // Three retains compiled uniform references when the segment re-renders.
    const fixtures = useRef(null);

    useLayoutEffect(() => {
        // Each 80-unit section has five panels and up to five doorways.
        fixtures.current ??= {
            lampZ: { value: new Float32Array(5) },
            bulbs: { value: Array.from({ length: 5 }, () => new Vector4(0, 0, 0, 0)) },
        };
        fixtures.current.lampZ.value.fill(1e6);
        fixtures.current.bulbs.value.forEach(bulb => { bulb.w = 0; });
        const uniforms = {
            paperAmbient: lighting.current.ambient,
            ceilingPower: lighting.current.ceiling,
            ...fixtures.current,
        };
        const materials = new Set();
        const lamps = [];
        let panel = 0;
        function visit(object) {
            if (object.name === 'room-interior') return;
            if (object.name === 'ceiling-lamp') uniforms.lampZ.value[panel++] = object.position.z;
            if (object.name === 'door-bulb') {
                const previous = doors.current.find(door => door.object === object);
                lamps.push({
                    object, position: new Vector3(), uniform: uniforms.bulbs.value[lamps.length],
                    near: previous?.near ?? false, progress: previous?.progress ?? 0,
                });
            }
            if (object.material) {
                for (const material of [object.material].flat()) {
                    if (material.isMeshBasicMaterial || material.isMeshStandardMaterial) materials.add(material);
                }
            }
            object.children.forEach(visit);
        }
        visit(group.current);
        doors.current = lamps;
        const restore = Array.from(materials, material => illuminate(material, uniforms, corridorEffect));
        return () => restore.forEach(reset => reset());
    }, [children, lighting]);

    useFrame(({ camera }, delta) => {
        doors.current.forEach(door => {
            if (!lighting.current.dark && door.progress === 0) {
                door.near = false;
                return;
            }
            // Follow the tilting frame. The exit radius is wider to prevent chatter.
            const p = door.object.getWorldPosition(door.position);
            const distance = Math.hypot(camera.position.x - p.x, camera.position.z - p.z);
            door.near = lighting.current.dark && distance <= (door.near ? 6 : 5.25);
            door.progress = fade(door.progress, door.near, delta);
            door.uniform.set(p.x, p.y, p.z, MathUtils.smoothstep(door.progress, 0, 1));
        });
    });

    return <group ref={group}>{children}</group>;
}
