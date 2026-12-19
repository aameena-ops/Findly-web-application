import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

const PALETTE = {
  cream: '#F3E6D4',
  creamSoft: '#FAF3E9',
  white: '#FFFFFF',
  plum: '#342536',
  plumSoft: '#4D3950',
  coral: '#E65B4F',
  coralDeep: '#C94439',
  mustard: '#E7B33F',
  mustardWarm: '#CFA02E',
  grape: '#79518F',
  grapeSoft: '#A586B7',
  grapeDeep: '#5C3B6E',
  rose: '#D98288',
  roseDeep: '#BF676E',
} as const;

function createClayGrainTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const img = ctx.createImageData(128, 128);
    let seed = 4219;
    const nextRand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    for (let i = 0; i < img.data.length; i += 4) {
      const grain = 112 + Math.floor(nextRand() * 34);
      img.data[i] = grain;
      img.data[i + 1] = grain;
      img.data[i + 2] = grain;
      img.data[i + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }
  const tex = new THREE.CanvasTexture(canvas);
  // Linear bump/data texture must remain NoColorSpace
  tex.colorSpace = THREE.NoColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2.5, 2.5);
  tex.needsUpdate = true;
  return tex;
}

function createRuledPagesTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#FAF3E9';
    ctx.fillRect(0, 0, 256, 256);
    for (let y = 8; y < 256; y += 9) {
      ctx.fillStyle = y % 18 === 8 ? '#DECDB8' : '#E9DACA';
      ctx.fillRect(0, y, 256, 2);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

function createCoverLabelTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#FAF3E9';
    ctx.fillRect(0, 0, 256, 128);
    ctx.strokeStyle = '#342536';
    ctx.lineWidth = 4;
    ctx.strokeRect(10, 10, 236, 108);
    ctx.fillStyle = '#E65B4F';
    ctx.fillRect(28, 36, 68, 9);
    ctx.fillStyle = '#E7B33F';
    ctx.beginPath();
    ctx.arc(212, 40, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#342536';
    ctx.fillRect(28, 62, 196, 6);
    ctx.fillStyle = '#79518F';
    ctx.fillRect(28, 82, 138, 6);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

function useClayMaterials() {
  const clayGrain = useMemo(() => createClayGrainTexture(), []);
  const pagesTexture = useMemo(() => createRuledPagesTexture(), []);
  const labelTexture = useMemo(() => createCoverLabelTexture(), []);

  const mats = useMemo(() => {
    const sheenColor = new THREE.Color('#FFF4E8');
    const makeClay = (color: string, roughness = 0.72, bumpScale = 0.009, sheen = 0.28) =>
      new THREE.MeshPhysicalMaterial({
        color,
        roughness,
        metalness: 0.02,
        sheen,
        sheenRoughness: 0.75,
        sheenColor,
        bumpMap: clayGrain,
        bumpScale,
      });

    return {
      peachClay: makeClay(PALETTE.rose, 0.72, 0.01),
      peachDeep: makeClay(PALETTE.roseDeep, 0.76, 0.011),
      pinkClay: makeClay(PALETTE.coral, 0.66, 0.009, 0.3),
      pinkDeep: makeClay(PALETTE.coralDeep, 0.74, 0.011, 0.22),
      lavenderClay: makeClay(PALETTE.grape, 0.7, 0.01, 0.28),
      lavenderSoft: makeClay(PALETTE.grapeSoft, 0.76, 0.008, 0.24),
      lavenderDeep: makeClay(PALETTE.grapeDeep, 0.74, 0.01, 0.22),
      vanillaClay: makeClay(PALETTE.mustard, 0.56, 0.007, 0.26),
      mustardDeep: makeClay(PALETTE.mustardWarm, 0.62, 0.008, 0.22),
      espressoClay: makeClay(PALETTE.plum, 0.58, 0.008, 0.24),
      espressoSoft: makeClay(PALETTE.plumSoft, 0.68, 0.009, 0.22),
      linenClay: makeClay(PALETTE.cream, 0.8, 0.011, 0.32),
      creamClay: makeClay(PALETTE.creamSoft, 0.76, 0.01, 0.32),
      stoneClay: makeClay(PALETTE.grape, 0.74, 0.01, 0.24),
      stoneLight: makeClay(PALETTE.cream, 0.76, 0.01, 0.24),
      siennaClay: makeClay(PALETTE.coral, 0.66, 0.009, 0.28),
      siennaLight: makeClay(PALETTE.rose, 0.7, 0.009, 0.26),
      siennaDeep: makeClay(PALETTE.grapeDeep, 0.74, 0.01, 0.22),
      bottleFinish: new THREE.MeshPhysicalMaterial({
        color: PALETTE.creamSoft,
        roughness: 0.28,
        metalness: 0.03,
        clearcoat: 0.56,
        clearcoatRoughness: 0.24,
      }),
      whiteAccent: new THREE.MeshPhysicalMaterial({
        color: PALETTE.white,
        roughness: 0.48,
        metalness: 0.02,
        clearcoat: 0.16,
        clearcoatRoughness: 0.4,
      }),
      brass: new THREE.MeshStandardMaterial({
        color: PALETTE.mustard,
        roughness: 0.22,
        metalness: 0.78,
      }),
      brassWarm: new THREE.MeshStandardMaterial({
        color: PALETTE.mustardWarm,
        roughness: 0.28,
        metalness: 0.72,
      }),
      pages: new THREE.MeshStandardMaterial({
        map: pagesTexture,
        roughness: 0.92,
        metalness: 0,
      }),
      coverLabel: new THREE.MeshStandardMaterial({
        map: labelTexture,
        roughness: 0.86,
        metalness: 0,
      }),
    };
  }, [clayGrain, pagesTexture, labelTexture]);

  useEffect(() => {
    return () => {
      Object.values(mats).forEach((m) => m.dispose());
      clayGrain.dispose();
      pagesTexture.dispose();
      labelTexture.dispose();
    };
  }, [mats, clayGrain, pagesTexture, labelTexture]);

  return mats;
}

export function useCampusModelsBundle() {
  const mats = useClayMaterials();

  const geos = useMemo(() => {
    const bpBody = new RoundedBoxGeometry(1.42, 1.72, 0.78, 5, 0.28);
    const bpTopFlap = new RoundedBoxGeometry(1.36, 0.66, 0.74, 4, 0.26);
    const bpPocket = new RoundedBoxGeometry(1.02, 0.68, 0.26, 4, 0.14);
    const bpPatch = new RoundedBoxGeometry(0.42, 0.22, 0.06, 2, 0.04);
    const bpHandle = new THREE.TorusGeometry(0.24, 0.065, 14, 28, Math.PI);
    const bpStrap = new RoundedBoxGeometry(0.18, 1.18, 0.09, 3, 0.04);
    const bpSidePocket = new THREE.CylinderGeometry(0.21, 0.19, 0.56, 20, 1, false, 0, Math.PI);
    const bpZipBar = new THREE.CapsuleGeometry(0.025, 0.72, 6, 12);
    const bpZipPull = new RoundedBoxGeometry(0.06, 0.15, 0.03, 2, 0.015);
    const bpStud = new THREE.CylinderGeometry(0.032, 0.032, 0.03, 14);
    const bpBase = new RoundedBoxGeometry(1.32, 0.16, 0.74, 3, 0.06);

    const nbCover = new RoundedBoxGeometry(1.18, 1.52, 0.065, 3, 0.03);
    const nbPages = new RoundedBoxGeometry(1.1, 1.44, 0.22, 2, 0.02);
    const nbSpine = new THREE.CylinderGeometry(0.175, 0.175, 1.52, 20, 1, false, 0, Math.PI);
    const nbBand = new RoundedBoxGeometry(0.11, 1.55, 0.37, 2, 0.025);
    const nbLabel = new RoundedBoxGeometry(0.66, 0.34, 0.018, 2, 0.01);
    const ribbonShape = new THREE.Shape();
    ribbonShape.moveTo(-0.055, 0);
    ribbonShape.lineTo(0.055, 0);
    ribbonShape.lineTo(0.055, -0.34);
    ribbonShape.lineTo(0, -0.25);
    ribbonShape.lineTo(-0.055, -0.34);
    ribbonShape.closePath();
    const nbRibbon = new THREE.ExtrudeGeometry(ribbonShape, {
      depth: 0.016,
      bevelEnabled: true,
      bevelThickness: 0.004,
      bevelSize: 0.004,
      bevelSegments: 2,
    });

    const bottleProfile: THREE.Vector2[] = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.28, 0.0),
      new THREE.Vector2(0.35, 0.05),
      new THREE.Vector2(0.36, 0.16),
      new THREE.Vector2(0.36, 1.06),
      new THREE.Vector2(0.34, 1.24),
      new THREE.Vector2(0.27, 1.38),
      new THREE.Vector2(0.23, 1.44),
      new THREE.Vector2(0.23, 1.52),
      new THREE.Vector2(0.18, 1.54),
      new THREE.Vector2(0.0, 1.54),
    ];
    const btlBody = new THREE.LatheGeometry(bottleProfile, 32);
    const btlSleeve = new THREE.CylinderGeometry(0.368, 0.368, 0.52, 32);
    const btlBase = new THREE.CylinderGeometry(0.367, 0.355, 0.22, 32);
    const btlCollar = new THREE.CylinderGeometry(0.24, 0.24, 0.1, 28);
    const btlCap = new THREE.CylinderGeometry(0.235, 0.245, 0.22, 28);
    const btlLoop = new THREE.TorusGeometry(0.15, 0.036, 12, 24, Math.PI);

    const hpBand = new THREE.TorusGeometry(0.68, 0.088, 18, 40, Math.PI);
    const hpCushion = new THREE.TorusGeometry(0.605, 0.058, 14, 32, Math.PI * 0.72);
    const hpCup = new THREE.CylinderGeometry(0.29, 0.26, 0.22, 28);
    const hpPad = new THREE.TorusGeometry(0.22, 0.082, 16, 28);
    const hpInnerRing = new THREE.CylinderGeometry(0.18, 0.18, 0.05, 24);
    const hpYoke = new THREE.CylinderGeometry(0.042, 0.042, 0.3, 14);
    const hpCap = new THREE.CylinderGeometry(0.19, 0.21, 0.06, 24);

    const keyRing = new THREE.TorusGeometry(0.25, 0.034, 14, 32);
    const keyShape = new THREE.Shape();
    keyShape.moveTo(0, 0.16);
    keyShape.absarc(0, 0.16, 0.16, 0, Math.PI * 2, false);
    const keyHole = new THREE.Path();
    keyHole.absarc(0, 0.18, 0.055, 0, Math.PI * 2, true);
    keyShape.holes.push(keyHole);
    const keyBladeShape = new THREE.Shape();
    keyBladeShape.moveTo(-0.045, 0.04);
    keyBladeShape.lineTo(0.045, 0.04);
    keyBladeShape.lineTo(0.045, -0.2);
    keyBladeShape.lineTo(0.11, -0.24);
    keyBladeShape.lineTo(0.055, -0.29);
    keyBladeShape.lineTo(0.125, -0.35);
    keyBladeShape.lineTo(0.06, -0.41);
    keyBladeShape.lineTo(0.11, -0.47);
    keyBladeShape.lineTo(0.045, -0.53);
    keyBladeShape.lineTo(0, -0.57);
    keyBladeShape.lineTo(-0.045, -0.53);
    keyBladeShape.closePath();
    const keyHead = new THREE.ExtrudeGeometry(keyShape, {
      depth: 0.042,
      bevelEnabled: true,
      bevelThickness: 0.012,
      bevelSize: 0.01,
      bevelSegments: 2,
    });
    const keyBlade = new THREE.ExtrudeGeometry(keyBladeShape, {
      depth: 0.036,
      bevelEnabled: true,
      bevelThickness: 0.009,
      bevelSize: 0.008,
      bevelSegments: 2,
    });
    const keyFob = new RoundedBoxGeometry(0.36, 0.68, 0.085, 4, 0.045);
    const keyFobRing = new THREE.TorusGeometry(0.058, 0.016, 10, 20);
    const miniTag = new RoundedBoxGeometry(0.24, 0.36, 0.06, 3, 0.03);

    const pebble = new THREE.SphereGeometry(0.1, 20, 16);
    const ringDecor = new THREE.TorusGeometry(0.22, 0.03, 12, 28);

    return {
      bpBody, bpTopFlap, bpPocket, bpPatch, bpHandle, bpStrap, bpSidePocket,
      bpZipBar, bpZipPull, bpStud, bpBase,
      nbCover, nbPages, nbSpine, nbBand, nbLabel, nbRibbon,
      btlBody, btlSleeve, btlBase, btlCollar, btlCap, btlLoop,
      hpBand, hpCushion, hpCup, hpPad, hpInnerRing, hpYoke, hpCap,
      keyRing, keyHead, keyBlade, keyFob, keyFobRing, miniTag,
      pebble, ringDecor,
    };
  }, []);

  useEffect(() => {
    return () => {
      Object.values(geos).forEach((g) => g.dispose());
    };
  }, [geos]);

  return { mats, geos };
}

