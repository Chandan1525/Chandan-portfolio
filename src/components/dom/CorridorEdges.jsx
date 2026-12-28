export default function CorridorEdges() {
    return (
        <svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none"
            style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none', zIndex: 2 }}>
            <path d="M0 0 L3 22 L0 44 L2 76 L0.5 100 M100 0 L98.1 22 L100 44 L97.2 76 L99.2 100"
                fill="none" stroke="#555" strokeWidth="0.75" vectorEffect="non-scaling-stroke" />
        </svg>
    );
}
