import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { useCursor, useTexture } from '@react-three/drei';
import * as THREE from 'three';
import SignSystem from './SignSystem';
import '../shaders/RevealMaterial'; // Registers alpha-discard reveal shader

const files = {};
for (const name of ['bricks', 'stone-path', 'tree_sketch', 'cat_front_body',
  'belka', 'sign', 'window_sketch', 'ground_shadow']) {
  files[name] = '/textures/entrance/' + name + '.svg';
}
for (const name of ['mouse_hanging', 'window_bg', 'wall_bulb', 'wall_bulb_lit',
  'avatar_window_body', 'avatar_window_hand', 'ground_floor_4k']) {
  files[name] = '/textures/entrance/' + name + '.webp';
}
files.pot_with_duck = '/textures/entrance/pot_with_duck1.webp';
for (const side of ['left', 'right']) {
  for (const part of ['door', 'handle']) {
    for (const style of ['sketch', 'painted']) {
      const name = part + '_' + side + '_' + style;
      files[name] = '/textures/doors/' + name + (style === 'sketch' ? '.svg' : '.webp');
    }
  }
}
files.frame = '/textures/doors/frame_sketch.svg';

const half = Math.PI / 2;
const unit = x => THREE.MathUtils.clamp(x, 0, 1);
const smooth = x => x * x * (3 - 2 * x);
const noHit = () => null;

function Art({ map, at, w, h, rotation, materialRef, overlay = false }) {
  return (
    <mesh position={at} rotation={rotation} raycast={noHit}>
      <planeGeometry args={[w, h]} />
      <meshBasicMaterial ref={materialRef} map={map} toneMapped={false}
        side={THREE.DoubleSide} alphaTest={overlay ? 0.015 : 0.45} transparent={overlay}
        depthWrite={!overlay} opacity={overlay ? 0 : 1} />
    </mesh>
  );
}

// Give the wall a real opening so the camera can see EmptyCorridor through it.
function BrickWall({ map, width, height, opening, top }) {
  const shape = useMemo(() => {
    const wall = new THREE.Shape();
    const w = width / 2, d = opening / 2;
    wall.moveTo(-w, 0);
    for (const [x, y] of [[-d, 0], [-d, top], [d, top], [d, 0],
      [w, 0], [w, height], [-w, height], [-w, 0]]) wall.lineTo(x, y);
    return wall;
  }, [width, height, opening, top]);
  const gl = useThree(state => state.gl);
  const tile = useMemo(() => {
    const copy = map.clone();
    copy.anisotropy = Math.min(8, gl.capabilities.getMaxAnisotropy());
    copy.wrapS = copy.wrapT = THREE.RepeatWrapping;
    copy.repeat.set(4 / height, 5.5 / height);
    copy.needsUpdate = true;
    return copy;
  }, [map, height, gl]);
  useEffect(() => () => tile.dispose(), [tile]);
  return (
    <mesh raycast={noHit}>
      <shapeGeometry args={[shape]} />
      <meshBasicMaterial map={tile} toneMapped={false} side={THREE.DoubleSide} />
    </mesh>
  );
}

