import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { MathUtils } from 'three';

const amplitude = MathUtils.degToRad(2.5);
const hookY = 1.595;
const drop = hookY - 1.335;
const noHit = () => null;

function alignPivot(geometry) {
  const { position, uv } = geometry.attributes;
  for (let i = 0; i < position.count; i++) {
    position.setY(i, (uv.getY(i) - 0.5) * 0.46 - drop);
  }
  position.needsUpdate = true;
}

export default function SignSystem({ beam, board, h }) {
  const hanging = useRef();

  useFrame(({ clock }) => {
    const angle = amplitude * Math.sin(clock.elapsedTime * 1.55);
    const mesh = hanging.current;
    mesh.rotation.z = angle;

    // The first row spans the chains only. Undo the swing at each hook
    // so the top links stay on the beam while the bottom links follow the wood.
    const vertices = mesh.geometry.attributes.position;
    const cos = Math.cos(angle), sin = Math.sin(angle);
    for (let i = 0; i < 4; i++) {
      const side = i < 2 ? -1 : 1;
      const hook = side < 0 ? -0.277 : 0.313;
      const offset = (i / 3 - 0.5) * 0.92 - side * 0.312;
      vertices.setXY(i, (hook + offset) * cos, -(hook + offset) * sin);
    }
    vertices.needsUpdate = true;
  });

  return (
    <group scale={h}>
      <mesh position={[0, 1.67, 0.025]} raycast={noHit}>
        <planeGeometry args={[1.18, 0.18]} />
        <meshBasicMaterial map={beam} toneMapped={false} alphaTest={0.45} />
      </mesh>
      <mesh ref={hanging} position={[0, hookY, 0.026]} raycast={noHit}>
        <planeGeometry args={[0.92, 0.46, 3, 4]}
          onUpdate={alignPivot} />
        <meshBasicMaterial map={board} toneMapped={false} alphaTest={0.45} />
      </mesh>
    </group>
  );
}
