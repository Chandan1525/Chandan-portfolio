// Independent replacement for the Gallery and Studio room imports.
// Requires React, Three.js (WebGLRenderer), and GSAP.
import { useEffect, useMemo, useRef } from 'react';
import { Vector3, Vector2 } from 'three';
import { gsap } from 'gsap';

const paintGLSL = /* glsl */ `
varying vec3 vRoomPaintWorld;
uniform vec3 uRoomOrigin;
uniform float uPaintProgress;
uniform vec3 uRoomPaintDir;
uniform vec2 uRoomPaintRange;
uniform vec3 uPaintAxisA;
uniform vec3 uPaintAxisB;

float roomPaintHash(vec2 cell) {
    return fract(43758.5453 * sin(dot(cell, vec2(12.9898, 4.1414))));
}
float roomPaintNoise(vec2 uv) {
    vec2 cell = floor(uv);
    vec2 w = smoothstep(vec2(0.0), vec2(1.0), fract(uv));
    float lower = mix(roomPaintHash(cell), roomPaintHash(cell + vec2(1.,0.)), w.x);
    float upper = mix(roomPaintHash(cell + vec2(0.,1.)), roomPaintHash(cell + vec2(1.)), w.x);
    return mix(lower, upper, w.y);
}
`;

const paintFragment = /* glsl */ `
if (uPaintProgress <= 0.0) discard;
if (uPaintProgress < 0.999) {
    vec3 offsetPaint = vRoomPaintWorld - uRoomOrigin;
    vec2 planeUV = vec2(dot(offsetPaint, uPaintAxisA), dot(offsetPaint, uPaintAxisB));
    float edgePaint = mix(uRoomPaintRange.x, uRoomPaintRange.y, uPaintProgress)
                    - dot(offsetPaint, uRoomPaintDir)
                    + 2.0 * roomPaintNoise(2.0 * planeUV)
                    + 0.5 * roomPaintNoise(8.0 * planeUV);
    if (edgePaint < 0.0) discard;
    gl_FragColor.rgb += vec3(0.4, 0.5, 0.7) * (1.0 - smoothstep(0.0, 2.0, edgePaint));
}
`;

function axis(name) {
    const vector = new Vector3();
    vector[name] = 1;
    return vector;
}

export function createPaintShader(uniformsData, {
    dirX, dirY, dirZ, startDist, endDist, noiseAxes,
}) {
    const direction = new Vector3(dirX, dirY, dirZ);
    if (!direction.lengthSq()) direction.set(-1, 0, 0);
    const axes = ['xy', 'xz', 'yz'].includes(noiseAxes) ? noiseAxes : 'yz';
    // Uniforms keep differently oriented rooms compatible with Three's shader cache.
    const uniforms = {
        ...uniformsData,
        uRoomPaintDir: { value: direction.normalize() },
        uRoomPaintRange: { value: new Vector2(startDist, endDist) },
        uPaintAxisA: { value: axis(axes[0]) },
        uPaintAxisB: { value: axis(axes[1]) },
    };
    function onBeforeCompile(shader) {
        const projection = '#include <project_vertex>';
        const output = ['#include <opaque_fragment>', '#include <output_fragment>']
            .find(chunk => shader.fragmentShader.includes(chunk));
        if (!output || !shader.vertexShader.includes(projection)) {
            throw new Error('usePaintMaterial requires a Three.js built-in WebGL material.');
        }
        Object.assign(shader.uniforms, uniforms);
        shader.vertexShader = 'varying vec3 vRoomPaintWorld;\n' +
            shader.vertexShader.replace(projection, `
                ${projection}
                vec4 roomPaintPos = vec4(transformed, 1.0);
                #ifdef USE_BATCHING
                    roomPaintPos = batchingMatrix * roomPaintPos;
                #endif
                #ifdef USE_INSTANCING
                    roomPaintPos = instanceMatrix * roomPaintPos;
                #endif
                vRoomPaintWorld = (modelMatrix * roomPaintPos).xyz;
            `);
        shader.fragmentShader = paintGLSL +
            shader.fragmentShader.replace(output, output + '\n' + paintFragment);
    }
    return onBeforeCompile;
}

export function usePaintMaterial({
    dirX = -1, dirY = 0, dirZ = 0.1,
    startDist = -5, endDist = 55, noiseAxes = 'yz',
} = {}) {
    const tween = useRef(null);
    const state = useMemo(() => {
        const progress = { value: 0 };
        const origin = { value: new Vector3() };
        const uniformsData = { uPaintProgress: progress, uRoomOrigin: origin };
        function stop() {
            tween.current?.kill();
            tween.current = null;
        }
        function resetPaint() {
            stop();
            progress.value = 0;
        }
        function animatePaint(delay = 0.2, duration = 2.5) {
            stop();
            tween.current = gsap.to(progress, {
                value: 1, delay, duration, ease: 'power1.inOut',
            });
            return tween.current;
        }
        function updateRoomOrigin(groupRef) {
            const group = groupRef?.current ?? groupRef;
            group?.getWorldPosition?.(origin.value);
        }
        return { uniformsData, animatePaint, resetPaint, updateRoomOrigin, stop };
    }, []);

    useEffect(() => state.stop, [state]);

    return useMemo(() => {
        const onBeforeCompile = shader => createPaintShader(state.uniformsData, {
            dirX, dirY, dirZ, startDist, endDist, noiseAxes,
        })(shader);
        const { uniformsData, animatePaint, resetPaint, updateRoomOrigin } = state;
        return { onBeforeCompile, uniformsData, animatePaint, resetPaint, updateRoomOrigin };
    }, [state, dirX, dirY, dirZ, startDist, endDist, noiseAxes]);
}

export default usePaintMaterial;