// Pixel coordinates in the 1024px front-facing drawing. Its eye sockets are transparent.
function WatchingCat({ map, h }) {
  const eyes = useRef(null);
  const pupils = useRef(null);
  const center = useMemo(() => new THREE.Vector3(), []);

  const target = useRef(null);
  useEffect(() => {
    function follow(event) {
      if (event.isPrimary) target.current = { x: event.clientX, y: event.clientY };
    }
    window.addEventListener('pointerdown', follow, { passive: true });
    window.addEventListener('pointermove', follow, { passive: true });
    return () => {
      window.removeEventListener('pointerdown', follow);
      window.removeEventListener('pointermove', follow);
    };
  }, []);

  useFrame(({ camera, size }, dt) => {
    if (!target.current) return;
    eyes.current.getWorldPosition(center).project(camera);
    const dx = target.current.x - size.left - (center.x + 1) * size.width / 2;
    const dy = size.top + (1 - center.y) * size.height / 2 - target.current.y;
    // Constrain the shared gaze to the smaller socket, including the pupil radius.
    const distance = Math.max(32, Math.hypot(dx, dy));
    const gaze = pupils.current.position;
    gaze.x = THREE.MathUtils.damp(gaze.x, 3.6 * dx / distance, 14, dt);
    gaze.y = THREE.MathUtils.damp(gaze.y, 2.5 * dy / distance, 14, dt);
  });

  return (
    <group position={[-0.625*h, 0.205*h, 0.21*h]} scale={0.6*h / 1024}>
      <Art map={map} w={1024} h={1024} />
      <group ref={eyes} position={[-11.625, 192.125, -0.25]}>
        {[-41.125, 41.125].map(x => (
          <mesh key={x} position={[x, 0, -2]} raycast={noHit}>
            <circleGeometry args={[21, 32]} />
            <meshBasicMaterial color="#fff" toneMapped={false} />
          </mesh>
        ))}
        <group ref={pupils}>
          {[-41.125, 41.125].map(x => (
            <group key={x} position={[x, Math.sign(x) * 0.375, 0]}>
              <mesh raycast={noHit}>
                <circleGeometry args={[6.75, 32]} />
                <meshBasicMaterial color="#000000" toneMapped={false} />
              </mesh>
              <mesh position={[-2.6, 2.6, 0.125]} raycast={noHit}>
                <circleGeometry args={[2.2, 20]} />
                <meshBasicMaterial color="white" toneMapped={false} />
              </mesh>
            </group>
          ))}
        </group>
      </group>
    </group>
  );
}

function Tree({ maps, h }) {
  const swing = useRef(null);
  const width = 2.37, height = 3.36;
  // The drawn cord ends on the branch at (600, 594) in the original texture.
  const tieX = (600 / 1024 - 0.5) * width;
  const tieY = (0.5 - 594 / 1024) * height;
  const mouse = useMemo(() => {
    const copy = maps.mouse_hanging.clone();
    // Isolate the mouse body and its eyelet from the loose cable in the source.
    copy.repeat.set(108 / 1024, 118 / 1024);
    copy.offset.set(550 / 1024, 1 - 810 / 1024);
    copy.needsUpdate = true;
    return copy;
  }, [maps.mouse_hanging]);
  useEffect(() => () => mouse.dispose(), [mouse]);
  useFrame(({ clock }) => {
    swing.current.rotation.z = Math.sin(clock.elapsedTime * 1.7) * 0.035;
  });

  return (
    <group position={[-1.23*h, 1.256*h, 0.53*h]} scale={h}>
      <Art map={maps.tree_sketch} w={width} h={height} />
      <group ref={swing} position={[tieX, tieY, 0.003]}>
        <mesh position={[0, -0.165, 0]} raycast={noHit}>
          <planeGeometry args={[0.005, 0.34]} />
          <meshBasicMaterial color="#555" toneMapped={false} />
        </mesh>
        <Art map={mouse} at={[0, -0.478, 0.002]} w={0.24} h={0.33} />
      </group>
    </group>
  );
}

