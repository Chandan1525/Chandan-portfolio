import { extend } from '@react-three/fiber';
import { RevealBasicMaterial } from './RevealBasicMaterial';
import { createPaintShader } from '../rooms/Gallery/usePaintMaterial';

// The painted artwork sits behind the sketch on a separate mesh.
// The brush discards sketch pixels on hover, while both layers share the room reveal.
class RevealMaterial extends RevealBasicMaterial {
    constructor(params = {}) {
        super(params);
        this._paintProgress = null;
        this._roomOrigin = null;
        this._paintConfig = {
            dirX: 0.0,
            dirY: -1.0,
            dirZ: 0.0,
            startDist: -25.0,
            endDist: 25.0,
            noiseAxes: 'xz'
        };
    }

    get paintUniforms() {
        return {
            uPaintProgress: this._paintProgress,
            uRoomOrigin: this._roomOrigin
        };
    }

    set paintUniforms(v) {
        if (!v) return;
        this._paintProgress = v.uPaintProgress;
        this._roomOrigin = v.uRoomOrigin;
    }

    get paintConfig() {
        return this._paintConfig;
    }

    set paintConfig(v) {
        if (!v) return;
        this._paintConfig = { ...this._paintConfig, ...v };
    }

    customProgramCacheKey() {
        return this._paintProgress ? 'RevealMaterial_v4_paint' : super.customProgramCacheKey();
    }

    onBeforeCompile(shader) {
        super.onBeforeCompile(shader);
        if (this._paintProgress) {
            createPaintShader(this.paintUniforms, this.paintConfig)(shader);
        }
    }
}

extend({ RevealMaterial });

export { RevealMaterial };
