import { useState, Suspense, useEffect, useCallback, useLayoutEffect, lazy } from "react";
import { Canvas, useLoader } from '@react-three/fiber';
import { Preload, useTexture, Text, PerformanceMonitor, usePerformanceMonitor } from '@react-three/drei';
import './styles/main.scss';
import Preloader from './components/dom/Preloader'
import PaperTransaction from './components/dom/PaperTransaction'
import {AudioProvider, useAudio} from './context/AudioManager'

import {PerformanceProvider, usePerformance} from './context/PerformanceContext';
import { SceneProvider, useScene } from "./context/SceneContext";
import NavigationUI from './components/ui/NavigationUI'
import EntranceBrightnessUI from './components/ui/EntranceBrightnessUI';
import GlobalOverlay from './components/ui/GlobalOverlay';
import CorridorEdges from './components/dom/CorridorEdges';
import {useDocumentMeta} from './hooks/useDocumentMeta';



const Experience = lazy(()=> import('./components/canvas/Experience'));

import {
  ENTRANCE_TEXTURES,
  CORRIDOR_TEXTURES,
  UI_TEXTURES,
  PRELOAD_ALL,
  PRELOAD_LOADER,
  ABOUT_TEXTURES,
  IMAGE_ASSETS,
  filterTexturesByDevice
} from './config/texturePreloadList'

import { TextureLoader } from "three";
// import { SceneProvider } from "./context/SceneContext";

const preloadBrowserImage = (path) =>{
  if(typeof window === 'undefined') return
  const img = new Image();
  img.src = path;
};

const isMobileDevice = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent || '');
const isWeakCPU = typeof navigator.hardwareConcurrency !== 'undefined' && navigator.hardwareConcurrency<=4;
const isLowRAM = typeof navigator.deviceMemory !== 'undefined' && navigator.deviceMemory<=4;
const isSmallScreen = typeof window !== 'undefined' && window.innerWidth<450;
const isLowEnd = isMobileDevice || isWeakCPU || isLowRAM || isSmallScreen;

const supportsHover = typeof window !== 'undefined' && window.matchMedia('(hover: hover)').matches; 

if(isLowEnd){
  const CORE_TEXTURE = [...ENTRANCE_TEXTURES, ...CORRIDOR_TEXTURES, ...UI_TEXTURES, ...IMAGE_ASSETS];
  const filteredCore = filterTexturesByDevice(CORE_TEXTURE,supportsHover);
  const filteredAbout = filterTexturesByDevice(ABOUT_TEXTURES,supportsHover); 

  filteredCore.forEach(path => useTexture.preload(path));
  filteredAbout.forEach(path => useLoader.preload(TextureLoader,path));
} else{
  const filteredAll = filterTexturesByDevice(PRELOAD_ALL,supportsHover);
  const filteredLoader = filterTexturesByDevice(PRELOAD_LOADER,supportsHover); 

  filteredAll.forEach(path => useTexture.preload(path));
  filteredLoader.forEach(path=> useLoader.preload(TextureLoader, path));
}

const FONT_URL = 'https://fonts.gstatic.com/s/inter/v12/UcCO3FwrK3iLTeHuS_fvQtMwCp50KnMw2boKoduKmMEVuLyfAZ9hjp-Ek-_EeA.woff';

const GlobalAudioEnabler = () => {
  const { enableAudio } = useAudio();
  useEffect(()=>{
    const handleInteraction = () => enableAudio();
    window.addEventListener('click', handleInteraction, {once: true});
    window.addEventListener('touchstart', handleInteraction, {once: true});
    window.addEventListener('keydown', handleInteraction, {once: true});
    return()=>{
      window.removeEventListener('click', handleInteraction);
      window.removeEventListener('touchstart', handleInteraction);
      window.removeEventListener('keydown', handleInteraction);
    };
  },[enableAudio]);
  return null;
};