// 4K textured earth ground with subtle micro grass sprigs and contact shadows.
function EntranceGround({ maps, h, span }) {
  const gl = useThree(state => state.gl);
  const depth = 4.2 * h;

  const groundTile = useMemo(() => {
    const copy = maps.ground_floor_4k.clone();
    copy.anisotropy = Math.min(16, gl.capabilities.getMaxAnisotropy());
    copy.wrapS = copy.wrapT = THREE.RepeatWrapping;
    copy.magFilter = THREE.LinearFilter;
    copy.minFilter = THREE.LinearMipmapLinearFilter;
    copy.generateMipmaps = true;
    copy.colorSpace = THREE.SRGBColorSpace;
    const tileWorld = 1.65 * h;
    copy.repeat.set(span / tileWorld, depth / tileWorld);
    copy.needsUpdate = true;
    return copy;
  }, [maps.ground_floor_4k, gl, span, depth, h]);

  useEffect(() => () => groundTile.dispose(), [groundTile]);

  return (
    <group>
      {/* Seamless 4K earth, pebbles, and delicate micro grass ground */}
      <mesh position={[0, 0.002 * h, depth / 2]} rotation={[-half, 0, 0]} raycast={noHit}>
        <planeGeometry args={[span, depth]} />
        <meshBasicMaterial map={groundTile} toneMapped={false} side={THREE.DoubleSide} />
      </mesh>

      {/* Soft contact shadows under tree trunk, cat, and planter box */}
      {[
        { pos: [-1.21 * h, 0.004 * h, 0.53 * h], size: [0.95 * h, 0.42 * h] },
        { pos: [-0.625 * h, 0.004 * h, 0.21 * h], size: [0.38 * h, 0.20 * h] },
        { pos: [1.06 * h, 0.004 * h, 0.14 * h], size: [1.28 * h, 0.30 * h] },
      ].map((shadow, idx) => (
        <mesh key={idx} position={shadow.pos} rotation={[-half, 0, 0]} raycast={noHit}>
          <planeGeometry args={shadow.size} />
          <meshBasicMaterial map={maps.ground_shadow} transparent depthWrite={false}
            opacity={0.78} toneMapped={false} side={THREE.DoubleSide} />
        </mesh>
      ))}
    </group>
  );
}

function Leaf({ side, maps, w, h, motion }) {
  const sign = side === 'left' ? -1 : 1;
  const hinge = useRef(null), paint = useRef(null), handle = useRef(null);
  useFrame(() => {
    hinge.current.rotation.y = sign * motion.current.angle;
    paint.current.opacity = handle.current.opacity = motion.current.color;
  }, -0.5);
  return (
    <group ref={hinge} position={[sign * w, h / 2, 0]}>
      <group position={[-sign * w / 2, 0, 0]}>
        <mesh raycast={noHit}>
          <boxGeometry args={[w, h, h * 0.016]} />
          <meshBasicMaterial color="#d4c2a7" toneMapped={false} />
        </mesh>
        {/* Handles have the same canvas size as the doors, including padding. */}
        {['door', 'handle'].map((part, i) => (
          <group key={part} position={[0, 0, h * (0.01 + i * 0.004)]}>
            <Art map={maps[part + '_' + side + '_sketch']} w={w} h={h} />
            <Art map={maps[part + '_' + side + '_painted']} at={[0, 0, h * 0.002]}
              w={w} h={h} overlay materialRef={i ? handle : paint} />
          </group>
        ))}
      </group>
    </group>
  );
}

