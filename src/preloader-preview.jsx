import { Suspense, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Canvas } from '@react-three/fiber';
import EmptyCorridor from './components/canvas/entrance/EmptyCorridor';
import CorridorEdges from './components/dom/CorridorEdges';
import Preloader from './components/dom/Preloader';
import './styles/main.scss';

function Preview() {
    const [playing, setPlaying] = useState(true);
    return (
        <main className="app">
            <Canvas camera={{ position: [0, 0.2, 28], fov: 60 }}>
                <color attach="background" args={['#fafafa']} />
                <fog attach="fog" args={['#fafafa', 15, 50]} />
                <Suspense fallback={null}>
                    <EmptyCorridor />
                </Suspense>
            </Canvas>
            <CorridorEdges />
            <button
                aria-label="Replay preloader"
                disabled={playing}
                style={{ position: 'absolute', inset: 0 }}
                onClick={() => setPlaying(true)}
            />
            {playing && <Preloader ready onComplete={() => setPlaying(false)} />}
        </main>
    );
}

createRoot(document.getElementById('root')).render(<Preview />);
