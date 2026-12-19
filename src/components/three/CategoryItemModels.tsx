import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {
  BackpackModel,
  HeadphonesModel,
  KeysModel,
  useCampusModelsBundle,
  WaterBottleModel,
} from './HeroCampusModels.tsx';

function createIdCardTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 320;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    // Card base
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, 512, 320);

    // Top Grape campus header stripe
    ctx.fillStyle = '#79518F';
    ctx.fillRect(0, 0, 512, 68);

    // Header badge mark
    ctx.fillStyle = '#E7B33F';
    ctx.fillRect(28, 20, 28, 28);
    ctx.fillStyle = '#342536';
    ctx.beginPath();
    ctx.arc(42, 34, 6, 0, Math.PI * 2);
    ctx.fill();

    // Header lines
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(72, 24, 150, 9);
    ctx.fillStyle = '#F3E6D4';
    ctx.fillRect(72, 41, 96, 6);

    // Photo frame
    ctx.fillStyle = '#F3E6D4';
    ctx.strokeStyle = '#D8C5B0';
    ctx.lineWidth = 4;
    ctx.fillRect(28, 92, 134, 160);
    ctx.strokeRect(28, 92, 134, 160);

    // Minimal portrait silhouette
    ctx.fillStyle = '#79518F';
    ctx.beginPath();
    ctx.arc(95, 148, 28, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(95, 224, 48, Math.PI, 0, false);
    ctx.fill();

    // Text bands
    ctx.fillStyle = '#342536';
    ctx.fillRect(190, 108, 232, 16);
    ctx.fillStyle = '#6A556E';
    ctx.fillRect(190, 140, 168, 10);
    ctx.fillStyle = '#D98288';
    ctx.fillRect(190, 168, 212, 8);
    ctx.fillRect(190, 188, 146, 8);

    // Barcode strip
    ctx.fillStyle = '#342536';
    const bars = [
      [190, 10], [206, 4], [216, 12], [234, 6], [246, 4],
      [256, 10], [272, 8], [286, 4], [296, 14], [316, 6],
      [328, 10], [344, 4], [354, 12], [372, 6], [384, 8], [398, 12],
    ];
    for (const [x, w] of bars) {
      ctx.fillRect(x, 222, w, 30);
    }

    // Subtle bottom Coral accent
    ctx.fillStyle = '#F3E6D4';
    ctx.fillRect(0, 294, 512, 26);
    ctx.fillStyle = '#E65B4F';
    ctx.fillRect(28, 303, 114, 8);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

export function useExtendedCategoryBundle() {
  const campus = useCampusModelsBundle();
  const idCardTexture = useMemo(() => createIdCardTexture(), []);

  const extraMats = useMemo(() => {
    return {
      idCardFace: new THREE.MeshStandardMaterial({
        map: idCardTexture,
        roughness: 0.42,
        metalness: 0.04,
      }),
      lensGlass: new THREE.MeshPhysicalMaterial({
        color: '#4F3957',
        roughness: 0.1,
        metalness: 0.12,
        transparent: true,
        opacity: 0.76,
        clearcoat: 0.94,
        clearcoatRoughness: 0.1,
      }),
      cardChip: new THREE.MeshStandardMaterial({
        color: '#E7B33F',
        roughness: 0.22,
        metalness: 0.82,
      }),
    };
  }, [idCardTexture]);

  const extraGeos = useMemo(() => {
    // Books stack
    const bookCoverLg = new RoundedBoxGeometry(1.72, 0.085, 1.24, 3, 0.025);
    const bookPagesLg = new RoundedBoxGeometry(1.62, 0.24, 1.15, 2, 0.02);
    const bookSpineLg = new RoundedBoxGeometry(0.11, 0.41, 1.24, 3, 0.04);

    const bookCoverMd = new RoundedBoxGeometry(1.48, 0.08, 1.08, 3, 0.025);
    const bookPagesMd = new RoundedBoxGeometry(1.38, 0.21, 1.0, 2, 0.02);
    const bookSpineMd = new RoundedBoxGeometry(0.1, 0.37, 1.08, 3, 0.04);

    const bookCoverSm = new RoundedBoxGeometry(1.24, 0.075, 0.92, 3, 0.025);
    const bookPagesSm = new RoundedBoxGeometry(1.16, 0.18, 0.84, 2, 0.02);
    const bookSpineSm = new RoundedBoxGeometry(0.095, 0.33, 0.92, 3, 0.04);
    const bookBand = new RoundedBoxGeometry(0.12, 0.34, 0.95, 2, 0.025);
    const bookTopLabel = new RoundedBoxGeometry(0.56, 0.02, 0.32, 2, 0.01);

    // ID Card & Lanyard
    const idBody = new RoundedBoxGeometry(1.82, 1.16, 0.06, 4, 0.045);
    const idSleeve = new RoundedBoxGeometry(1.94, 1.28, 0.04, 4, 0.055);
    const idFacePlane = new THREE.PlaneGeometry(1.74, 1.08);
    const idSlot = new RoundedBoxGeometry(0.32, 0.08, 0.09, 2, 0.02);
    const idClipRing = new THREE.TorusGeometry(0.12, 0.026, 12, 24);
    const idSwivel = new THREE.CylinderGeometry(0.045, 0.055, 0.22, 18);
    const lanyardLoop = new THREE.TorusGeometry(0.56, 0.058, 12, 36, Math.PI * 1.12);
    const lanyardStrap = new RoundedBoxGeometry(0.14, 0.64, 0.036, 2, 0.016);
    const idChip = new RoundedBoxGeometry(0.24, 0.19, 0.016, 2, 0.01);

    // Accessories (sculpted round studio sunglasses)
    const rimOuter = new THREE.TorusGeometry(0.39, 0.068, 16, 40);
    const lensDisc = new THREE.CylinderGeometry(0.36, 0.36, 0.028, 36);
    const noseBridge = new THREE.TorusGeometry(0.16, 0.042, 12, 24, Math.PI);
    const endPiece = new RoundedBoxGeometry(0.16, 0.12, 0.09, 2, 0.03);
    const templeArm = new RoundedBoxGeometry(0.065, 0.09, 1.18, 3, 0.028);
    const templeTip = new RoundedBoxGeometry(0.07, 0.22, 0.14, 3, 0.03);
    const hingePin = new THREE.CylinderGeometry(0.028, 0.028, 0.11, 14);

    // Other (rounded keepsake parcel / campus box)
    const boxBody = new RoundedBoxGeometry(1.42, 1.0, 1.18, 4, 0.14);
    const boxLid = new RoundedBoxGeometry(1.52, 0.28, 1.28, 4, 0.1);
    const ribbonWrapX = new RoundedBoxGeometry(1.56, 1.08, 0.2, 3, 0.04);
    const ribbonWrapZ = new RoundedBoxGeometry(0.2, 1.08, 1.32, 3, 0.04);
    const ribbonTopX = new RoundedBoxGeometry(1.56, 0.06, 0.2, 2, 0.025);
    const ribbonTopZ = new RoundedBoxGeometry(0.2, 0.06, 1.32, 2, 0.025);
    const bowLoop = new THREE.TorusGeometry(0.22, 0.055, 14, 28);
    const bowKnot = new RoundedBoxGeometry(0.18, 0.14, 0.18, 3, 0.05);
    const tagCord = new THREE.TorusGeometry(0.11, 0.016, 10, 20);

    return {
      bookCoverLg, bookPagesLg, bookSpineLg,
      bookCoverMd, bookPagesMd, bookSpineMd,
      bookCoverSm, bookPagesSm, bookSpineSm, bookBand, bookTopLabel,
      idBody, idSleeve, idFacePlane, idSlot, idClipRing, idSwivel, lanyardLoop, lanyardStrap, idChip,
      rimOuter, lensDisc, noseBridge, endPiece, templeArm, templeTip, hingePin,
      boxBody, boxLid, ribbonWrapX, ribbonWrapZ, ribbonTopX, ribbonTopZ, bowLoop, bowKnot, tagCord,
    };
  }, []);

  useEffect(() => {
    return () => {
      Object.values(extraGeos).forEach((g) => g.dispose());
      Object.values(extraMats).forEach((m) => m.dispose());
      idCardTexture.dispose();
    };
  }, [extraGeos, extraMats, idCardTexture]);

  return { campus, extraGeos, extraMats };
}

type ExtendedBundle = ReturnType<typeof useExtendedCategoryBundle>;

function BooksStackModel({ bundle }: { bundle: ExtendedBundle }) {
  const { mats, geos } = bundle.campus;
  const g = bundle.extraGeos;

  return (
    <group position={[0, -0.58, 0]}>
      {/* Bottom Grape hardcover */}
      <group position={[-0.04, 0.2, 0]} rotation={[0, -0.1, 0]}>
        <mesh geometry={g.bookCoverLg} material={mats.lavenderClay} position={[0, -0.16, 0]} castShadow receiveShadow />
        <mesh geometry={g.bookPagesLg} material={mats.pages} position={[0.04, 0, 0]} castShadow receiveShadow />
        <mesh geometry={g.bookCoverLg} material={mats.lavenderClay} position={[0, 0.16, 0]} castShadow receiveShadow />
        <mesh geometry={g.bookSpineLg} material={mats.lavenderDeep} position={[-0.81, 0, 0]} castShadow receiveShadow />
      </group>

      {/* Middle Dusty Rose textbook */}
      <group position={[0.08, 0.59, 0.04]} rotation={[0, 0.16, 0]}>
        <mesh geometry={g.bookCoverMd} material={mats.peachClay} position={[0, -0.145, 0]} castShadow receiveShadow />
        <mesh geometry={g.bookPagesMd} material={mats.pages} position={[0.035, 0, 0]} castShadow receiveShadow />
        <mesh geometry={g.bookCoverMd} material={mats.peachClay} position={[0, 0.145, 0]} castShadow receiveShadow />
        <mesh geometry={g.bookSpineMd} material={mats.peachDeep} position={[-0.69, 0, 0]} castShadow receiveShadow />
      </group>

      {/* Top Deep Plum notebook with Mustard band & ribbon */}
      <group position={[-0.05, 0.94, -0.02]} rotation={[0, -0.22, 0]}>
        <mesh geometry={g.bookCoverSm} material={mats.espressoClay} position={[0, -0.125, 0]} castShadow receiveShadow />
        <mesh geometry={g.bookPagesSm} material={mats.pages} position={[0.03, 0, 0]} castShadow receiveShadow />
        <mesh geometry={g.bookCoverSm} material={mats.espressoClay} position={[0, 0.125, 0]} castShadow receiveShadow />
        <mesh geometry={g.bookSpineSm} material={mats.espressoSoft} position={[-0.57, 0, 0]} castShadow receiveShadow />
        <mesh geometry={g.bookBand} material={mats.peachClay} position={[0.28, 0, 0]} castShadow />
        <mesh geometry={g.bookTopLabel} material={mats.coverLabel} position={[-0.14, 0.168, 0.04]} castShadow />
        <mesh
          geometry={geos.nbRibbon}
          material={mats.vanillaClay}
          position={[0.16, 0.04, 0.45]}
          rotation={[-0.3, 0.1, 0.06]}
          scale={0.8}
          castShadow
        />
      </group>
    </group>
  );
}

function IdCardModel({ bundle }: { bundle: ExtendedBundle }) {
  const { mats } = bundle.campus;
  const g = bundle.extraGeos;

  return (
    <group position={[0, -0.18, 0]}>
      {/* Lanyard strap rising above the card */}
      <group position={[0, 0.92, -0.02]}>
        <mesh
          geometry={g.lanyardLoop}
          material={mats.lavenderClay}
          position={[0, 0.34, 0]}
          rotation={[0, 0, -0.18]}
          scale={[0.58, 0.78, 0.5]}
          castShadow
        />
        <mesh
          geometry={g.lanyardStrap}
          material={mats.pinkClay}
          position={[-0.12, 0.05, 0]}
          rotation={[0, 0, -0.22]}
          castShadow
        />
        <mesh
          geometry={g.lanyardStrap}
          material={mats.lavenderClay}
          position={[0.12, 0.05, 0]}
          rotation={[0, 0, 0.22]}
          castShadow
        />
      </group>

      {/* Brushed brass clip & swivel hardware */}
      <mesh geometry={g.idSwivel} material={mats.brass} position={[0, 0.84, 0]} castShadow />
      <mesh
        geometry={g.idClipRing}
        material={mats.brassWarm}
        position={[0, 0.68, 0]}
        rotation={[0, Math.PI / 2, 0]}
        castShadow
      />

      {/* Matte stone sleeve backplate */}
      <mesh geometry={g.idSleeve} material={mats.stoneLight} position={[0, -0.02, -0.04]} castShadow receiveShadow />

      {/* Main white PVC campus ID body */}
      <mesh geometry={g.idBody} material={mats.whiteAccent} position={[0, 0, 0.01]} castShadow receiveShadow />

      {/* Crisp printed card face */}
      <mesh geometry={g.idFacePlane} material={bundle.extraMats.idCardFace} position={[0, 0, 0.043]} />

      {/* Subtle top punch slot */}
      <mesh geometry={g.idSlot} material={mats.espressoSoft} position={[0, 0.56, 0.01]} />

      {/* Metallic smart chip detail */}
      <mesh geometry={g.idChip} material={bundle.extraMats.cardChip} position={[0.64, 0.04, 0.046]} />
    </group>
  );
}

function AccessoryModel({ bundle }: { bundle: ExtendedBundle }) {
  const { mats } = bundle.campus;
  const g = bundle.extraGeos;

  return (
    <group position={[0, 0.02, 0.26]} rotation={[0.12, 0, 0]}>
      {/* Left rim + lens */}
      <group position={[-0.5, 0, 0]}>
        <mesh geometry={g.rimOuter} material={mats.lavenderClay} castShadow receiveShadow />
        <mesh
          geometry={g.lensDisc}
          material={bundle.extraMats.lensGlass}
          rotation={[Math.PI / 2, 0, 0]}
          castShadow
        />
      </group>

      {/* Right rim + lens */}
      <group position={[0.5, 0, 0]}>
        <mesh geometry={g.rimOuter} material={mats.lavenderClay} castShadow receiveShadow />
        <mesh
          geometry={g.lensDisc}
          material={bundle.extraMats.lensGlass}
          rotation={[Math.PI / 2, 0, 0]}
          castShadow
        />
      </group>

      {/* Curved nose bridge */}
      <mesh
        geometry={g.noseBridge}
        material={mats.brass}
        position={[0, 0.08, 0.02]}
        castShadow
      />

      {/* Left & right end pieces + mustard hinges */}
      <mesh geometry={g.endPiece} material={mats.peachClay} position={[-0.92, 0.08, -0.02]} castShadow />
      <mesh geometry={g.endPiece} material={mats.peachClay} position={[0.92, 0.08, -0.02]} castShadow />
      <mesh geometry={g.hingePin} material={mats.brass} position={[-0.94, 0.08, -0.08]} />
      <mesh geometry={g.hingePin} material={mats.brass} position={[0.94, 0.08, -0.08]} />

      {/* Angled Grape temple arms with Dusty Rose tips */}
      <group position={[-0.95, 0.07, -0.62]} rotation={[0.04, 0.06, 0]}>
        <mesh geometry={g.templeArm} material={mats.lavenderDeep} castShadow receiveShadow />
        <mesh geometry={g.templeTip} material={mats.peachClay} position={[0, -0.09, -0.58]} rotation={[0.32, 0, 0]} castShadow />
      </group>
      <group position={[0.95, 0.07, -0.62]} rotation={[0.04, -0.06, 0]}>
        <mesh geometry={g.templeArm} material={mats.lavenderDeep} castShadow receiveShadow />
        <mesh geometry={g.templeTip} material={mats.peachClay} position={[0, -0.09, -0.58]} rotation={[0.32, 0, 0]} castShadow />
      </group>
    </group>
  );
}

function OtherParcelModel({ bundle }: { bundle: ExtendedBundle }) {
  const { mats, geos } = bundle.campus;
  const g = bundle.extraGeos;

  return (
    <group position={[0, -0.1, 0]}>
      {/* Warm Cream keepsake box body */}
      <mesh geometry={g.boxBody} material={mats.creamClay} position={[0, -0.18, 0]} castShadow receiveShadow />

      {/* Wider Grape rounded lid */}
      <mesh geometry={g.boxLid} material={mats.lavenderClay} position={[0, 0.36, 0]} castShadow receiveShadow />

      {/* Crossed Coral ribbon bands */}
      <mesh geometry={g.ribbonWrapX} material={mats.pinkClay} position={[0, -0.1, 0]} castShadow />
      <mesh geometry={g.ribbonWrapZ} material={mats.pinkClay} position={[0, -0.1, 0]} castShadow />
      <mesh geometry={g.ribbonTopX} material={mats.pinkDeep} position={[0, 0.5, 0]} castShadow />
      <mesh geometry={g.ribbonTopZ} material={mats.pinkDeep} position={[0, 0.5, 0]} castShadow />

      {/* Sculpted Coral bow with Mustard knot */}
      <group position={[0, 0.62, 0]}>
        <mesh geometry={g.bowLoop} material={mats.pinkClay} position={[-0.22, 0.04, 0]} rotation={[0.25, 0.2, 0.55]} castShadow />
        <mesh geometry={g.bowLoop} material={mats.pinkClay} position={[0.22, 0.04, 0]} rotation={[0.25, -0.2, -0.55]} castShadow />
        <mesh geometry={g.bowKnot} material={mats.vanillaClay} position={[0, 0, 0]} castShadow />
      </group>

      {/* Small Mustard hangtag */}
      <group position={[0.42, 0.42, 0.54]} rotation={[0.22, 0.34, -0.25]}>
        <mesh geometry={g.tagCord} material={mats.brass} position={[0, 0.2, 0]} rotation={[0, Math.PI / 2, 0]} />
        <mesh geometry={geos.miniTag} material={mats.vanillaClay} castShadow receiveShadow />
        <mesh geometry={geos.bpStud} material={mats.espressoClay} position={[0, 0.12, 0.032]} rotation={[Math.PI / 2, 0, 0]} />
      </group>
    </group>
  );
}

export function CategoryModelSwitch({
  category,
  bundle,
}: {
  category: string;
  bundle: ExtendedBundle;
}) {
  switch (category) {
    case 'Bags & Backpacks':
      return (
        <group scale={1.16}>
          <BackpackModel bundle={bundle.campus} />
        </group>
      );
    case 'Books & Notes':
      return (
        <group scale={1.14} position={[0, 0.05, 0]}>
          <BooksStackModel bundle={bundle} />
        </group>
      );
    case 'Electronics':
      return (
        <group scale={1.45} position={[0, 0.06, 0]}>
          <HeadphonesModel bundle={bundle.campus} />
        </group>
      );
    case 'Water Bottles & Gear':
      return (
        <group scale={1.18} position={[0, 0.02, 0]}>
          <WaterBottleModel bundle={bundle.campus} />
        </group>
      );
    case 'Wallets & IDs':
      return (
        <group scale={1.08} position={[0, -0.05, 0]}>
          <IdCardModel bundle={bundle} />
        </group>
      );
    case 'Keys & Access Cards':
      return (
        <group scale={1.72} position={[0, 0.42, 0]}>
          <KeysModel bundle={bundle.campus} />
        </group>
      );
    case 'Apparel & Accessories':
      return (
        <group scale={1.18} position={[0, -0.04, 0]}>
          <AccessoryModel bundle={bundle} />
        </group>
      );
    default:
      return (
        <group scale={1.18} position={[0, -0.04, 0]}>
          <OtherParcelModel bundle={bundle} />
        </group>
      );
  }
}