export default function EntranceDoors({
  position = [0, 0, 22], onComplete, corridorHeight = 8, corridorWidth = 15,
}) {
  const maps = useTexture(files);
  const { gl, invalidate, camera, size } = useThree();
  useLayoutEffect(() => {
    const anisotropy = Math.min(8, gl.capabilities.getMaxAnisotropy());
    for (const texture of Object.values(maps)) {
      if (texture.colorSpace !== THREE.SRGBColorSpace || texture.anisotropy !== anisotropy) {
        texture.anisotropy = anisotropy;
        texture.magFilter = THREE.LinearFilter;
        texture.minFilter = THREE.LinearMipmapLinearFilter;
        texture.colorSpace = THREE.SRGBColorSpace;
        texture.needsUpdate = true;
      }
    }
  }, [gl, maps]);
  const [hover, setHover] = useState(false);
  const [peek, setPeek] = useState(false);
  const [finished, setFinished] = useState(false);
  const root = useRef(null), avatar = useRef(null), windowHand = useRef(null);
  const motion = useRef({ angle: 0, color: 0, active: false, done: false, time: 0,
    start: new THREE.Vector3(), target: new THREE.Vector3() });

  // All facade measurements are relative to the height of one leaf.
  const h = Math.min(corridorHeight * 0.52, corridorWidth * 0.32);
  const w = h * 332 / 848;
  const span = Math.max(corridorWidth, 9 * h);
  const floor = -2; // Match the corridor floor so it cannot obscure the artwork.
  const [x, y, z] = position;

  const windowClipPlanes = useMemo(() => {
    const winX = x + 1.06 * h;
    const winY = y + floor + 0.71 * h;
    const halfPane = 0.285 * h;
    return [
      new THREE.Plane(new THREE.Vector3(1, 0, 0), -(winX - halfPane)),
      new THREE.Plane(new THREE.Vector3(-1, 0, 0), winX + halfPane),
      new THREE.Plane(new THREE.Vector3(0, 1, 0), -(winY - halfPane)),
      new THREE.Plane(new THREE.Vector3(0, -1, 0), winY + halfPane),
    ];
  }, [x, y, floor, h]);

  const winAvatar = useMemo(() => {
    const bodyH = 0.48 * h;
    const bodyW = bodyH * (690 / 768);
    const handSize = bodyH * (468 / 768);
    const bodyY = -0.055 * h;
    const handX = (617 / 690 - 0.5) * bodyW;
    const handY = bodyY + (0.5 - 468 / 768) * bodyH;
    return { bodyW, bodyH, bodyY, handSize, handX, handY };
  }, [h]);

  useLayoutEffect(() => {
    if (motion.current.active || motion.current.done) return;
    // Fit the doorway vertically and leave room for the tree and window on narrower screens.
    const aspect = size.width / size.height;
    const viewHeight = h * Math.max(2.74, Math.min(4, 5.1 / aspect));
    const distance = viewHeight / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)));
    camera.position.set(x, y + floor + 0.76 * h, z + distance);
    invalidate();
  }, [camera, size.width, size.height, h, floor, x, y, z, invalidate]);

  const art = (key, x, y, z, width, height) => (
    <Art map={maps[key]} at={[x*h, y*h, z*h]} w={width*h} h={height*h} />
  );

  useCursor(hover && !finished, 'pointer', '', gl.domElement);

  function enter(event) {
    event.stopPropagation();
    const m = motion.current;
    if (m.active || m.done) return;
    m.active = true;
    setHover(false);
    invalidate();
  }

  useFrame(({ camera, clock }, dt) => {
    const m = motion.current;
    if (m.done) return;
    const clampedDt = Math.min(dt, 0.05);
    if (avatar.current) {
      if (peek) {
        avatar.current.position.x = THREE.MathUtils.damp(
          avatar.current.position.x, 0.02 * h, 8, clampedDt);
        if (windowHand.current) {
          windowHand.current.rotation.z = Math.sin(clock.elapsedTime * 5.0) * 0.22;
        }
        invalidate();
      } else {
        avatar.current.position.x = 0.28 * h;
        if (windowHand.current) {
          windowHand.current.rotation.z = 0;
        }
      }
    }
    m.color = THREE.MathUtils.damp(m.color, hover || m.active ? 1 : 0, 8, clampedDt);
    if (!m.active) return;
    if (m.time === 0) {
      m.start.copy(camera.position);
      root.current.localToWorld(m.target.set(0, -floor, -0.65*h));
      if (camera.parent) camera.parent.worldToLocal(m.target);
    }
    m.time += Math.min(dt, 0.1);
    m.angle = half * smooth(unit(m.time / 1.05));
    const travel = unit((m.time - 0.55) / 1.65);
    camera.position.lerpVectors(m.start, m.target, smooth(travel));
    invalidate();
    if (travel >= 1) {
      m.done = true;
      setFinished(true);
      onComplete?.();
    }
  }, -1);

  if (finished) return null;
  return (
    <group position={position}>
      <group ref={root} position={[0, floor, 0]}>
        <BrickWall map={maps.bricks} width={span} height={Math.max(corridorHeight, h*3)}
          opening={2*w} top={h} />
        <EntranceGround maps={maps} h={h} span={span} />
        <Art map={maps['stone-path']} at={[0, 0.006*h, 1.6*h]} rotation={[-half,0,0]}
          w={0.95*h} h={3.2*h} />
        <Art map={maps.frame} at={[0, h * 0.517, h * 0.037]}
          w={h * 718 / 848} h={h * 877 / 848} />
        <SignSystem beam={maps.belka} board={maps.sign} h={h} />
        <Tree maps={maps} h={h} />
        <WatchingCat map={maps.cat_front_body} h={h} />
        <group position={[1.06*h, 0.71*h, 0.015*h]}
          onPointerOver={(e) => { e.stopPropagation(); setPeek(true); invalidate(); }}
          onPointerOut={(e) => { e.stopPropagation(); setPeek(false); invalidate(); }}>
          {art('window_bg', 0, 0, 0, 0.61, 0.61)}
          <group ref={avatar} position={[0.28*h, 0, 0]} visible={peek}>
            <mesh
              ref={windowHand}
              position={[winAvatar.handX, winAvatar.handY, 0.004*h]}
              renderOrder={1}
              raycast={noHit}
            >
              <planeGeometry args={[winAvatar.handSize, winAvatar.handSize]} />
              <meshBasicMaterial
                map={maps.avatar_window_hand}
                toneMapped={false}
                transparent
                depthWrite={false}
                side={THREE.DoubleSide}
                clippingPlanes={windowClipPlanes}
              />
            </mesh>
            <mesh position={[0, winAvatar.bodyY, 0.005*h]} renderOrder={2} raycast={noHit}>
              <planeGeometry args={[winAvatar.bodyW, winAvatar.bodyH]} />
              <meshBasicMaterial
                map={maps.avatar_window_body}
                toneMapped={false}
                transparent
                depthWrite={false}
                side={THREE.DoubleSide}
                clippingPlanes={windowClipPlanes}
              />
            </mesh>
          </group>
          {art('window_sketch', 0, 0, 0.012, 0.65, 0.65)}
          <mesh position={[0,0,0.02*h]}>
            <planeGeometry args={[0.65*h, 0.65*h]} />
            <meshBasicMaterial colorWrite={false} depthWrite={false} />
          </mesh>
        </group>
        {/* Hand-drawn wall bulb between the door and the window */}
        <group position={[0.58 * h, 0.82 * h, 0.03 * h]}>
          <mesh name="entrance-bulb" raycast={noHit}>
            <planeGeometry args={[0.21 * h, 0.21 * h]} />
            <meshBasicMaterial map={maps.wall_bulb} toneMapped={false}
              transparent alphaTest={0.015} side={THREE.DoubleSide} />
          </mesh>
          <mesh name="entrance-bulb-glow" position={[0, -0.01 * h, 0.003 * h]} raycast={noHit}>
            <planeGeometry args={[0.28 * h, 0.28 * h]} />
            <meshBasicMaterial map={maps.wall_bulb_lit} toneMapped={false}
              transparent opacity={0} depthWrite={false} side={THREE.DoubleSide} />
          </mesh>
        </group>
        {art('pot_with_duck', 1.06, 0.14, 0.12, 1.16, 0.58)}
        <group position={[0, 0, 0.018*h]}>
          <Leaf side="left" maps={maps} w={w} h={h} motion={motion} />
          <Leaf side="right" maps={maps} w={w} h={h} motion={motion} />
        </group>
        {/* A fixed hit area keeps the pointer stable as the doors swing. */}
        <mesh name="Enter portfolio" position={[0, h/2, 0.05*h]}
          onPointerOver={e => { e.stopPropagation(); if (!motion.current.active) setHover(true); }}
          onPointerOut={() => setHover(false)} onClick={enter}>
          <planeGeometry args={[2*w, h]} />
          <meshBasicMaterial colorWrite={false} depthWrite={false} />
        </mesh>
      </group>
    </group>
  );
}