function DocumentMetaBridge(){
  useDocumentMeta();
  const {initialRoom, deeplinkHandled, hasEntered, teleportTo} = useScene();

  useEffect(()=>{
    if(initialRoom && hasEntered && !deeplinkHandled.current){
      deeplinkHandled.current=true;
      setTimeout(()=> teleportTo(initialRoom),300);
    }
  },[initialRoom,hasEntered,teleportTo,deeplinkHandled]);
  
  return null;
}

// Supersample the corridor and gallery on desktop, keeping roughly a UHD
// pixel budget on tall displays. Always retain the native display density.
function scenePixelRatio() {
  const { innerWidth, innerHeight, devicePixelRatio } = window;
  if (isLowEnd || !innerWidth || !innerHeight) return devicePixelRatio;
  const scale = Math.min(3840 / innerWidth, 2560 / innerHeight);
  return Math.max(devicePixelRatio, scale);
}

function AppContent() {
  const { hasEntered, isTeleporting, currentRoom } = useScene();
  const[isLoaded, setIsLoaded] = useState(false);
  const[sceneReady, setSceneReady] = useState(false);

  const{ settings, downgradeTier, tier } = usePerformance();
  const [sceneDpr, setSceneDpr] = useState(scenePixelRatio);
  const detailedView = currentRoom === null || currentRoom === 'gallery';
  useEffect(() => {
    const resize = () => setSceneDpr(scenePixelRatio());
    window.addEventListener('resize', resize);
    return () => window.removeEventListener('resize', resize);
  }, []);
  const dpr = hasEntered && !detailedView ? settings.dpr
    : hasEntered ? sceneDpr : [0, Infinity];



  const handleSceneReady = useCallback(()=> {
    requestAnimationFrame(()=>{
      setSceneReady(true);
    });
  },[]);

  return(
    <>

          <DocumentMetaBridge/>
          <GlobalAudioEnabler/>
          <div className="app">
            <div className="canvas-wrapper">
              <Canvas
              camera={{
                position: [0,0.2,28],
                fov: 60,
                near: 0.1,
                far: 150,
              }}
              gl={{
                antialias: settings.antialias,
                alpha: false,
                powerPreference: settings.powerPreference,
                localClippingEnabled: true,
                failIfMajorPerformanceCaveat: true
              }}
              dpr={dpr}
              shadows={settings.shadows}
              >
                <color attach = "background" args={['#fafafa']} />                 
                <fog attach = "fog" args={['#fafafa',15,50]} />

                <PerformanceMonitor
                  onDecline={()=> downgradeTier()}
                  flipflops={3}
                  onFallback={()=> downgradeTier()}
                />                 

                <Suspense fallback={null}>
                  <Experience
                    isLoaded={isLoaded}
                    onSceneReady = {handleSceneReady}
                    performanceTier = {tier}
                  />
                  <Preload all/>
                </Suspense>
              </Canvas>
            </div>  

            {!hasEntered && <CorridorEdges />}
            {isLoaded &&(
              <>
                {!hasEntered && !isTeleporting && <EntranceBrightnessUI />}
                {hasEntered && <NavigationUI />}
                <GlobalOverlay />
                <PaperTransaction />
              </>
            )}
            <Preloader
              ready = {sceneReady}
              onComplete = {()=>setIsLoaded(true)}
            />  
          </div> 

    </> 
  )
}

import { AchievementsProvider } from './context/AchievementsContext';
export default function App() {

  useEffect(() => {
    const filteredImages = filterTexturesByDevice(IMAGE_ASSETS, supportsHover);

    filteredImages.forEach(path => preloadBrowserImage(path));
  }, []);

  return (
    <PerformanceProvider>
      <AchievementsProvider>
        <AudioProvider>
          <SceneProvider>
            <AppContent />
          </SceneProvider>
        </AudioProvider>
      </AchievementsProvider>
    </PerformanceProvider>
  );
}
