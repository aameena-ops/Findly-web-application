import { useEffect, useMemo, useRef, type MutableRefObject } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import {
  BackpackModel,
  HeadphonesModel,
  KeysModel,
  NotebookModel,
  useCampusModelsBundle,
  WaterBottleModel,
} from './HeroCampusModels.tsx';
import { isSoftwareWebGL } from './webglUtils.tsx';

export interface HeroCampusSceneProps {
  pointerRef: MutableRefObject<{ x: number; y: number }>;
  reducedMotion: boolean;
  isVisible: boolean;
  onContextLost: () => void;
}

function StudioEnvironment() {
  const { gl, scene } = useThree();

  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const envTarget = pmrem.fromScene(new RoomEnvironment(), 0.04);
    const previous = scene.environment;
    scene.environment = envTarget.texture;
    pmrem.dispose();

    return () => {
      scene.environment = previous;
      envTarget.dispose();
    };
  }, [gl, scene]);

  return null;
}

function ContactShadowPlane() {
  const texture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      const grad = ctx.createRadialGradient(128, 128, 10, 128, 128, 122);
      grad.addColorStop(0, 'rgba(52, 37, 54, 0.28)');
      grad.addColorStop(0.5, 'rgba(52, 37, 54, 0.12)');
      grad.addColorStop(1, 'rgba(52, 37, 54, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 256, 256);
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    return tex;
  }, []);

  useEffect(() => () => texture.dispose(), [texture]);

  return (
    <mesh position={[0, -2.18, -0.15]} rotation={[-Math.PI / 2, 0, 0]} scale={[5.6, 3.2, 1]}>
      <planeGeometry args={[1, 1]} />
      <meshBasicMaterial map={texture} transparent depthWrite={false} opacity={0.9} />
    </mesh>
  );
}