type Bundle = ReturnType<typeof useCampusModelsBundle>;

export function BackpackModel({ bundle }: { bundle: Bundle }) {
  const { mats, geos } = bundle;
  return (
    <group>
      {/* Main rounded Coral body */}
      <mesh geometry={geos.bpBody} material={mats.pinkClay} castShadow receiveShadow />
      {/* Reinforced bottom base */}
      <mesh
        geometry={geos.bpBase}
        material={mats.pinkDeep}
        position={[0, -0.82, 0]}
        castShadow
        receiveShadow
      />
      {/* Sculpted upper Mustard hood flap */}
      <mesh
        geometry={geos.bpTopFlap}
        material={mats.vanillaClay}
        position={[0, 0.54, 0.04]}
        castShadow
        receiveShadow
      />
      {/* Front Warm Cream pocket */}
      <mesh
        geometry={geos.bpPocket}
        material={mats.linenClay}
        position={[0, -0.34, 0.36]}
        castShadow
        receiveShadow
      />
      {/* Mustard zipper rail + pull */}
      <mesh
        geometry={geos.bpZipBar}
        material={mats.brass}
        position={[0, -0.1, 0.49]}
        rotation={[0, 0, Math.PI / 2]}
        castShadow
      />
      <mesh
        geometry={geos.bpZipPull}
        material={mats.brassWarm}
        position={[0.24, -0.18, 0.505]}
        castShadow
      />
      {/* Front Plum badge patch with dual mustard studs */}
      <mesh
        geometry={geos.bpPatch}
        material={mats.espressoClay}
        position={[0, 0.34, 0.42]}
        castShadow
      />
      <mesh
        geometry={geos.bpStud}
        material={mats.brass}
        position={[-0.12, 0.34, 0.455]}
        rotation={[Math.PI / 2, 0, 0]}
      />
      <mesh
        geometry={geos.bpStud}
        material={mats.brass}
        position={[0.12, 0.34, 0.455]}
        rotation={[Math.PI / 2, 0, 0]}
      />
      {/* Top carry handle */}
      <mesh
        geometry={geos.bpHandle}
        material={mats.espressoClay}
        position={[0, 0.84, -0.04]}
        castShadow
      />
      {/* Side Dusty Rose slip pocket */}
      <mesh
        geometry={geos.bpSidePocket}
        material={mats.peachClay}
        position={[0.7, -0.32, 0]}
        rotation={[0, Math.PI / 2, 0]}
        castShadow
        receiveShadow
      />
      {/* Twin shoulder straps on back */}
      <mesh
        geometry={geos.bpStrap}
        material={mats.espressoSoft}
        position={[-0.38, 0.04, -0.43]}
        rotation={[0.04, 0, -0.06]}
        castShadow
      />
      <mesh
        geometry={geos.bpStrap}
        material={mats.espressoSoft}
        position={[0.38, 0.04, -0.43]}
        rotation={[0.04, 0, 0.06]}
        castShadow
      />
    </group>
  );
}

