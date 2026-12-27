import { useState, useRef, Suspense } from "react";
import { useFrame, useThree } from "@react-three/fiber";

import GalleryRoom from '../rooms/Gallery/GalleryRoom';
import {isSanityDataLoaded} from '../../../hooks/useSanityData';

const RoomWarmUp = ({onWarmupComplete, isLowTier})=>{
    const[isDone, setIsDone] = useState(false);
    const frameCount = useRef(0);
    const completeFired = useRef(false);
    const {gl, scene, camera} = useThree();

    const warmupStart = useRef(performance.now());

    useFrame(()=>{
        if(isDone||completeFired.current) return;

        if(!isSanityDataLoaded()) return;

        frameCount.current++;

        const targetFrames = isLowTier ? 1:3;

        if(frameCount.current >= targetFrames){
            completeFired.current = true;

            const finishWarmup = () =>{
                const warmupDuration = ((performance.now()-warmupStart.current)/1000).toFixed(2);

                requestAnimationFrame(()=>{
                    setIsDone(true);
                    onWarmupComplete?.();
                });
            };
            if(isLowTier){
                finishWarmup();
                return;
            }
            if(gl.compileAsync){
                gl.compileAsync(scene, camera , scene)
                .then(finishWarmup)
                .catch((err)=>{
                    console.error('Async completion failed, falling back to sync',err);
                    gl.compile(scene, camera);
                    finishWarmup();
                });
            } else{
                gl.compile(scene,camera);
                finishWarmup();
            }
        }
    });

    if(isDone) return null;
    if(isLowTier) return null;

    const noop = ()=>{};

    return(
        <group position={[0,-500,0]}>
            <Suspense fallback = {null}>
                <group position={[-20,0,0]}>
                    <GalleryRoom showRoom = {true} onReady = {noop} isExisting = {false} isWarmup = {true}/>
                </group>
            </Suspense>
        </group>
    )
}

export default RoomWarmUp;