function CampusComposition({
  pointerRef,
  reducedMotion,
  isVisible,
}: {
  pointerRef: MutableRefObject<{ x: number; y: number }>;
  reducedMotion: boolean;
  isVisible: boolean;
}) {
  const bundle = useCampusModelsBundle();
  const { camera, invalidate, size } = useThree();

  const rootRef = useRef<THREE.Group>(null);
  const backpackRef = useRef<THREE.Group>(null);
  const notebookRef = useRef<THREE.Group>(null);
  const bottleRef = useRef<THREE.Group>(null);
  const headphonesRef = useRef<THREE.Group>(null);
  const keysRef = useRef<THREE.Group>(null);
  const pebble1Ref = useRef<THREE.Mesh>(null);
  const pebble2Ref = useRef<THREE.Mesh>(null);
  const pebble3Ref = useRef<THREE.Mesh>(null);
  const ringRef = useRef<THREE.Mesh>(null);

  const timeRef = useRef(0);
  const responsiveScale = useMemo(() => {
    const aspect = size.width / Math.max(1, size.height);
    return aspect < 1.1 ? 0.88 : 1.0;
  }, [size.width, size.height]);

  useEffect(() => {
    invalidate();
  }, [reducedMotion, isVisible, responsiveScale, invalidate]);

  useFrame((_, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const animateFloat = !reducedMotion && isVisible;
    if (animateFloat) {
      timeRef.current += delta;
    }
    const t = timeRef.current;

    const targetCamX = animateFloat ? pointerRef.current.x * 0.52 : 0;
    const targetCamY = animateFloat ? 0.28 + pointerRef.current.y * 0.32 : 0.28;
    camera.position.x = animateFloat
      ? THREE.MathUtils.damp(camera.position.x, targetCamX, 4.2, delta)
      : targetCamX;
    camera.position.y = animateFloat
      ? THREE.MathUtils.damp(camera.position.y, targetCamY, 4.2, delta)
      : targetCamY;
    camera.lookAt(0, -0.05, 0);

    if (rootRef.current) {
      const targetRotY = animateFloat ? pointerRef.current.x * 0.16 : 0;
      const targetRotX = animateFloat ? -pointerRef.current.y * 0.08 : 0;
      rootRef.current.rotation.y = animateFloat
        ? THREE.MathUtils.damp(rootRef.current.rotation.y, targetRotY, 4.0, delta)
        : targetRotY;
      rootRef.current.rotation.x = animateFloat
        ? THREE.MathUtils.damp(rootRef.current.rotation.x, targetRotX, 4.0, delta)
        : targetRotX;
    }

    if (backpackRef.current) {
      backpackRef.current.position.y = 0.08 + Math.sin(t * 0.9) * 0.09;
      backpackRef.current.rotation.y = -0.34 + Math.sin(t * 0.45) * 0.08;
      backpackRef.current.rotation.z = 0.04 + Math.cos(t * 0.6) * 0.025;
    }

    if (notebookRef.current) {
      notebookRef.current.position.y = -0.92 + Math.sin(t * 1.15 + 1.3) * 0.11;
      notebookRef.current.rotation.y = 0.42 + Math.sin(t * 0.5 + 0.8) * 0.1;
      notebookRef.current.rotation.z = -0.22 + Math.cos(t * 0.72) * 0.03;
    }

    if (bottleRef.current) {
      bottleRef.current.position.y = -0.04 + Math.sin(t * 1.0 + 2.4) * 0.11;
      bottleRef.current.rotation.y = -0.46 + t * (animateFloat ? 0.18 : 0);
      bottleRef.current.rotation.z = -0.13 + Math.sin(t * 0.75 + 1.1) * 0.032;
    }

    if (headphonesRef.current) {
      headphonesRef.current.position.y = 1.28 + Math.sin(t * 1.22 + 0.6) * 0.08;
      headphonesRef.current.rotation.y = 0.34 + Math.sin(t * 0.55 + 2.1) * 0.11;
      headphonesRef.current.rotation.z = 0.22 + Math.cos(t * 0.65) * 0.038;
    }

    if (keysRef.current) {
      keysRef.current.position.y = -0.96 + Math.sin(t * 1.35 + 3.1) * 0.12;
      keysRef.current.rotation.y = 0.28 + Math.sin(t * 0.62 + 0.4) * 0.18;
      keysRef.current.rotation.z = 0.18 + Math.sin(t * 0.9 + 1.5) * 0.06;
    }

    if (pebble1Ref.current) {
      pebble1Ref.current.position.y = 1.34 + Math.sin(t * 1.4 + 0.4) * 0.09;
    }
    if (pebble2Ref.current) {
      pebble2Ref.current.position.y = -0.1 + Math.sin(t * 1.1 + 2.2) * 0.11;
    }
    if (pebble3Ref.current) {
      pebble3Ref.current.position.y = -1.48 + Math.sin(t * 1.25 + 4.1) * 0.07;
    }
    if (ringRef.current) {
      ringRef.current.rotation.z = t * (animateFloat ? 0.22 : 0) + 0.4;
      ringRef.current.position.y = 1.15 + Math.cos(t * 0.95) * 0.07;
    }
  });

  return (
    <>
      <StudioEnvironment />
      <fog attach="fog" args={['#F3E6D4', 11, 20]} />

      {/* Coordinated warm/cool Retro Pop studio three-point lighting rig */}
      <hemisphereLight args={['#F8F3FF', '#DFCBB5', 1.08]} />
      <directionalLight
        position={[4.6, 6.4, 5.6]}
        intensity={2.35}
        color="#FFF3DE"
        castShadow={!isSoftwareWebGL()}
        shadow-mapSize={[1024, 1024]}
        shadow-camera-near={1}
        shadow-camera-far={18}
        shadow-camera-left={-4.2}
        shadow-camera-right={4.2}
        shadow-camera-top={4.2}
        shadow-camera-bottom={-4.2}
        shadow-bias={-0.0004}
        shadow-normalBias={0.024}
        shadow-radius={5}
      />
      <directionalLight position={[-4.6, 3.1, 3.8]} intensity={0.68} color="#F3F0FA" />
      <directionalLight position={[0.6, 4.3, -5.2]} intensity={1.25} color="#FFE6D8" />

      <group ref={rootRef} scale={responsiveScale}>
        {/* Backpack — hero centerpiece slightly left-back */}
        <group
          ref={backpackRef}
          position={[-0.65, 0.08, -0.2]}
          rotation={[0.06, -0.34, 0.04]}
          scale={1.06}
        >
          <BackpackModel bundle={bundle} />
        </group>

        {/* Headphones — floating gently upper-right */}
        <group
          ref={headphonesRef}
          position={[0.72, 1.28, 0.16]}
          rotation={[-0.14, 0.34, 0.22]}
          scale={0.78}
        >
          <HeadphonesModel bundle={bundle} />
        </group>

        {/* Water Bottle — tall vertical balance right-mid */}
        <group
          ref={bottleRef}
          position={[1.76, -0.04, -0.34]}
          rotation={[0.08, -0.46, -0.13]}
          scale={0.94}
        >
          <WaterBottleModel bundle={bundle} />
        </group>

        {/* Notebook — angled foreground right */}
        <group
          ref={notebookRef}
          position={[0.88, -0.92, 0.48]}
          rotation={[-0.36, 0.42, -0.22]}
          scale={0.76}
        >
          <NotebookModel bundle={bundle} />
        </group>

        {/* Keys & Leather Fob — playful foreground left */}
        <group
          ref={keysRef}
          position={[-1.48, -0.96, 0.62]}
          rotation={[0.16, 0.28, 0.18]}
          scale={0.98}
        >
          <KeysModel bundle={bundle} />
        </group>

        {/* Subtle matte clay studio pebbles & Grape ring accent */}
        <mesh
          ref={pebble1Ref}
          geometry={bundle.geos.pebble}
          material={bundle.mats.vanillaClay}
          position={[-1.72, 1.34, -0.45]}
          scale={0.9}
        />
        <mesh
          ref={pebble2Ref}
          geometry={bundle.geos.pebble}
          material={bundle.mats.peachClay}
          position={[2.18, -0.1, -0.22]}
          scale={0.62}
        />
        <mesh
          ref={pebble3Ref}
          geometry={bundle.geos.pebble}
          material={bundle.mats.pinkClay}
          position={[-0.22, -1.48, 0.12]}
          scale={0.72}
        />
        <mesh
          ref={ringRef}
          geometry={bundle.geos.ringDecor}
          material={bundle.mats.lavenderClay}
          position={[-1.82, 0.28, -0.78]}
          rotation={[0.5, 0.3, 0.4]}
          scale={0.85}
        />
      </group>

      {/* Soft grounded studio shadow plane */}
      <ContactShadowPlane />
    </>
  );
}

