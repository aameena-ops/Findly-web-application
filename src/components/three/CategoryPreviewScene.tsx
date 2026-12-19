import { useEffect, useMemo, useRef, useState, type MutableRefObject } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { CategoryModelSwitch, useExtendedCategoryBundle } from './CategoryItemModels.tsx';
import { isSoftwareWebGL } from './webglUtils.tsx';

export interface CategoryPreviewSceneProps {
  category: string;
  pointerRef: MutableRefObject<{ x: number; y: number }>;
  reducedMotion: boolean;
  isVisible: boolean;
  onContextLost: () => void;
}

function PreviewStudioEnv() {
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

function PreviewContactShadow() {
  const texture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      const grad = ctx.createRadialGradient(128, 128, 8, 128, 128, 120);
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
    <mesh position={[0, -1.42, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[3.4, 2.3, 1]}>
      <planeGeometry args={[1, 1]} />
      <meshBasicMaterial map={texture} transparent depthWrite={false} opacity={0.92} />
    </mesh>
  );
}

function AnimatedCategoryObject({
  category,
  pointerRef,
  reducedMotion,
  isVisible,
}: {
  category: string;
  pointerRef: MutableRefObject<{ x: number; y: number }>;
  reducedMotion: boolean;
  isVisible: boolean;
}) {
  const bundle = useExtendedCategoryBundle();
  const { invalidate } = useThree();

  const [displayedCategory, setDisplayedCategory] = useState(category);
  const targetCategoryRef = useRef(category);
  const displayedCategoryRef = useRef(category);
  const phaseRef = useRef<'idle' | 'out' | 'in'>('idle');
  const scaleRef = useRef(1);
  const swapSpinRef = useRef(0);
  const timeRef = useRef(0);

  const stageRef = useRef<THREE.Group>(null);
  const floatRef = useRef<THREE.Group>(null);

  useEffect(() => {
    targetCategoryRef.current = category;
    if (reducedMotion || !isVisible) {
      displayedCategoryRef.current = category;
      setDisplayedCategory(category);
      scaleRef.current = 1;
      swapSpinRef.current = 0;
      phaseRef.current = 'idle';
      invalidate();
      return;
    }

    if (category !== displayedCategoryRef.current) {
      phaseRef.current = 'out';
    }
  }, [category, reducedMotion, isVisible, invalidate]);

  useEffect(() => {
    invalidate();
  }, [displayedCategory, reducedMotion, isVisible, invalidate]);

  useFrame((_, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const animate = !reducedMotion && isVisible;
    if (animate) {
      timeRef.current += delta;
    }
    const t = timeRef.current;

    if (animate) {
      if (phaseRef.current === 'out') {
        scaleRef.current = THREE.MathUtils.damp(scaleRef.current, 0.08, 16, delta);
        swapSpinRef.current = THREE.MathUtils.damp(swapSpinRef.current, 0.55, 14, delta);
        if (scaleRef.current < 0.16) {
          const next = targetCategoryRef.current;
          displayedCategoryRef.current = next;
          setDisplayedCategory(next);
          swapSpinRef.current = -0.55;
          phaseRef.current = 'in';
        }
      } else if (phaseRef.current === 'in') {
        scaleRef.current = THREE.MathUtils.damp(scaleRef.current, 1.0, 9.5, delta);
        swapSpinRef.current = THREE.MathUtils.damp(swapSpinRef.current, 0, 9.5, delta);
        if (Math.abs(scaleRef.current - 1.0) < 0.008 && Math.abs(swapSpinRef.current) < 0.008) {
          scaleRef.current = 1.0;
          swapSpinRef.current = 0;
          phaseRef.current = 'idle';
        }
      }
    }

    if (stageRef.current) {
      const targetRotY = animate ? pointerRef.current.x * 0.42 : 0;
      const targetRotX = animate ? -pointerRef.current.y * 0.2 : 0;
      stageRef.current.rotation.y = animate
        ? THREE.MathUtils.damp(stageRef.current.rotation.y, targetRotY, 5.2, delta)
        : 0;
      stageRef.current.rotation.x = animate
        ? THREE.MathUtils.damp(stageRef.current.rotation.x, targetRotX, 5.2, delta)
        : 0;
    }

    if (floatRef.current) {
      const s = scaleRef.current;
      floatRef.current.scale.set(s, s, s);
      floatRef.current.position.y = animate ? Math.sin(t * 1.15) * 0.09 : 0;
      floatRef.current.rotation.y = (animate ? -0.34 + Math.sin(t * 0.55) * 0.18 : -0.34) + swapSpinRef.current;
      floatRef.current.rotation.z = animate ? Math.cos(t * 0.72) * 0.032 : 0;
    }
  });

  return (
    <>
      <PreviewStudioEnv />

      {/* Coordinated warm/cool Retro Pop studio three-point lighting rig */}
      <hemisphereLight args={['#F8F3FF', '#DFCBB5', 1.08]} />
      <directionalLight
        position={[4.2, 5.8, 5.2]}
        intensity={2.35}
        color="#FFF3DE"
        castShadow={!isSoftwareWebGL()}
        shadow-mapSize={[512, 512]}
        shadow-camera-near={1}
        shadow-camera-far={16}
        shadow-camera-left={-3}
        shadow-camera-right={3}
        shadow-camera-top={3}
        shadow-camera-bottom={-3}
        shadow-bias={-0.0004}
        shadow-normalBias={0.024}
        shadow-radius={5}
      />
      <directionalLight position={[-4.2, 2.9, 3.6]} intensity={0.68} color="#F3F0FA" />
      <directionalLight position={[0.4, 3.8, -4.8]} intensity={1.25} color="#FFE6D8" />

      <group ref={stageRef}>
        <group ref={floatRef}>
          <CategoryModelSwitch category={displayedCategory} bundle={bundle} />
        </group>
      </group>

      <PreviewContactShadow />
    </>
  );
}

export default function CategoryPreviewScene({
  category,
  pointerRef,
  reducedMotion,
  isVisible,
  onContextLost,
}: CategoryPreviewSceneProps) {
  const shouldAnimate = !reducedMotion && isVisible;
  const softwareGl = isSoftwareWebGL();

  return (
    <Canvas
      shadows={!softwareGl}
      dpr={softwareGl ? 1 : [1, 2]}
      frameloop={shouldAnimate ? 'always' : 'demand'}
      camera={{ position: [0, 0.22, 5.25], fov: 36, near: 0.1, far: 30 }}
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
      aria-label={`Interactive 3D preview for ${category}`}
    >
      <AnimatedCategoryObject
        category={category}
        pointerRef={pointerRef}
        reducedMotion={reducedMotion}
        isVisible={isVisible}
      />
    </Canvas>
  );
}