export function NotebookModel({ bundle }: { bundle: Bundle }) {
  const { mats, geos } = bundle;
  return (
    <group>
      {/* Front & back Grape hardcover boards */}
      <mesh
        geometry={geos.nbCover}
        material={mats.lavenderClay}
        position={[0, 0, 0.12]}
        castShadow
        receiveShadow
      />
      <mesh
        geometry={geos.nbCover}
        material={mats.lavenderClay}
        position={[0, 0, -0.12]}
        castShadow
        receiveShadow
      />
      {/* Ruled paper page block */}
      <mesh
        geometry={geos.nbPages}
        material={mats.pages}
        position={[0.03, 0, 0]}
        castShadow
        receiveShadow
      />
      {/* Curved deep Grape spine */}
      <mesh
        geometry={geos.nbSpine}
        material={mats.lavenderDeep}
        position={[-0.52, 0, 0]}
        rotation={[0, -Math.PI / 2, 0]}
        castShadow
      />
      {/* Dusty Rose elastic closure strap */}
      <mesh
        geometry={geos.nbBand}
        material={mats.peachClay}
        position={[0.32, 0, 0]}
        castShadow
      />
      {/* Embossed warm cream front cover label */}
      <mesh
        geometry={geos.nbLabel}
        material={mats.coverLabel}
        position={[-0.14, 0.2, 0.156]}
        castShadow
      />
      {/* Mustard ribbon bookmark */}
      <mesh
        geometry={geos.nbRibbon}
        material={mats.vanillaClay}
        position={[-0.12, -0.74, -0.02]}
        rotation={[0.14, 0, 0.08]}
        castShadow
      />
    </group>
  );
}

