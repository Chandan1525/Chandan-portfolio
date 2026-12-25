import { useState,useEffect,useRef } from "react";
import gsap from "gsap";
import { useScene } from "../../context/SceneContext";
import { useAudio } from "../../context/AudioManager";
import { setMusicVolume, getMusicVolume } from '../../utils/audioManager';
import {AchievementsProvider, useAchievements} from '../../context/AchievementsContext';
import AchievementPopup from './AchievementPopup';
// import AchievementsPanel from './AchievementsPanel' ;
// import '../../styles/NavigationUI.scss';

const ROOMS = [
    { id: 'about', label: 'About', x: 43, y: 38 },
    { id: 'gallery', label: 'Gallery', x: 43, y: 72 },
    { id: 'contact', label: 'Contact', x: 57, y: 25 },
    { id: 'studio', label: 'Studio', x: 57, y: 55 },
];

const PIN_START_POSITION = { x: 50.5, y: 97 };

const NavigationUI = () => {
    const { currentRoom, isInRoom, requestExit, hasEntered, teleportTo, isTeleporting } = useScene();
    const { isMuted, toggleMute, globalVolume, setGlobalVolume } = useAudio();
    const { showTutorial, unlockAchievement } = useAchievements();
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [hoveredRoom, setHoveredRoom] = useState(null);
    const [isExiting, setIsExiting] = useState(false); // Track when back button is clicked

    // Audio controls state
    const [isAudioMenuOpen, setIsAudioMenuOpen] = useState(false);
    const [isAchievementsOpen, setIsAchievementsOpen] = useState(false);
    const [bgmVol, setBgmVol] = useState(0.3);
    const [isUIHidden, setIsUIHidden] = useState(false);

    // Refs for focus management
    const mapPanelRef = useRef();
    const mapCloseRef = useRef();

    useEffect(()=>{
        const handleInspectChange = (e) =>{
            setIsUIHidden(e.detail);
            if(e.detail){
                setIsMenuOpen(false);
                setIsAudioMenuOpen(false);
                setIsAchievementsOpen(false);   
            }
        };
        window.addEventListener('inspectChange', handleInspectChange);
        return () => window.removeEventListener('inspectChange',handleInspectChange)
    },[]);

    const paintedMapsRefs = {
        about : useRef(),
        gallery : useRef(),
        contact : useRef(),
        studio : useRef()
    };

    useEffect(() => {
    if (paintedMapsRefs.about.current) {
        gsap.to(paintedMapsRefs.about.current, {
            clipPath: (hoveredRoom === 'about' || currentRoom === 'about')
                ? 'polygon(10% 20%, 40% 20%, 40% 55%, 10% 55%)'
                : 'polygon(10% 20%, 10% 20%, 10% 55%, 10% 55%)',
            duration: 0.5,
            ease: "power2.out"
        });
    }

    if (paintedMapsRefs.gallery.current) {
        gsap.to(paintedMapsRefs.gallery.current, {
            clipPath: (hoveredRoom === 'gallery' || currentRoom === 'gallery')
                ? 'polygon(10% 57%, 40% 57%, 40% 92%, 10% 92%)'
                : 'polygon(10% 57%, 10% 57%, 10% 92%, 10% 92%)',
            duration: 0.5,
            ease: "power2.out"
        });
    }

    if (paintedMapsRefs.contact.current) {
        gsap.to(paintedMapsRefs.contact.current, {
            clipPath: (hoveredRoom === 'contact' || currentRoom === 'contact')
              ? 'polygon(60% 10%, 95% 10%, 95% 35%, 60% 35%)'
              : 'polygon(95% 10%, 95% 10%, 95% 35%, 95% 35%)',
            duration: 0.5,
            ease: "power2.out"
        });
    }

    if (paintedMapsRefs.studio.current) {
        gsap.to(paintedMapsRefs.studio.current, {
            clipPath: (hoveredRoom === 'studio' || currentRoom === 'studio')
                ? 'polygon(60% 41%, 85% 41%, 85% 81%, 60% 81%)'
                : 'polygon(85% 41%, 85% 41%, 85% 81%, 85% 81%)',
            duration: 0.5,
            ease: "power2.out"
        });
    }
    },[hoveredRoom,currentRoom]);

    useEffect(()=>{
        setBgmVol(getMusicVolume());
        const handleMusicVolumeChange = (e) =>{
            setBgmVol(e.detail);
        };
        window.addEventListener('musicVolumeChanged', handleMusicVolumeChange);
        return () => window.removeEventListener('musicVolumeChanged',handleMusicVolumeChange);
    },[]);

    const handleBgmChange = (val) =>{
        setBgmVol(val);
        setMusicVolume(val);
    };

    useEffect(()=>{
        if(!hasEntered && !isTeleporting){
            showTutorial('corridor_enter');
        }else if(hasEntered && isTeleporting && !isInRoom){
            showTutorial('corridor_explore')
        }
    },[hasEntered, isTeleporting, isInRoom, showTutorial]);

    useEffect(()=>{
        if(isInRoom || isTeleporting){
            setIsMenuOpen(false);
            setIsAudioMenuOpen(false);
            setIsAchievementsOpen(false);
            setIsExiting(false);
        }
    }, [isInRoom,isTeleporting]);

    useEffect(()=>{
        if(!isInRoom){
            setIsExiting(false);
        }
    },[isInRoom]);

    useEffect(()=>{
        if(isMenuOpen){
            setTimeout(()=> mapCloseRef.current?.focus(),100);
        }
    },[isMenuOpen]);

    useEffect(()=>{
        const handleEscape = (e)=>{
            if(e.key === 'Escape'){
                if(isMenuOpen) setIsMenuOpen(false);
                if(isAudioMenuOpen) setIsAudioMenuOpen(false);
                if(isAchievementsOpen) setIsAchievementsOpen(false);
            }
        };
        window.addEventListener('keydown', handleEscape);
        return () => window.removeEventListener('keydown',handleEscape);
    },[isMenuOpen, isAudioMenuOpen, isAchievementsOpen]);

    const handleMapKeyDown = (e) =>{ 
        if(e.key!=='Tab'|| !mapPanelRef.current) return;

    const focusable = mapPanelRef.current.querySelectorAll(
            'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
        );
        if (focusable.length === 0) return;

        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        
        if(e.shiftKey){
            if(document.activeElement === first){
                e.preventDefault();
                last.focus(); 
            }
        }else{
            if(document.activeElement === last){
                e.preventDefault();
                first.focus(); 
            }
        }
    };

    const handleRoomClick = (roomId) => {
        if(roomId===currentRoom||isTeleporting) return;
        setIsMenuOpen(false);
        setIsAudioMenuOpen(false);
        setIsAchievementsOpen(false);
        teleportTo(roomId);
    };
    const handleBackClick = ()=>{
        setIsExiting(true);
        requestExit();
    };
    
    return(
        <div className="navigation-ui">
            <AchievementPopup/>
        </div>
    )
}