// import { useState, useCallback, useEffect, useRef } from "react";
// import useInfiniteCamera from '../../hooks/useInfiniteCamera';

import RoomWarmup from './corridor/RoomWarmup';

export default function Experience({ onSceneReady, performanceTier }) {
    return <RoomWarmup onWarmupComplete={onSceneReady} isLowTier={performanceTier === 'Low'} />;
}
