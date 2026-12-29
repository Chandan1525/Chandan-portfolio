import { profile } from '../../config/profile';
import { useEffect, useRef, useState } from 'react';
import { useScene } from '../../context/SceneContext';
import { useAudio } from '../../context/AudioManager';
import AchievementPopup from './AchievementPopup';
import '../../styles/NavigationUI.scss';

const rooms = [
    { id: 'about', label: 'About', x: 43, y: 38 },
    { id: 'gallery', label: 'Gallery', x: 43, y: 72 },
    { id: 'contact', label: 'Contact', x: 57, y: 25 },
    { id: 'studio', label: 'Studio', x: 57, y: 55 },
];

function SettingsSlider({ label, ariaLabel = label, value, onChange }) {
    const percent = Math.round(value * 100) + '%';
    return (
        <label className="slider-group">
            <span className="slider-label"><span>{label}</span><span>{percent}</span></span>
            <input className="paper-slider" type="range" min="0" max="1" step="0.01"
                aria-label={ariaLabel} aria-valuetext={percent}
                value={value} onChange={event => onChange(event.target.valueAsNumber)} />
        </label>
    );
}

function RoomMap({ current, navigate }) {
    const [hover, setHover] = useState(null);
    const selected = hover || current;
    const pin = rooms.find(room => room.id === selected) || { x: 50.5, y: 97 };
    return (
        <div className="map-container" onPointerLeave={() => setHover(null)}>
            <img src="/images/map.webp" alt="" className="map-image" />
            {rooms.map(({ id, label, x, y }) => (
                <div key={id} onPointerEnter={() => setHover(id)} onPointerLeave={() => setHover(null)}
                    onFocus={() => setHover(id)} onBlur={() => setHover(null)}>
                    <img src={'/images/map_' + id + '_painted.webp'} alt=""
                        className={'painted-map-layer paint-' + id + (selected === id ? ' revealed' : '')} />
                    <button className={'map-hover-zone zone-' + id} onClick={() => navigate(id)}
                        aria-label={'Go to ' + label} aria-current={current === id ? 'page' : undefined} />
                    <div className={'map-room-label ' + id}>
                        {(id === 'gallery' || id === 'studio') && <>The<br /></>}{label}
                    </div>
                    <button className="pin-slot" tabIndex={-1} aria-label={label} onClick={() => navigate(id)}
                        style={{left: x + '%', top: y + '%'}}>
                        <img src="/images/pin-slot.webp" alt="" className="slot-image" />
                    </button>
                </div>
            ))}
            <button className="outside-target" aria-label="Go outside the house" title="Go outside"
                onPointerEnter={() => setHover('outside')} onPointerLeave={() => setHover(null)}
                onFocus={() => setHover('outside')} onBlur={() => setHover(null)}
                onClick={() => navigate('outside')} />
            <div className="pin-marker" style={{left: pin.x + '%', top: pin.y + '%'}}>
                <img src="/images/pin.webp" alt="" className="pin-image" />
            </div>
        </div>
    );
}