export default function HeroCampusScene({
  pointerRef,
  reducedMotion,
  isVisible,
  onContextLost,
}: HeroCampusSceneProps) {
  const shouldAnimate = !reducedMotion && isVisible;
  const softwareGl = isSoftwareWebGL();

  return (
    <Canvas
      shadows={!softwareGl}
      dpr={softwareGl ? 1 : [1, 2]}
      frameloop={shouldAnimate ? 'always' : 'demand'}
      camera={{ position: [0, 0.28, 7.25], fov: 36, near: 0.1, far: 40 }}
      gl={{
        antialias: !softwareGl,
        alpha: true,
        powerPreference: 'high-performance',
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.06,
      }}
      onCreated={({ gl }) => {
        gl.outputColorSpace = THREE.SRGBColorSpace;
        gl.shadowMap.type = THREE.PCFSoftShadowMap;
        const canvas = gl.domElement;
        canvas.style.pointerEvents = 'none';
        const handleLost = (e: Event) => {
          e.preventDefault();
          onContextLost();
        };
        canvas.addEventListener('webglcontextlost', handleLost, false);
      }}
      className="w-full h-full pointer-events-none"
      aria-label="Interactive 3D illustration of a backpack, notebook, water bottle, keys, and headphones"
    >
      <CampusComposition
        pointerRef={pointerRef}
        reducedMotion={reducedMotion}
        isVisible={isVisible}
      />
    </Canvas>
  );
}
