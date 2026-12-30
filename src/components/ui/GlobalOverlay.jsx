import '../../styles/GlobalOverlay.scss';
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import gsap from 'gsap';
import { useScene } from '../../context/SceneContext';

const asText = (value) => typeof value === 'string' ? value : '';
const asArray = (value) => Array.isArray(value) ? value : [];
const imageSrc = (value) => asText(value) || asText(value?.url) ||
    asText(value?.src) || asText(value?.asset?.url);

// Allow normal web URLs and local project assets, not executable URLs.
const safeUrl = (value) => {
    if (typeof value !== 'string' || !value.trim()) return '';
    try {
        const parsed = new URL(value, window.location.href);
        return ['http:', 'https:'].includes(parsed.protocol) ? parsed.href : '';
    } catch {
        return '';
    }
};

const overlayCSS = `
.go-root {
    position: fixed;
    inset: 0;
    z-index: 10000;
    display: grid;
    place-items: center;
    padding: 24px;
    box-sizing: border-box;
    isolation: isolate;
    font-family: system-ui, sans-serif;
    color: #172b33;
}
.go-screen {
    position: absolute;
    inset: 0;
    background: rgba(12, 25, 32, .73);
    backdrop-filter: blur(5px);
}
.go-panel {
    position: relative;
    width: min(100%, 680px);
    max-height: min(85vh, 850px);
    max-height: min(85dvh, 850px);
    overflow: auto;
    overscroll-behavior: contain;
    padding: clamp(20px, 4vw, 40px);
    border-radius: 24px;
    box-sizing: border-box;
    background: #f7f5ef;
    border: 1px solid #deddd2;
    box-shadow: 0 28px 90px rgba(0,0,0,.35);
    text-align: left;
}
.go-panel.go-wide { width: min(100%, 1050px); }
.go-header { display: flex; align-items: center; gap: 16px; justify-content: space-between; }
.go-label { color: #50656a; font-size: 12px; font-weight: 700; letter-spacing: .12em; text-transform: uppercase; }
.go-close {
    display: grid; place-items: center; flex-shrink: 0;
    width: 42px; height: 42px; border: 1px solid #cad4d0;
    border-radius: 50%; background: transparent; color: #172b33;
    font-size: 26px; cursor: pointer;
}
.go-close:hover { background: #e6e9e1; }
.go-close:focus-visible, .go-link:focus-visible, .go-panel a:focus-visible {
    outline: 3px solid #437a9c; outline-offset: 4px;
}
.go-title { font-size: clamp(26px, 5vw, 42px); margin: 12px 0 18px; line-height: 1.1; overflow-wrap: anywhere; }
.go-media { display: block; width: 100%; max-height: 340px; object-fit: contain; border-radius: 14px; background: #e3e7df; }
.go-description { margin: 20px 0; line-height: 1.65; font-size: 16px; color: #364b50; white-space: pre-wrap; overflow-wrap: anywhere; }
.go-tech { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; margin: 16px 0; padding: 0; list-style: none; }
.go-tech li { background: #e6ebe5; padding: 8px 11px; border-radius: 8px; font-size: 13px; }
.go-tech img { display: block; width: 28px; height: 28px; object-fit: contain; }
.go-link { display: inline-block; margin: 8px 0 0; padding: 12px 18px; border-radius: 9px; color: #fff; background: #234b51; font-weight: 600; text-decoration: none; }
.go-link:hover { background: #173b40; }
.go-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 210px), 1fr)); gap: 14px; }
.go-cert { display: block; padding: 12px; border: 1px solid #d8dfd9; background: white; border-radius: 12px; color: inherit; text-decoration: none; }
.go-cert img { display: block; width: 100%; aspect-ratio: 4 / 3; object-fit: contain; background: #f5f5f0; border-radius: 6px; }
.go-cert span { display: block; margin-top: 8px; font-size: 14px; overflow-wrap: anywhere; }
@media (max-width: 767px) {
    .go-root { padding: 12px; align-items: center; }
    .go-panel { max-height: 90vh; max-height: 90dvh; padding: 20px; border-radius: 18px; }
    .go-description { font-size: 14px; }
}
`;

