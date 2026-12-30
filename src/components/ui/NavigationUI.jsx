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

function RoomMap({ current, navigate, open }) {
    const image = useRef(null);
    useEffect(() => {
        if (!open) setHover(null);
    }, [open]);
    const [hover, setHover] = useState(null);
    const [loaded, setLoaded] = useState(false);
    useEffect(() => {
        const img = image.current;
        if (!img) return;
        let cancelled = false;
        const reveal = () => {
            if (cancelled || !img.naturalWidth) return;
            setLoaded(true);
        };
        const decode = () => {
            if (img.decode) img.decode().then(reveal, reveal);
            else reveal();
        };
        if (img.complete) decode();
        else img.addEventListener('load', decode, { once: true });
        return () => {
            cancelled = true;
            img.removeEventListener('load', decode);
        };
    }, []);
    const selected = hover || current;
    const pin = rooms.find(room => room.id === selected) || { x: 50.5, y: 97 };
    return (
        <div className="map-container" style={{aspectRatio:'1351 / 1290'}} onPointerLeave={() => setHover(null)}>
            <img ref={image} src="/images/map.svg" alt="" className="map-image"
                width={1351} height={1290} fetchPriority="high" loading="eager" decoding="async"
                style={{opacity: loaded ? 1 : 0}} />
            {!loaded && (
                <svg viewBox="0 0 100 100" aria-hidden="true"
                    style={{position:'absolute',inset:0,width:'100%',height:'100%',pointerEvents:'none'}}>
                    <g stroke="#514b43" strokeWidth=".45" strokeLinejoin="round" fill="#f4eee3">
                        <path d="M45 96V6H55V96" fill="none" strokeDasharray="1 1"/>
                        <path d="M45 25H5V49H45Z M45 60H5V84H45Z M55 12H95V36H55Z M55 43H95V67H55Z"/>
                        <path d="M46 95L50 91L54 95V99H46Z"/>
                    </g>
                </svg>
            )}
            {rooms.map(({ id, label, x, y }) => (
                <div key={id} onPointerEnter={() => setHover(id)} onPointerLeave={() => setHover(null)}
                    onFocus={() => setHover(id)} onBlur={() => setHover(null)}>
                    <img src={'/images/map_' + id + '_painted.svg'} alt=""
                        className={'painted-map-layer paint-' + id + (selected === id ? ' revealed' : '')} />
                    <button className={'map-hover-zone zone-' + id} onClick={() => navigate(id)}
                        aria-label={'Go to ' + label} aria-current={current === id ? 'page' : undefined} />
                    <div className={'map-room-label ' + id}>
                        {(id === 'gallery' || id === 'studio') && <>The<br /></>}{label}
                    </div>
                    <button className="pin-slot" tabIndex={-1} aria-label={label} onClick={() => navigate(id)}
                        style={{left: x + '%', top: y + '%'}}>
                        <img src="/images/pin-slot.svg" alt="" className="slot-image" />
                    </button>
                </div>
            ))}
            <button className="outside-target" aria-label="Go outside the house" title="Go outside"
                onPointerEnter={() => setHover('outside')} onPointerLeave={() => setHover(null)}
                onFocus={() => setHover('outside')} onBlur={() => setHover(null)}
                onClick={() => navigate('outside')} />
            <div className="pin-marker" style={{left: pin.x + '%', top: pin.y + '%'}}>
                <img src="/images/pin.svg" alt="" className="pin-image" />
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
    const mapOpen = panel === 'map';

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
                currentRoom === 'about' && (
                <nav className="profile-links" aria-label="Chandan Kumar">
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
                <button className="nav-btn hamburger-btn" onClick={e => open(e, 'map')} aria-label="Map" aria-expanded={mapOpen}>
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
            {panel && <div className="menu-overlay" onClick={close} />}
            {/* Keep the same image nodes alive between visits, including while settings is open. */}
            {['map', 'audio'].map(name => {
                const map = name === 'map';
                const active = panel === name;
                if (!map && !active) return null;
                return (
                <section key={name} hidden={!active} style={active ? undefined : {display:'none'}}
                    className={map ? (active ? 'map-panel open' : 'map-panel') : 'audio-panel open'}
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
                            <button ref={active ? closeButton : null} className="close-btn" onClick={close} aria-label="Close">
                                <svg viewBox="0 0 24 24"><path d="M18 6L6 18M6 6l12 12" /></svg>
                            </button>
                        </div>
                        {map ? <RoomMap open={active} current={currentRoom} navigate={navigate} /> : (
                            <div className="audio-sliders-container">
                                <SettingsSlider label="SFX" ariaLabel="SFX volume" value={globalVolume} onChange={setGlobalVolume} />
                                <SettingsSlider label="Light Intensity" value={lightLevel} onChange={setLightIntensity} />
                            </div>
                        )}
                    </div>
                </section>
                );
            })}
        </div>
    );
}