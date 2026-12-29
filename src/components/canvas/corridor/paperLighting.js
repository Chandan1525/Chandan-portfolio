// Shared night activation threshold across entrance, corridor, rooms, and UI (40%).
export const NIGHT_LIGHT_THRESHOLD = 0.4;

// The paper artwork uses unlit materials. Apply light in world space after
// texture/reveal shading but before fog, preserving the ink and transparency.
export function illuminate(material, uniforms, effect) {
    // Troika runs its own compiler before invoking a user-supplied hook.
    const compile = material.isDerivedMaterial ? null : material.onBeforeCompile;
    const cacheKey = material.customProgramCacheKey;
    const key = cacheKey.call(material) + effect.key;
    material.customProgramCacheKey = () => key;
    material.onBeforeCompile = function (shader, renderer) {
        compile?.call(this, shader, renderer);
        Object.assign(shader.uniforms, uniforms);
        shader.vertexShader = 'varying vec3 paperWorldPos;\n' + shader.vertexShader.replace(
            '#include <project_vertex>',
            '#include <project_vertex>\npaperWorldPos = (modelMatrix * vec4(transformed, 1.0)).xyz;'
        );
        shader.fragmentShader = `
            varying vec3 paperWorldPos;
            ${effect.declarations}
        ` + shader.fragmentShader.replace('#include <fog_fragment>', `
            ${effect.fragment}
            #include <fog_fragment>
        `);
    };
    material.needsUpdate = true;
    return () => {
        material.onBeforeCompile = compile;
        material.customProgramCacheKey = cacheKey;
        material.needsUpdate = true;
    };
}
