import { useRef } from 'react';
import { useFrame, useLoader } from '@react-three/fiber';
import { Text } from '@react-three/drei';
import { TextureLoader } from 'three';
import { useAudio } from '../../../../context/AudioManager';
import { useScene } from '../../../../context/SceneContext';
import { icons } from './skillIcons';
import { canInteract } from './flightInteraction';

const skills = [
    ['JavaScript', 'javascript'], ['HTML5', 'html5'], ['CSS3', 'css3'],
    ['Git', 'git'], ['Postman', 'postman'], ['React.js', 'react'],
    ['Next.js', 'nextdotjs'], ['Node.js', 'nodedotjs'], ['Express.js', 'express'],
    ['Tailwind CSS', 'tailwindcss'], ['MongoDB', 'mongodb'],
];

// Rasterize each outlined balloon and its vector mark once at texture resolution.
function balloonImage(icon) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="640" viewBox="0 0 200 250">
      <g stroke="#1e1c19" fill="#fffefa" stroke-linecap="round" stroke-linejoin="round">
        <path d="M99 198C128 225 70 224 102 248" fill="none" stroke-width="2"/>
        <path d="M99 178l-12 23 12-3 11 3-8-23z" stroke-width="2.2"/>
        <path d="M100 189C59 189 17 126 18 82C20 35 53 7 98 6C150 4 184 42 181 87C179 131 140 189 100 189Z" stroke-width="3"/>
        <path d="M18 93C12 32 66-4 118 9M181 71Q188 137 125 181M40 46Q46 31 66 23Q72 24 65 30L45 49Q38 53 40 46M144 150l12-16M142 146l11-14M137 152l10-12M93 198l5-7 1 5 4-5" fill="none" stroke-width="1.4"/>
      </g>
      <path transform="translate(50 44) scale(4.167)" fill="#181818" fill-rule="evenodd" d="${icons[icon]}"/>
    </svg>`;
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
}
const balloons = skills.map(([name, icon]) => ({ name, url: balloonImage(icon) }));
const rays = Array.from({ length: 10 }, (_, i) => i * Math.PI / 5);
const font = '/fonts/CabinSketch-Bold.ttf';

function Balloon({ index, name, url, narrow }) {
    const texture = useLoader(TextureLoader, url);
    const { currentRoom } = useScene();
    const { play, isMuted, globalVolume } = useAudio();
    const balloon = useRef();
    const burst = useRef();
    const popped = useRef(null);
    const cols = narrow ? 3 : 6;
    const row = Math.floor(index / cols);
    const count = Math.min(cols, balloons.length - row * cols);
    const x = (index % cols - (count - 1) / 2) * (narrow ? 2.55 : 2.56);
    const y = narrow ? 3.48 - row * 2.88 : 1.93 - row * 3.62;

    function pop(event) {
        if (!canInteract(event, currentRoom) || popped.current !== null) return;
        event.stopPropagation();
        popped.current = performance.now();
        if (!isMuted && globalVolume > 0) play('baloonpoop');
    }

    useFrame(({ clock }) => {
        const time = clock.elapsedTime;
        const age = popped.current === null ? Infinity : (performance.now() - popped.current) / 1000;
        const body = balloon.current;
        const flash = burst.current;
        const bob = Math.sin(time * 1.4 + index * 2.2) * 0.1;
        body.visible = age < 0.085 || age >= 1;
        body.rotation.z = Math.sin(time + index) * 0.045;
        body.position.y = bob;
        body.scale.setScalar(1);
        if (age < 0.085) body.scale.setScalar(1 + age * 2.4);
        if (age >= 1 && age < 1.82) {
            const t = (age - 1) / 0.82;
            body.position.y -= 22 * (1 - t) ** 3;
            body.scale.setScalar(1 - (1 - t) ** 3);
        } else if (age >= 1.82) popped.current = null;

        flash.visible = age >= 0.06 && age < 0.36;
        if (flash.visible) {
            const t = (age - 0.06) / 0.3;
            flash.position.y = bob;
            flash.scale.setScalar(0.6 + 0.8 * t);
            flash.children.forEach((ray, i) => {
                ray.scale.y = (1 - t) * (i % 2 ? 0.52 : 0.32);
            });
        }
    });

    return <group position={[x, y, 0]} scale={narrow ? 0.81 : 1}>
        <group ref={balloon}>
            <mesh position={[0, -0.29, 0]}>
                <planeGeometry args={[2, 2.5]} />
                <meshBasicMaterial map={texture} alphaTest={0.45} toneMapped={false} />
            </mesh>
            <mesh onClick={pop}>
                <circleGeometry args={[0.96, 24]} />
                <meshBasicMaterial colorWrite={false} depthWrite={false} />
            </mesh>
            <Text position={[0, -1.72, 0.02]} font={font} fontSize={0.35} color="#181818">{name}</Text>
        </group>
        <group ref={burst} visible={false}>
            {rays.map(angle => (
                <mesh key={angle} rotation={[0, 0, angle]} position={[-Math.sin(angle), Math.cos(angle), 0]}>
                    <planeGeometry args={[0.049, 1]} />
                    <meshBasicMaterial color="#181818" />
                </mesh>
            ))}
        </group>
    </group>;
}

export default function Skills({ narrow }) {
    return <>
        <Text position={[0, narrow ? 5.39 : 3.94, 0]} font="/fonts/RubikScribble-Regular.ttf"
            color="#181818" fontSize={0.84}>SKILLS</Text>
        {balloons.map((item, index) => <Balloon key={item.name} {...item} index={index} narrow={narrow} />)}
    </>;
}
