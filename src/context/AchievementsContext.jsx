import { createContext, useContext, useState, useEffect, useCallback, useRef } from "react";
import {useAudio} from './AudioManager';
import posthog from "posthog-js";

const AchievementsContext = createContext();

export const ACHIEVEMENTS = {
    corridor_enter: { id: 'corridor_enter', label: 'Click a door to enter', title: 'Explorer' },
    corridor_explore: { id: 'corridor_explore', label: 'Scroll to explore the corridor', title: 'Wanderer' },
    about_fly: { id: 'about_fly', label: 'Scroll to fly through my story', title: 'Sky Walker' },
    studio_interact: { id: 'studio_interact', label: 'Drag to rotate and browse', title: 'Director' },
    gallery_inspect: { id: 'gallery_inspect', label: 'Click project to inspect', title: 'Art Critic' },
    contact_choose: { id: 'contact_choose', label: 'Find a contact method', title: 'Sociable' }
};
