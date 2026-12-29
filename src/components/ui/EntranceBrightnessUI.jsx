import { useScene } from '../../context/SceneContext';
import '../../styles/EntranceBrightnessUI.scss';

export default function EntranceBrightnessUI() {
    const { lightLevel, setLightIntensity } = useScene();
    const percent = Math.round(lightLevel * 100);

    return (
        <div className="entrance-brightness-hud" aria-label="Scene brightness">
            <div className="entrance-brightness-card">
                <label className="entrance-slider-group">
                    <span className="entrance-slider-label">
                        <span>Light</span>
                        <span>{percent}%</span>
                    </span>
                    <input
                        className="paper-slider"
                        type="range"
                        min="0"
                        max="1"
                        step="0.01"
                        aria-label="Brightness"
                        aria-valuetext={`${percent}%`}
                        value={lightLevel}
                        onChange={event => setLightIntensity(event.target.valueAsNumber)}
                    />
                </label>
            </div>
        </div>
    );
}