export default function NavigationUI() {
    const { lightLevel, setLightIntensity, currentRoom, isInRoom, requestExit, exitRequested, teleportTo, isTeleporting } = useScene();
    const { isMuted, toggleMute, globalVolume, setGlobalVolume } = useAudio();
    const [panel, setPanel] = useState(null);
    const [hidden, setHidden] = useState(false);
    const trigger = useRef(null);
    const closeButton = useRef(null);
    const map = panel === 'map';

    useEffect(() => {
        function inspect(event) {
            setHidden(event.detail);
            if (event.detail) setPanel(null);
        }
        window.addEventListener('inspectChange', inspect);
        return () => {
            window.removeEventListener('inspectChange', inspect);
        };
    }, []);

    function close() {
        setPanel(null);
        requestAnimationFrame(() => trigger.current?.focus({ preventScroll: true }));
    }

    useEffect(() => {
        if (!panel) return;
        closeButton.current?.focus({ preventScroll: true });
        function escape(event) {
            if (event.key === 'Escape') {
                event.stopPropagation();
                close();
            }
        }
        window.addEventListener('keydown', escape, true);
        return () => window.removeEventListener('keydown', escape, true);
    }, [panel]);

    function open(event, name) {
        trigger.current = event.currentTarget;
        setPanel(name);
    }

    function navigate(id) {
        close();
        if (id !== currentRoom && !isTeleporting) teleportTo(id);
    }

    return (
        <div className="navigation-ui">
            <AchievementPopup />
            {isInRoom && !isTeleporting && !hidden && !panel && !exitRequested &&
                (currentRoom === 'about' || currentRoom === 'contact') && (
                <nav className="profile-links" aria-label="Chandan Kumar">
                    {currentRoom === 'contact' && <>
                        <a href={'mailto:' + profile.email}>{profile.email}</a>
                        <a href={'tel:' + profile.phone}>{profile.phone}</a>
                    </>}
                    <a href={profile.resume} target="_blank" rel="noopener noreferrer">View résumé ↗</a>
                </nav>
            )}
            {isInRoom && !isTeleporting && !hidden && (
                <button className="nav-btn back-btn" onClick={requestExit}
                    disabled={exitRequested} inert={!!panel} aria-label="Back to corridor">
                    <svg viewBox="0 0 24 24"><path d="M19 12H5M12 19l-7-7 7-7" /></svg>
                </button>
            )}
            <nav aria-label="Portfolio" inert={!!panel || hidden || isTeleporting}
                className={'nav-controls' + (panel ? ' menu-open' : hidden || isTeleporting ? ' ui-hidden' : '')}>
                <button className="nav-btn hamburger-btn" onClick={e => open(e, 'map')} aria-label="Map" aria-expanded={map}>
                    <span className="hamburger-icon"><span /><span /><span /></span>
                </button>
                <button className="nav-btn" onClick={e => open(e, 'audio')} aria-label="Settings"
                    title="Settings" aria-expanded={panel === 'audio'}>
                    <svg viewBox="0 0 24 24">
                        <path d="M3 6h5m4 0h9M3 12h11m4 0h3M3 18h3m4 0h11" />
                        <circle cx="10" cy="6" r="2" /><circle cx="16" cy="12" r="2" /><circle cx="8" cy="18" r="2" />
                    </svg>
                </button>
                <button className="nav-btn" onClick={toggleMute} aria-label={isMuted ? 'Unmute audio' : 'Mute audio'}
                    title={isMuted ? 'Unmute audio' : 'Mute audio'}>
                    <svg viewBox="0 0 24 24">
                        <path d="M11 5L6 9H2v6h4l5 4V5z" />
                        {isMuted ? <path d="M16 9l6 6m0-6-6 6" /> : <path d="M15 9a5 5 0 0 1 0 6M18 5a9 9 0 0 1 0 14" />}
                    </svg>
                </button>
            </nav>
            {panel && <>
                <div className="menu-overlay" onClick={close} />
                <section className={map ? 'map-panel open' : 'audio-panel open'}
                    role="dialog" aria-modal="true" aria-label={map ? 'Map' : 'Settings'}
                    onKeyDown={event => {
                        if (event.key !== 'Tab') return;
                        const controls = event.currentTarget.querySelectorAll('button:not([tabindex="-1"]), input');
                        const last = controls[controls.length - 1];
                        if (event.target === (event.shiftKey ? controls[0] : last)) {
                            event.preventDefault();
                            (event.shiftKey ? last : controls[0]).focus();
                        }
                    }}>
                    <div className={map ? 'map-content-clipped' : 'audio-card'}>
                        <div className={map ? 'map-header' : 'audio-header'}>
                            <h3>{map ? 'MAP' : 'SETTINGS'}</h3>
                            <button ref={closeButton} className="close-btn" onClick={close} aria-label="Close">
                                <svg viewBox="0 0 24 24"><path d="M18 6L6 18M6 6l12 12" /></svg>
                            </button>
                        </div>
                        {map ? <RoomMap current={currentRoom} navigate={navigate} /> : (
                            <div className="audio-sliders-container">
                                <SettingsSlider label="SFX" ariaLabel="SFX volume" value={globalVolume} onChange={setGlobalVolume} />
                                <SettingsSlider label="Light Intensity" value={lightLevel} onChange={setLightIntensity} />
                            </div>
                        )}
                    </div>
                </section>
            </>}
        </div>
    );
}