export function WaterBottleModel({ bundle }: { bundle: Bundle }) {
  const { mats, geos } = bundle;
  return (
    <group position={[0, -0.82, 0]}>
      {/* Main smooth cream body */}
      <mesh geometry={geos.btlBody} material={mats.bottleFinish} castShadow receiveShadow />
      {/* Coral grip sleeve */}
      <mesh
        geometry={geos.btlSleeve}
        material={mats.pinkClay}
        position={[0, 0.68, 0]}
        castShadow
        receiveShadow
      />
      {/* Grape silicone base bumper */}
      <mesh
        geometry={geos.btlBase}
        material={mats.lavenderClay}
        position={[0, 0.11, 0]}
        castShadow
        receiveShadow
      />
      {/* Mustard collar ring */}
      <mesh
        geometry={geos.btlCollar}
        material={mats.brass}
        position={[0, 1.48, 0]}
        castShadow
      />
      {/* Deep Plum insulated screw cap */}
      <mesh
        geometry={geos.btlCap}
        material={mats.espressoClay}
        position={[0, 1.62, 0]}
        castShadow
      />
      {/* Carry loop handle */}
      <mesh
        geometry={geos.btlLoop}
        material={mats.espressoSoft}
        position={[0, 1.72, 0]}
        castShadow
      />
    </group>
  );
}

