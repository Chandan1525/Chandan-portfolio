import { createContext, useContext, useState, useCallback, useMemo, useRef} from "react";
import { getInitialRoomFromUrl } from '../hooks/useDocumentMeta';

const SceneContext = createContext(null);

export const useScene = ()=>{
    const context = useContext(SceneContext);
    if(!context){
        throw new Error('useScene must be used within a SceneProvider');
    }
    return context;
};

export const SceneProvider = ({children}) => {
    const initialRoom = useRef(getInitialRoomFromUrl());
    const deeplinkHandled = useRef(false);

    const [currentRoom,setCurrentRoom] = useState(null);
    const [hasEntered,setHasEntered] = useState(false);
    const [exitRequested,setExitRequested] = useState(false);
    const [overlayContent,setOverlayContent] = useState(null);

    //Teleporataion State

    const[teleportTarget,setTeleportTarget] = useState(null);
    const[isTeleporting,setIsTeleporting] = useState(false);
    const[teleportPhase,setTeleportPhase] = useState(null);
    const[pendingDoorClick,setPendingDoorClick] = useState(null);
    const[isFastTeleport,setIsFastTeleport] = useState(false);
    

    const enterRoom = useCallback((roomId)=>{
        setCurrentRoom(roomId);
        setExitRequested(false);
        setOverlayContent(null);

        setIsTeleporting(false);
        setPendingDoorClick(null);
    }, []);

    const exitRoom = useCallback(()=>{
        setCurrentRoom(null);
        setExitRequested(false);
        setOverlayContent(null);
    },[]);

    const requestExit = useCallback(()=>{
        setExitRequested(true);
        setOverlayContent(null);
    },[]);

    const clearRequestExit = useCallback(()=>{
        setExitRequested(false);
    },[]);
}