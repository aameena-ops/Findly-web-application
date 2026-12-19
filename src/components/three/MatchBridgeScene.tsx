import { useEffect, useMemo, useRef, type MutableRefObject } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { CategoryModelSwitch, useExtendedCategoryBundle } from './CategoryItemModels.tsx';
import { isSoftwareWebGL } from './webglUtils.tsx';

export interface MatchBridgeSceneProps {
  matchKey: string;
  lostCategory: string;
  foundCategory: string;
  confirmedPulse: number;
  pointerRef: MutableRefObject<{ x: number; y: number }>;
  reducedMotion: boolean;
  isVisible: boolean;
  onMeet?: () => void;
  onContextLost: () => void;
}

function BridgeStudioEnv() {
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

function BridgeContactShadows() {
  const texture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      const grad = ctx.createRadialGradient(128, 128, 8, 128, 128, 118);
      grad.addColorStop(0, 'rgba(52, 37, 54, 0.26)');
      grad.addColorStop(0.55, 'rgba(52, 37, 54, 0.11)');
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
    <>
      <mesh position={[-1.9, -1.24, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[2.4, 1.5, 1]}>
        <planeGeometry args={[1, 1]} />
        <meshBasicMaterial map={texture} transparent depthWrite={false} opacity={0.82} />
      </mesh>
      <mesh position={[1.9, -1.24, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[2.4, 1.5, 1]}>
        <planeGeometry args={[1, 1]} />
        <meshBasicMaterial map={texture} transparent depthWrite={false} opacity={0.82} />
      </mesh>
    </>
  );
}

const _travelPos = new THREE.Vector3();

function MatchPairStage({
  matchKey,
  lostCategory,
  foundCategory,
  confirmedPulse,
  pointerRef,
  reducedMotion,
  isVisible,
  onMeet,
}: Omit<MatchBridgeSceneProps, 'onContextLost'>) {
  const bundle = useExtendedCategoryBundle();
  const { invalidate, size } = useThree();

  const stageRef = useRef<THREE.Group>(null);
  const leftRef = useRef<THREE.Group>(null);
  const rightRef = useRef<THREE.Group>(null);
  const meetRingRef = useRef<THREE.Group>(null);
  const pulseRingRef = useRef<THREE.Mesh>(null);
  const beadRef = useRef<THREE.Mesh>(null);
  const arcRef = useRef<THREE.Mesh>(null);

  const timeRef = useRef(0);
  const slideProgressRef = useRef(reducedMotion ? 1 : 0);
  const hasMetRef = useRef(reducedMotion);
  const confirmTimerRef = useRef(0);
  const lastPulseRef = useRef(confirmedPulse);

  const responsiveScale = useMemo(() => {
    const aspect = size.width / Math.max(1, size.height);
    if (aspect < 1.35) return 0.72;
    if (aspect < 1.9) return 0.88;
    return 1.0;
  }, [size.width, size.height]);

  const bridgeGeos = useMemo(() => {
    const curve = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(-1.55, 0.16, 0.15),
      new THREE.Vector3(0, 1.08, 0.35),
      new THREE.Vector3(1.55, 0.16, 0.15),
    );
    const arcTube = new THREE.TubeGeometry(curve, 48, 0.028, 12, false);
    const bead = new THREE.SphereGeometry(0.088, 20, 16);
    const meetRing = new THREE.TorusGeometry(0.32, 0.042, 16, 36);
    const meetCore = new THREE.SphereGeometry(0.11, 20, 16);
    const pulseRing = new THREE.TorusGeometry(0.46, 0.024, 12, 36);
    return { curve, arcTube, bead, meetRing, meetCore, pulseRing };
  }, []);

  const arcMat = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: '#79518F',
        roughness: 0.34,
        metalness: 0.12,
        clearcoat: 0.35,
        clearcoatRoughness: 0.3,
        transparent: true,
        opacity: 0.86,
      }),
    [],
  );

  const pulseMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#E7B33F',
        roughness: 0.28,
        metalness: 0.56,
        transparent: true,
        opacity: 0,
      }),
    [],
  );

  useEffect(() => {
    return () => {
      bridgeGeos.arcTube.dispose();
      bridgeGeos.bead.dispose();
      bridgeGeos.meetRing.dispose();
      bridgeGeos.meetCore.dispose();
      bridgeGeos.pulseRing.dispose();
      arcMat.dispose();
      pulseMat.dispose();
    };
  }, [bridgeGeos, arcMat, pulseMat]);

  // Restart gentle slide-together animation when a new real match pair is selected
  useEffect(() => {
    if (reducedMotion) {
      slideProgressRef.current = 1;
      hasMetRef.current = true;
      onMeet?.();
      invalidate();
      return;
    }
    slideProgressRef.current = 0;
    hasMetRef.current = false;
    timeRef.current = 0;
    invalidate();
  }, [matchKey, reducedMotion, invalidate, onMeet]);

  // Trigger celebratory visual pulse when user confirms a match
  useEffect(() => {
    if (confirmedPulse !== lastPulseRef.current) {
      lastPulseRef.current = confirmedPulse;
      if (!reducedMotion) {
        confirmTimerRef.current = 1.2;
      }
      invalidate();
    }
  }, [confirmedPulse, reducedMotion, invalidate]);

  useEffect(() => {
    invalidate();
  }, [responsiveScale, isVisible, reducedMotion, invalidate]);

  useFrame((_, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const animate = !reducedMotion && isVisible;
    if (animate) {
      timeRef.current += delta;
    }
    const t = timeRef.current;

    if (animate && slideProgressRef.current < 1) {
      slideProgressRef.current = THREE.MathUtils.damp(slideProgressRef.current, 1, 2.5, delta);
      if (slideProgressRef.current > 0.96 && !hasMetRef.current) {
        hasMetRef.current = true;
        onMeet?.();
      }
      if (slideProgressRef.current > 0.995) {
        slideProgressRef.current = 1;
      }
    }

    const p = slideProgressRef.current;

    // Gentle confirm celebration bounce
    let lift = 0;
    if (animate && confirmTimerRef.current > 0) {
      confirmTimerRef.current = Math.max(0, confirmTimerRef.current - delta);
      const u = 1 - confirmTimerRef.current / 1.2;
      lift = Math.sin(u * Math.PI) * 0.22;
      if (pulseRingRef.current) {
        const s = 0.7 + u * 2.1;
        pulseRingRef.current.scale.set(s, s, s);
        pulseMat.opacity = Math.max(0, (1 - u) * 0.85);
      }
    } else {
      pulseMat.opacity = 0;
    }

    if (stageRef.current) {
      const targetRotY = animate ? pointerRef.current.x * 0.16 : 0;
      const targetRotX = animate ? -pointerRef.current.y * 0.08 : 0;
      stageRef.current.rotation.y = animate
        ? THREE.MathUtils.damp(stageRef.current.rotation.y, targetRotY, 4.5, delta)
        : 0;
      stageRef.current.rotation.x = animate
        ? THREE.MathUtils.damp(stageRef.current.rotation.x, targetRotX, 4.5, delta)
        : 0;
    }

    // Items gently glide from outer wings toward the central curved connector
    const leftX = THREE.MathUtils.lerp(-2.75, -1.68, p);
    const rightX = THREE.MathUtils.lerp(2.75, 1.68, p);

    if (leftRef.current) {
      leftRef.current.position.x = leftX;
      leftRef.current.position.y = (animate ? Math.sin(t * 1.1) * 0.08 : 0) + lift * 0.5;
      leftRef.current.rotation.y = animate ? 0.34 + Math.sin(t * 0.5) * 0.1 : 0.34;
      leftRef.current.rotation.z = animate ? Math.cos(t * 0.65) * 0.025 : 0;
    }

    if (rightRef.current) {
      rightRef.current.position.x = rightX;
      rightRef.current.position.y = (animate ? Math.sin(t * 1.1 + 1.4) * 0.08 : 0) + lift * 0.5;
      rightRef.current.rotation.y = animate ? -0.34 + Math.sin(t * 0.5 + 1.1) * 0.1 : -0.34;
      rightRef.current.rotation.z = animate ? -Math.cos(t * 0.65) * 0.025 : 0;
    }

    if (arcRef.current) {
      arcMat.opacity = 0.25 + p * 0.58;
      arcRef.current.scale.set(0.75 + p * 0.25, 0.75 + p * 0.25, 1);
    }

    if (beadRef.current) {
      const u = animate ? ((t * 0.42) % 1) : 0.5;
      bridgeGeos.curve.getPoint(u, _travelPos);
      beadRef.current.position.copy(_travelPos);
      const bs = 0.7 + p * 0.4;
      beadRef.current.scale.set(bs, bs, bs);
    }

    if (meetRingRef.current) {
      const targetScale = hasMetRef.current ? 1 : Math.max(0.01, (p - 0.5) * 2);
      const nextScale = animate
        ? THREE.MathUtils.damp(meetRingRef.current.scale.x, targetScale, 8.5, delta)
        : 1;
      const bounce = nextScale + lift * 0.9;
      meetRingRef.current.scale.set(bounce, bounce, bounce);
      meetRingRef.current.rotation.y = animate ? t * 0.45 : 0.35;
      meetRingRef.current.position.y = 0.62 + (animate ? Math.sin(t * 1.8) * 0.04 : 0) + lift * 0.6;
    }
  });

  return (
    <>
      <BridgeStudioEnv />
      <hemisphereLight args={['#F8F3FF', '#DFCBB5', 1.08]} />
      <directionalLight
        position={[4, 6, 5.5]}
        intensity={2.35}
        color="#FFF3DE"
        castShadow={!isSoftwareWebGL()}
        shadow-mapSize={[512, 512]}
        shadow-camera-near={1}
        shadow-camera-far={18}
        shadow-camera-left={-4.5}
        shadow-camera-right={4.5}
        shadow-camera-top={3.2}
        shadow-camera-bottom={-3.2}
        shadow-bias={-0.0004}
        shadow-normalBias={0.024}
      />
      <directionalLight position={[-4.5, 2.8, 3.6]} intensity={0.68} color="#F3F0FA" />
      <directionalLight position={[0.2, 3.5, -5]} intensity={1.25} color="#FFE6D8" />

      <group ref={stageRef} scale={responsiveScale}>
        {/* Left: actual Lost item category */}
        <group ref={leftRef} position={[-2.75, 0, 0]} scale={0.74}>
          <CategoryModelSwitch category={lostCategory} bundle={bundle} />
        </group>

        {/* Right: actual Found item category */}
        <group ref={rightRef} position={[2.75, 0, 0]} scale={0.74}>
          <CategoryModelSwitch category={foundCategory} bundle={bundle} />
        </group>

        {/* Curved Grape connecting arch */}
        <mesh ref={arcRef} geometry={bridgeGeos.arcTube} material={arcMat} />

        {/* Subtle traveling Coral connector bead */}
        <mesh ref={beadRef} geometry={bridgeGeos.bead} material={bundle.campus.mats.pinkClay} />

        {/* Center connecting ring revealed when items meet */}
        <group ref={meetRingRef} position={[0, 0.62, 0.35]} scale={0.01}>
          <mesh geometry={bridgeGeos.meetRing} material={bundle.campus.mats.vanillaClay} />
          <mesh geometry={bridgeGeos.meetCore} material={bundle.campus.mats.pinkClay} />
        </group>

        {/* Confirmation pulse ring */}
        <mesh
          ref={pulseRingRef}
          geometry={bridgeGeos.pulseRing}
          material={pulseMat}
          position={[0, 0.62, 0.35]}
        />
      </group>

      <BridgeContactShadows />
    </>
  );
}