export function HeadphonesModel({ bundle }: { bundle: Bundle }) {
  const { mats, geos } = bundle;
  return (
    <group>
      {/* Main arched Deep Plum headband */}
      <mesh geometry={geos.hpBand} material={mats.espressoClay} castShadow receiveShadow />
      {/* Soft cream inner headband cushion */}
      <mesh
        geometry={geos.hpCushion}
        material={mats.linenClay}
        position={[0, 0, 0]}
        rotation={[0, 0, Math.PI * 0.14]}
        castShadow
      />
      {/* Left slider yoke + Mustard/Plum earcup + cream cushion */}
      <group position={[-0.68, -0.14, 0]}>
        <mesh geometry={geos.hpYoke} material={mats.brass} position={[0, 0.1, 0]} castShadow />
        <group position={[0.04, -0.18, 0]} rotation={[0, 0, Math.PI / 2]}>
          <mesh geometry={geos.hpCup} material={mats.vanillaClay} castShadow receiveShadow />
          <mesh
            geometry={geos.hpCap}
            material={mats.espressoClay}
            position={[0, 0.12, 0]}
            castShadow
          />
          <mesh
            geometry={geos.hpPad}
            material={mats.creamClay}
            position={[0, -0.11, 0]}
            rotation={[Math.PI / 2, 0, 0]}
            castShadow
          />
          <mesh
            geometry={geos.hpInnerRing}
            material={mats.espressoClay}
            position={[0, -0.11, 0]}
          />
        </group>
      </group>
      {/* Right slider yoke + Mustard/Plum earcup + cream cushion */}
      <group position={[0.68, -0.14, 0]}>
        <mesh geometry={geos.hpYoke} material={mats.brass} position={[0, 0.1, 0]} castShadow />
        <group position={[-0.04, -0.18, 0]} rotation={[0, 0, -Math.PI / 2]}>
          <mesh geometry={geos.hpCup} material={mats.vanillaClay} castShadow receiveShadow />
          <mesh
            geometry={geos.hpCap}
            material={mats.espressoClay}
            position={[0, 0.12, 0]}
            castShadow
          />
          <mesh
            geometry={geos.hpPad}
            material={mats.creamClay}
            position={[0, -0.11, 0]}
            rotation={[Math.PI / 2, 0, 0]}
            castShadow
          />
          <mesh
            geometry={geos.hpInnerRing}
            material={mats.espressoClay}
            position={[0, -0.11, 0]}
          />
        </group>
      </group>
    </group>
  );
}

