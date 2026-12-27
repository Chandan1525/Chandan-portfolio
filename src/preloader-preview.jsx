import { useState } from 'react';
import { createRoot } from 'react-dom/client';
import Preloader from './components/dom/Preloader';
import './styles/main.scss';

function Preview() {
    const [playing, setPlaying] = useState(true);
    return (
        <main className="app" style={{ display: 'grid', placeItems: 'center' }}>
            <button
                disabled={playing}
                style={{ padding: '1em 2em', border: '1px solid', borderRadius: '2em' }}
                onClick={() => setPlaying(true)}
            >
                Replay preloader
            </button>
            {playing && <Preloader ready onComplete={() => setPlaying(false)} />}
        </main>
    );
}

createRoot(document.getElementById('root')).render(<Preview />);
