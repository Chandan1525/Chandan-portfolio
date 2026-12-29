import { useLayoutEffect, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { AdditiveBlending, Color, MathUtils, Matrix4, Vector3 } from 'three';
import { illuminate } from './paperLighting';

// Coordinates are relative to the end of each doorway's short passage.
const fixtures = {
    gallery: [2.15, 3.05, -6.6],
    studio: [2.75, 3.65, -8],
    about: [0, 6, -33],
    contact: [0, 0, 0], // Updated from the lamp on the lighthouse artwork.
};

const roomEffect = {
    key: '-paper-room',
    declarations: `
        uniform float paperAmbient, ceilingPower;
        uniform mat4 worldToRoom;
        uniform vec3 lampPosition;
        uniform bool lighthouse;
    `,
    fragment: `
        vec3 light = vec3(paperAmbient);
        if (ceilingPower > 0.0) {
            vec3 p = (worldToRoom * vec4(paperWorldPos, 1.0)).xyz;
            // The two pendants are symmetric. About has one broad sky light.
            if (!lighthouse) p.x = abs(p.x);
            vec3 offset = p - lampPosition;
            float r2 = dot(offset, offset);
            bool skyLight = lampPosition.x == 0.0;
            float pool = exp(-r2 * (lighthouse ? 0.003 : skyLight ? 0.004 : 0.065));
            float glow = exp(-r2 * (lighthouse ? 0.34 : skyLight ? 0.22 : 12.0));
            light += ceilingPower * (vec3(0.12, 0.105, 0.085)
                + vec3(0.96, 0.73, 0.47) * pool
                + vec3(0.85, 0.76, 0.53) * glow);
        }
        gl_FragColor.rgb *= light;
    `,
};

function Glow({ lighting, sky = false, diameter = sky ? 24 : 1.7 }) {
    const material = useRef();
    useFrame(() => {
        material.current.uniforms.power.value = lighting.current.ceiling.value;
    });
    return (
        <mesh position={sky ? [10, 11, -47] : [0, 0, 0]} renderOrder={sky ? -1 : 1}>
            <planeGeometry args={[diameter, diameter]} />
            <shaderMaterial ref={material} transparent depthWrite={false} blending={AdditiveBlending}
                uniforms={{ power: { value: 0 }, sky: { value: sky } }}
                vertexShader={`
                    varying vec2 offset;
                    void main() {
                        offset = uv * 2.0 - 1.0;
                        vec4 center = modelViewMatrix * vec4(0., 0., 0., 1.);
                        gl_Position = projectionMatrix * (center + vec4(position.xy, 0., 0.));
                    }
                `}
                fragmentShader={`
                    varying vec2 offset;
                    uniform float power;
                    uniform bool sky;
                    void main() {
                        float r2 = dot(offset, offset);
                        float halo = 0.27 * exp(-5.0 * r2) + 0.35 * exp(-28.0 * r2);
                        float disc = sky ? 1.0 - smoothstep(0.024, 0.026, r2) : 0.0;
                        gl_FragColor = vec4(vec3(1.0, 0.68, 0.31) * halo +
                            vec3(0.82, 0.76, 0.58) * disc, power);
                    }
                `}
            />
        </mesh>
    );
}

function Pendant({ position, lighting }) {
    return (
        <group position={position}>
            <mesh position={[0, 2.2, 0]}>
                <cylinderGeometry args={[0.009, 0.009, 4, 6]} />
                <meshBasicMaterial color="#34312d" />
            </mesh>
            <mesh position={[0, 0.145, 0]}>
                <cylinderGeometry args={[0.065, 0.24, 0.2, 24]} />
                <meshBasicMaterial color="#47433d" />
            </mesh>
            <mesh>
                <sphereGeometry args={[0.115, 20, 14]} />
                <meshBasicMaterial color="#ece8de" />
            </mesh>
            <Glow lighting={lighting} />
        </group>
    );
}

export default function RoomLighting({ lighting, room, children }) {
    const group = useRef();
    const halo = useRef();
    const [x, y, z] = fixtures[room];
    const update = useRef(null);

    useLayoutEffect(() => {
        const root = group.current;
        const lamp = room === 'contact' ? root.getObjectByName('lighthouse-lamp') : null;
        const uniforms = {
            paperAmbient: lighting.current.ambient,
            ceilingPower: lighting.current.ceiling,
            worldToRoom: { value: new Matrix4() },
            lampPosition: { value: new Vector3(x, y, z) },
            lighthouse: { value: room === 'contact' },
        };
        const skyText = new Map();
        const nightInk = new Color('#ffe0b0');
        const patched = new Map();
        function patch(material) {
            if (patched.has(material) || material.isShaderMaterial) return;
            const restore = illuminate(material, uniforms, roomEffect);
            function release() {
                restore();
                patched.delete(material);
                material.removeEventListener('dispose', release);
            }
            patched.set(material, release);
            material.addEventListener('dispose', release);
        }

        // The sky streams new chunks and the other rooms load artwork on demand.
        function watch(object) {
            if (object.material?.isTroikaTextMaterial) {
                if (room === 'about') {
                    skyText.set(object, { original: object.color, day: new Color(object.color), ink: new Color() });
                }
                return;
            }
            if (Array.isArray(object.material)) object.material.forEach(patch);
            else if (object.material) patch(object.material);
            object.addEventListener('childadded', added);
            object.addEventListener('childremoved', removed);
        }
        function unwatch(object) {
            if (skyText.has(object)) {
                object.color = skyText.get(object).original;
                skyText.delete(object);
            }
            object.removeEventListener('childadded', added);
            object.removeEventListener('childremoved', removed);
        }
        function added({ child }) { child.traverse(watch); }
        function removed({ child }) { child.traverse(unwatch); }
        root.traverse(watch);
        update.current = () => {
            // Dark ink disappears against the night sky. Keep story captions legible.
            const night = 1 - MathUtils.smoothstep(uniforms.paperAmbient.value, 0.32, 0.66);
            skyText.forEach(({ original, day, ink }, text) => {
                text.color = night ? ink.lerpColors(day, nightInk, night) : original;
            });
            root.updateWorldMatrix(true, false);
            uniforms.worldToRoom.value.copy(root.matrixWorld).invert();
            if (lamp) {
                const position = lamp.getWorldPosition(uniforms.lampPosition.value);
                position.applyMatrix4(uniforms.worldToRoom.value);
                halo.current.position.copy(position);
            }
        };
        return () => {
            root.traverse(unwatch);
            patched.forEach(release => release());
            update.current = null;
        };
    }, [lighting, room, x, y, z]);

    useFrame(() => update.current?.());

    return (
        <group ref={group}>
            {children}
            {room === 'contact' ? (
                <group ref={halo}>
                    <Glow lighting={lighting} diameter={6} />
                </group>
            ) : room === 'about' ? (
                <Glow lighting={lighting} sky />
            ) : (
                <>
                    <Pendant position={[-x, y, z]} lighting={lighting} />
                    <Pendant position={[x, y, z]} lighting={lighting} />
                </>
            )}
        </group>
    );
}