export function KeysModel({ bundle }: { bundle: Bundle }) {
  const { mats, geos } = bundle;
  return (
    <group>
      {/* Main Mustard split keyring */}
      <mesh geometry={geos.keyRing} material={mats.brass} castShadow />
      {/* Coral leather fob tag */}
      <group position={[-0.18, -0.5, 0.02]} rotation={[0.08, 0.18, -0.22]}>
        <mesh geometry={geos.keyFob} material={mats.pinkClay} castShadow receiveShadow />
        <mesh
          geometry={geos.keyFobRing}
          material={mats.brass}
          position={[0, 0.25, 0]}
          rotation={[0, Math.PI / 2, 0]}
        />
        <mesh
          geometry={geos.bpStud}
          material={mats.brassWarm}
          position={[0, 0.14, 0.045]}
          rotation={[Math.PI / 2, 0, 0]}
        />
      </group>
      {/* Primary mustard key */}
      <group position={[0.08, -0.28, -0.02]} rotation={[0.05, -0.12, 0.18]}>
        <mesh geometry={geos.keyHead} material={mats.brass} castShadow />
        <mesh geometry={geos.keyBlade} material={mats.brass} castShadow />
      </group>
      {/* Secondary warm mustard key */}
      <group position={[0.24, -0.22, 0.05]} rotation={[-0.08, 0.22, 0.52]} scale={0.86}>
        <mesh geometry={geos.keyHead} material={mats.brassWarm} castShadow />
        <mesh geometry={geos.keyBlade} material={mats.brassWarm} castShadow />
      </group>
      {/* Cute mini Grape access fob */}
      <group position={[-0.02, -0.36, -0.08]} rotation={[0.1, -0.2, -0.05]}>
        <mesh geometry={geos.miniTag} material={mats.lavenderClay} castShadow receiveShadow />
      </group>
    </group>
  );
}