export default function MatchBridgeScene({
  matchKey,
  lostCategory,
  foundCategory,
  confirmedPulse,
  pointerRef,
  reducedMotion,
  isVisible,
  onMeet,
  onContextLost,
}: MatchBridgeSceneProps) {
  const shouldAnimate = !reducedMotion && isVisible;
  const softwareGl = isSoftwareWebGL();

  return (
    <Canvas
      shadows={!softwareGl}
      dpr={softwareGl ? 1 : [1, 2]}
      frameloop={shouldAnimate ? 'always' : 'demand'}
      camera={{ position: [0, 0.42, 6.2], fov: 36, near: 0.1, far: 30 }}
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
        canvas.addEventListener(
          'webglcontextlost',
          (e) => {
            e.preventDefault();
            onContextLost();
          },
          false,
        );
      }}
      className="w-full h-full pointer-events-none"
      aria-label={`Interactive 3D match comparison connecting ${lostCategory} and ${foundCategory}`}
    >
      <MatchPairStage
        matchKey={matchKey}
        lostCategory={lostCategory}
        foundCategory={foundCategory}
        confirmedPulse={confirmedPulse}
        pointerRef={pointerRef}
        reducedMotion={reducedMotion}
        isVisible={isVisible}
        onMeet={onMeet}
      />
    </Canvas>
  );
}
