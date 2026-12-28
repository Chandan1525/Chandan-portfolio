import { createContext, useContext, useState, useEffect, Children } from "react";
import { useThree } from "@react-three/fiber";

// Performance Tiers
export const TIERS = {
  HIGH: "HIGH",
  MEDIUM: "MEDIUM",
  LOW: "LOW",
};

// Settings for each tier
const SETTINGS = {
  [TIERS.HIGH]: {
    dpr: [1, 2], // Allow up to 2x pixel density
    shadows: true, // Enable shadows
    antialias: true,
    powerPreference: "high-performance",
    physicsStep: 1 / 60,
    textureQuality: "high",
    particleCount: 1.0, // 100% particles
  },
  [TIERS.MEDIUM]: {
    dpr: [1, 1.5], // Cap at 1.5x on mobile to balance quality and GPU fillrate
    shadows: false, // Disable shadows for better mobile performance
    antialias: true,
    powerPreference: "default",
    physicsStep: 1 / 60,
    textureQuality: "medium",
    particleCount: 0.6, // 60% particles
  },
  [TIERS.LOW]: {
    dpr: [0.8, 1], // Minimum 0.8x pixel density to avoid extreme pixelation
    shadows: false, // Disable shadows completely
    antialias: false, // Disable AA to maximize FPS
    powerPreference: "low-power",
    physicsStep: 1 / 45, // Slower physics updates if needed
    textureQuality: "low",
    particleCount: 0.3, // 30% particles
  },
};

const PerformanceContext = createContext(null);

export const usePerformance = () =>{
    const context = useContext(PerformanceContext);
    if(!context){
        throw new Error("usePreformance must be used within a PerformanceProvider");
    }
    return context;
};

export const PerformanceProvider = ({children}) => {
    const [tier , setTier] = useState(TIERS.HIGH);
    const [isDeticiting,setIsDetecating] = useState(true);
    
    useEffect(()=>{
        const detectTier = () =>{
            let detectedTier = TIERS.HIGH;
            const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
            if (isMobile) {
                detectedTier = TIERS.MEDIUM;
            }
            if(navigator.hardwareConcurrency && navigator.hardwareConcurrency <=4){
                detectedTier = isMobile ? TIERS.LOW : TIERS.MEDIUM;
            }

            if(navigator.deviceMemory && navigator.deviceMemory <=4){
                detectedTier = TIERS.LOW;
            }
            setTier(detectedTier);
            setIsDetecating(false);
        };
        detectTier();
    },[]);

    const downgradeTier = () =>{
        setTier((current)=>{
            if(current === TIERS.HIGH) return TIERS.MEDIUM;
            if(current === TIERS.MEDIUM) return TIERS.LOW;
            return TIERS.LOW;
        });
    };

    const value = {
        tier,
        settings : SETTINGS[tier],
        isDeticiting,
        downgradeTier,
    };

    return(
        <PerformanceContext.Provider value={value}>
            {children}
        </PerformanceContext.Provider>
    );
}; 