export default function GlobalOverlay() {
    const { overlayContent, closeOverlay } = useScene();

    if (!overlayContent || typeof document === 'undefined') return null;

    // Remount when selecting a different item to restart its animation.
    return createPortal(
        <OverlayCard
            key={overlayContent.id ?? overlayContent.title ?? 'overlay'}
            content={overlayContent}
            onClose={closeOverlay}
        />,
        document.body
    );
}

function OverlayCard({ content, onClose }) {
    const previewDialog = useRef(null);
    const [fullImage, setFullImage] = useState(null);
    const backdropRef = useRef(null);
    const panelRef = useRef(null);
    const closeRef = useRef(null);
    const descriptionRef = useRef(null);
    const closingRef = useRef(false);
    const animationRef = useRef(null);
    const reducedMotion = useRef(false);

    const studio = content.layout === 'studio';
    const date = asText(content.date).split('T')[0];
    const isGrid = content.layout === 'certificate_grid';
    const title = asText(content.title) || asText(content.name) ||
        (isGrid ? 'Certificates' : 'Details');
    const description = asText(content.description);
    const label = asText(content.platformConfig?.label) ||
        asText(content.platform) || (isGrid ? 'Achievements' : 'Content');

    const preview = safeUrl(imageSrc(content.thumbnail) ||
        imageSrc(content.thumbnailUrl) || imageSrc(content.image) ||
        imageSrc(content.imageUrl) || imageSrc(content.front) ||
        imageSrc(content.cover) || imageSrc(content.frontTexture));

    const link = safeUrl(asText(content.url) || asText(content.link) ||
        asText(content.href) || asText(content.externalUrl) || asText(content.videoUrl));

    const certificates = asArray(content.certificates).length
        ? content.certificates : asArray(content.items).length
            ? content.items : asArray(content.images);

    const stack = asArray(content.techStack).length
        ? content.techStack : asArray(content.tags);

    useEffect(() => {
        reducedMotion.current = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const previouslyFocused = document.activeElement;
        const panel = panelRef.current;
        const backdrop = backdropRef.current;
        const copy = descriptionRef.current;
        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        closingRef.current = false;

        const timeline = gsap.timeline();
        animationRef.current = timeline;
        if (!reducedMotion.current) {
            timeline.fromTo(backdrop, { opacity: 0 }, { opacity: 1, duration: .3 });
            timeline.fromTo(panel, { opacity: 0, y: 28, scale: .97 },
                { opacity: 1, y: 0, scale: 1, duration: .45, ease: 'power3.out' }, 0);
            if (copy && description) {
                // Type plain text without HTML injection or an extra GSAP plugin.
                const cursor = { count: 0 };
                copy.textContent = '';
                timeline.to(cursor, {
                    count: description.length,
                    duration: Math.min(2.4, Math.max(.3, description.length * .012)),
                    ease: 'none',
                    onUpdate: () => { copy.textContent = description.slice(0, Math.floor(cursor.count)); }
                }, .25);
            }
        }
        closeRef.current?.focus({ preventScroll: true });

        return () => {
            animationRef.current?.kill();
            gsap.killTweensOf([panel, backdrop]);
            document.body.style.overflow = previousOverflow;
            if (previouslyFocused instanceof HTMLElement && previouslyFocused.isConnected) {
                previouslyFocused.focus({ preventScroll: true });
            }
        };
    }, [description]);

    function requestClose() {
        if (closingRef.current) return;
        closingRef.current = true;
        if (reducedMotion.current) {
            onClose();
            return;
        }
        animationRef.current?.kill();
        gsap.killTweensOf([panelRef.current, backdropRef.current]);
        const exit = gsap.timeline({ onComplete: onClose });
        animationRef.current = exit;
        exit.to(panelRef.current, { opacity: 0, y: 18, scale: .98, duration: .22 });
        exit.to(backdropRef.current, { opacity: 0, duration: .22 }, 0);
    }

    function handleKeys(event) {
        if (event.key === 'Escape') {
            event.preventDefault();
            event.stopPropagation();
            requestClose();
        }
        if (event.key === 'Tab') {
            const focusable = [...panelRef.current.querySelectorAll('button, a[href], [tabindex="0"]')];
            const first = focusable[0];
            const last = focusable[focusable.length - 1];
            if (event.shiftKey && document.activeElement === first) {
                event.preventDefault();
                last?.focus();
            } else if (!event.shiftKey && document.activeElement === last) {
                event.preventDefault();
                first?.focus();
            }
        }
    }

    return (
        <div className={studio ? "go-root studio-overlay" : isGrid ? "go-root awards-overlay" : "go-root"} onKeyDown={handleKeys}
            onPointerDown={event => event.stopPropagation()}
            onWheel={event => event.stopPropagation()}>
            <style>{overlayCSS}</style>
            <div className="go-screen" ref={backdropRef} onClick={requestClose} aria-hidden="true" />
            <section className={studio || isGrid ? 'studio-paper-card' : 'go-panel'}
                ref={panelRef} role="dialog" aria-modal="true" aria-label={title}>
                <header className="go-header">
                    <span className="go-label">{label}</span>
                    <button ref={closeRef} className={studio || isGrid ? "studio-close-btn" : "go-close"} type="button"
                        aria-label="Close overlay" onClick={requestClose}>×</button>
                </header>
                <h2 className="go-title">{title}</h2>
                {studio && date && <time dateTime={date}>{date}</time>}
                {!studio && !isGrid && preview && <img src={preview} alt={title} className="go-media" />}
                {description && <p className="go-description" ref={descriptionRef}>{description}</p>}

                {isGrid && (
                    <div className="go-grid" tabIndex={0} role="region" aria-label={title}>
                        {!certificates.length && <p>No certificates yet in this category.</p>}
                        {certificates.map((certificate, index) => {
                            // Keep the issuer's website URL separate from the certificate artwork.
                            const src = safeUrl(imageSrc(certificate?.image) || imageSrc(certificate?.thumbnail) ||
                                imageSrc(certificate?.imageUrl) || asText(certificate) || asText(certificate?.src));
                            const name = asText(certificate?.label) || asText(certificate?.title) || asText(certificate?.name) ||
                                `Certificate ${index + 1}`;
                            const href = safeUrl(asText(certificate?.link) ||
                                asText(certificate?.url));
                            const body = <>{src && <img src={src} alt={name} loading="lazy" />}
                                <span>{name}</span>
                                {certificate.date && <small>{asText(certificate.date)}</small>}</>;
                            if (src) return (
                                <button key={index} type="button" className="go-cert" onClick={() => {
                                    setFullImage({ src, name, href });
                                    previewDialog.current.showModal();
                                }}>{body}</button>
                            );
                            return href ? <a key={index} className="go-cert" href={href}
                                target="_blank" rel="noopener noreferrer">{body}</a>
                                : <div key={index} className="go-cert">{body}</div>;
                        })}
                    </div>
                )}

                {isGrid && (
                    <dialog ref={previewDialog} className="award-preview" aria-label="Award preview"
                        onKeyDown={event => event.stopPropagation()}
                        onClose={() => setFullImage(null)}
                        onClick={event => {
                            if (event.target === event.currentTarget) event.currentTarget.close();
                        }}>
                        <button type="button" aria-label="Close preview"
                            onClick={() => previewDialog.current.close()}>×</button>
                        {fullImage && <img src={fullImage.src} alt={fullImage.name} />}
                        {fullImage?.href && <a href={fullImage.href} target="_blank" rel="noopener noreferrer">View original ↗</a>}
                    </dialog>
                )}

                {stack.length > 0 && <ul className="go-tech" aria-label="Technologies">
                    {stack.map((tech, index) => {
                        const value = asText(tech) || asText(tech?.name);
                        const image = imageSrc(tech?.icon) || (/\.(png|webp|svg|jpe?g)(\?|$)/i.test(value) ? value : '');
                        const src = safeUrl(image);
                        return <li key={index}>{src ? <img src={src} alt={asText(tech?.name) ||
                            (value.split('/').pop() || 'Technology').split('.')[0]} /> : value}</li>;
                    })}
                </ul>}

                {link && <a className={studio ? "studio-action-button" : "go-link"} href={link} target="_blank"
                    rel="noopener noreferrer">{asText(content.buttonText) || (studio ? 'Open link' : 'Open content')} ↗</a>}
            </section>
        </div>
    );
}
