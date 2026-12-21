import { useState, useCallback, useEffect, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";

import RoomWarmup from './corridor/RoomWarmup';

const ENTRANCE_DOORS_Z = 22;

const Experience = ({isLoaded,onSceneReady,performanceTier}) => {
    const{ hasEntered, markEntered, enterRoom, isTeleporting, isInRoom, pendingDoorClick} = useScene();
    const{ camera } = useThree();

    const { setCameraOverride } = useInfiniteCamera({
        segmentLength: 80,
        scrollSpeed: 0.025,
        parallaxIntensity: 0.4,
        smoothing: 0.06,
        scrollEnabled: hasEntered && !isTeleporting && !isInRoom,
        parallaxEnabled: hasEntered && !isTeleporting && !isInRoom
    });

    const handleEnteranceComplete = useCallback(()=>{
        markEntered();
    },[markEntered]);

    const handleDoorEnter = useCallback((doorId)=>{
        enterRoom(doorId);
    },[enterRoom]);

    const isLowTier = performanceTier === 'Low';

    return(
        <>
            <RoomWarmup onWarmupComplete={onSceneReady} isLowTier = {isLowTier}/>
        </>
    )

}