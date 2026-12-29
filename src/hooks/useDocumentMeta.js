import { useEffect, useRef } from 'react';
import { useScene } from '../context/SceneContext';
import { rooms } from '../config/profile';

export function getInitialRoomFromUrl() {
    const path = window.location.pathname.replace(/\/+$/, '') || '/';
    return Object.keys(rooms).find(key => key !== 'null' && rooms[key].path === path) ?? null;
}

export function useDocumentMeta() {
    const { currentRoom, initialRoom, isTeleporting, teleportTo, requestExit, hasEntered } = useScene();
    const pendingEntry = useRef(initialRoom);
    const previous = useRef(undefined);

    useEffect(() => {
        // Keep the requested URL while the entrance and room transition load.
        if (isTeleporting) return;
        if (currentRoom) pendingEntry.current = null;
        const room = currentRoom ?? pendingEntry.current;
        const meta = rooms[room] ?? rooms.null;
        const url = new URL(meta.path, window.location.origin);
        document.title = meta.title;
        document.querySelector('link[rel="canonical"]').href = url.href;
        document.querySelector('meta[property="og:url"]').content = url.href;
        for (const tag of document.querySelectorAll('meta[property="og:title"],meta[name="twitter:title"]')) {
            tag.content = meta.title;
        }
        for (const tag of document.querySelectorAll('meta[name="description"],meta[property="og:description"],meta[name="twitter:description"]')) {
            tag.content = meta.description;
        }
        for (const tag of document.querySelectorAll('meta[property="og:image"],meta[name="twitter:image"]')) {
            tag.content = new URL('/chandan-kumar.png', url).href;
        }

        if (previous.current === undefined) {
            window.history.replaceState({ room }, '', meta.path);
        } else if (previous.current !== room && window.location.pathname !== meta.path) {
            window.history.pushState({ room }, '', meta.path);
        }
        previous.current = room;
    }, [currentRoom, isTeleporting]);

    useEffect(() => {
        const handlePopState = () => {
            if (!hasEntered) return;
            const target = getInitialRoomFromUrl();
            if (target) teleportTo(target);
            else if (currentRoom) requestExit();
        };
        window.addEventListener('popstate', handlePopState);
        return () => window.removeEventListener('popstate', handlePopState);
    }, [currentRoom, teleportTo, hasEntered, requestExit]);
}
