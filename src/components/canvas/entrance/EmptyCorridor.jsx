import { useMemo, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useTexture } from '@react-three/drei';

const EmptyCorridor = () => {
    const corridorWidth = 25; // Wide floor
    const [segmentBase, setSegmentBase] = useState(0);

    // Load floor texture
    const floorTexture = useTexture('/textures/entrance/floor_paper.webp');
    floorTexture.wrapS = floorTexture.wrapT = THREE.RepeatWrapping;
    floorTexture.repeat.set(6.6, 20);

    useFrame(({ camera }) => {
        if(!camera) return;
        const segmentLength = 40;
        const newBase = Math.floor(camera.position.z/segmentLength) * segmentLength;
        if(newBase!==segmentBase){
            setSegmentBase(newBase);
        }
    });
    const segments = useMemo(() => {
    const result = [];
    for(let i = -2; i <= 2; i++) {
        result.push(segmentBase + i * 40);
    }
    return result;
}, [segmentBase]);

return(
    <group>
        {segments.map((zStart) => (
            <CorridorSegmentEmpty
            key={zStart}
            corridorWidth={corridorWidth}
            zStart={zStart}
            floorTexture={floorTexture}
            />
        ))}
    </group>
    );
};

const CorridorSegmentEmpty = ({zStart, corridorWidth, floorTexture}) =>{
    const length = 40;
    const zCenter = zStart-length/2;
    
    return(
    <group>
        <mesh
        position={[0, -2, zCenter]}
        rotation={[-Math.PI / 2, 0, 0]}
        >
            <planeGeometry args={[corridorWidth, length]} />
            <meshBasicMaterial
                map={floorTexture}
                color="#e0e0e0"
            />
        </mesh>
    </group>
    );
};

export default EmptyCorridor;