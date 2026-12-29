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
    const rayDir = useRef(new Vector3());
    const doorCenter = useRef(new Vector3());
    const toDoor = useRef(new Vector3());
    const closest = useRef(new Vector3());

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

    useFrame(({ camera, pointer }, delta) => {
        let hasRay = false;
        if (lighting.current.dark) {
            rayDir.current.set(pointer.x, pointer.y, 0.5).unproject(camera).sub(camera.position).normalize();
            hasRay = true;
        }

        doors.current.forEach(door => {
            if (!lighting.current.dark && door.progress === 0) {
                door.near = false;
                return;
            }
            // Follow the tilting frame. The exit radius is wider to prevent chatter.
            const p = door.object.getWorldPosition(door.position);
            const camDist = Math.hypot(camera.position.x - p.x, camera.position.z - p.z);
            const camNear = camDist <= (door.near ? 6 : 5.25);

            let cursorNear = false;
            if (hasRay) {
                doorCenter.current.set(p.x, p.y - 0.75, p.z);
                toDoor.current.subVectors(doorCenter.current, camera.position);
                const proj = toDoor.current.dot(rayDir.current);
                if (proj > 0 && proj < 25) {
                    closest.current.copy(camera.position).addScaledVector(rayDir.current, proj);
                    const cursorDist = closest.current.distanceTo(doorCenter.current);
                    cursorNear = cursorDist <= (door.near ? 1.85 : 1.55);
                }
            }

            door.near = lighting.current.dark && (camNear || cursorNear);
            door.progress = fade(door.progress, door.near, delta);
            door.uniform.set(p.x, p.y, p.z, MathUtils.smoothstep(door.progress, 0, 1));
        });
    });

    return <group ref={group}>{children}</group>;
}

const entranceEffect = {
    key: '-entrance',
    declarations: `
        uniform float paperAmbient, moonPower, bulbPower;
        uniform vec3 bulbPos, bulbSpillPos;
    `,
    fragment: `
        vec3 illumination = vec3(paperAmbient);
        if (moonPower > 0.0) {
            illumination += moonPower * vec3(0.036, 0.038, 0.042);
        }
        if (bulbPower > 0.0) {
            vec3 d = paperWorldPos - bulbPos;
            float r2 = dot(d, d);
            vec3 dSpill = (paperWorldPos - bulbSpillPos) * vec3(0.46, 0.50, 0.32);
            float s2 = dot(dSpill, dSpill);
            illumination += bulbPower * (
                vec3(0.96, 0.84, 0.65) * 0.72 * exp(-0.19 * s2) +
                vec3(1.00, 0.89, 0.72) * 0.55 * exp(-0.35 * r2) +
                vec3(1.00, 0.95, 0.84) * 0.80 * exp(-4.50 * r2)
            );
        }
        gl_FragColor.rgb *= illumination;
    `,
};

export function LitEntrance({ lighting, doorZ = 22, corridorHeight = 8, corridorWidth = 15, children }) {
    const group = useRef();
    const h = Math.min(corridorHeight * 0.52, corridorWidth * 0.32);
    const bulbState = useRef(null);
    const glowMaterials = useRef([]);
    const rayDir = useRef(new Vector3());
    const pointerWorld = useRef(new Vector3());

    useLayoutEffect(() => {
        bulbState.current ??= {
            bulbPower: { value: 0 },
            bulbPos: { value: new Vector3(0.58 * h, -2 + 0.82 * h, doorZ + 0.03 * h) },
            bulbSpillPos: { value: new Vector3(0.18 * h, -2 + 0.44 * h, doorZ + 0.55) },
            near: false,
            progress: 0,
            bulbObject: null,
        };
        const uniforms = {
            paperAmbient: lighting.current.ambient,
            moonPower: lighting.current.ceiling,
            bulbPower: bulbState.current.bulbPower,
            bulbPos: bulbState.current.bulbPos,
            bulbSpillPos: bulbState.current.bulbSpillPos,
        };
        const materials = new Set();
        const glows = [];
        let foundBulb = null;

        function visit(object) {
            if (object.name === 'entrance-bulb') {
                foundBulb = object;
            }
            if (object.name === 'entrance-bulb-glow') {
                if (object.material) glows.push(object.material);
                return;
            }
            if (object.material) {
                for (const material of [object.material].flat()) {
                    if (material.isMeshBasicMaterial || material.isMeshStandardMaterial) materials.add(material);
                }
            }
            object.children.forEach(visit);
        }
        visit(group.current);
        bulbState.current.bulbObject = foundBulb;
        glowMaterials.current = glows;

        const restore = Array.from(materials, material => illuminate(material, uniforms, entranceEffect));
        return () => restore.forEach(reset => reset());
    }, [children, lighting, doorZ, h]);

    useFrame(({ camera, pointer }, delta) => {
        const state = bulbState.current;
        if (!state) return;

        if (state.bulbObject) {
            state.bulbObject.getWorldPosition(state.bulbPos.value);
        }

        const isDark = lighting.current.dark;
        let active = false;
        if (isDark) {
            // Check camera/character distance to doorway
            const camDist = Math.hypot(camera.position.x, camera.position.z - doorZ);
            const camRadius = state.near ? 7.2 : 6.4;
            const camNear = camDist <= camRadius;

            // Check cursor proximity on the front wall plane (z = doorZ)
            let cursorNear = false;
            rayDir.current.set(pointer.x, pointer.y, 0.5).unproject(camera).sub(camera.position).normalize();
            if (Math.abs(rayDir.current.z) > 1e-4) {
                const t = (doorZ - camera.position.z) / rayDir.current.z;
                if (t > 0) {
                    pointerWorld.current.copy(camera.position).addScaledVector(rayDir.current, t);
                    const wx = pointerWorld.current.x;
                    const wy = pointerWorld.current.y - (-2); // relative to floor=-2
                    const rx = state.near ? 0.76 * h : 0.68 * h;
                    const yMin = state.near ? -0.30 * h : -0.20 * h;
                    const yMax = state.near ? 1.32 * h : 1.20 * h;
                    cursorNear = Math.abs(wx) <= rx && wy >= yMin && wy <= yMax;
                }
            }
            active = camNear || cursorNear;
        }

        state.near = active;
        state.progress = fade(state.progress, active, delta);
        const power = MathUtils.smoothstep(state.progress, 0, 1);
        state.bulbPower.value = power;

        glowMaterials.current.forEach(mat => {
            mat.opacity = power;
        });
    });

    return <group ref={group}>{children}</group>;
}
