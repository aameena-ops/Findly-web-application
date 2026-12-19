import { lazy, Suspense, useRef } from 'react';
import { CategoryMiniIllustration } from './CategoryMiniIllustration.tsx';
import { SceneErrorBoundary, useCanvasViewportState } from './webglUtils.tsx';

const LazyMatchBridgeScene = lazy(() => import('./MatchBridgeScene.tsx'));

function StaticBridgeFallback({
  lostCategory,
  foundCategory,
}: {
  lostCategory: string;
  foundCategory: string;
}) {
  return (
    <div className="w-full h-full flex items-center justify-center px-6 py-4 gap-4 sm:gap-10 pointer-events-none select-none">
      <div className="animate-match-slide-left flex flex-col items-center">
        <CategoryMiniIllustration category={lostCategory} className="w-20 h-20 sm:w-24 sm:h-24" />
      </div>

      <svg
        viewBox="0 0 120 56"
        fill="none"
        className="w-20 sm:w-28 h-auto shrink-0"
        aria-hidden="true"
      >
        <path
          d="M8 42 Q60 -6 112 42"
          stroke="#79518F"
          strokeWidth="2.5"
          strokeDasharray="5 4"
          strokeLinecap="round"
        />
        <circle cx="60" cy="18" r="7" fill="#E7B33F" stroke="#FFFFFF" strokeWidth="2" />
        <circle cx="60" cy="18" r="2.6" fill="#E65B4F" />
      </svg>

      <div className="animate-match-slide-right flex flex-col items-center">
        <CategoryMiniIllustration category={foundCategory} className="w-20 h-20 sm:w-24 sm:h-24" />
      </div>
    </div>
  );
}

interface MatchBridge3DProps {
  matchKey: string;
  lostCategory: string;
  foundCategory: string;
  confirmedPulse: number;
  onMeet?: () => void;
}

export function MatchBridge3D({
  matchKey,
  lostCategory,
  foundCategory,
  confirmedPulse,
  onMeet,
}: MatchBridge3DProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const { pointerRef, canRender3D, reducedMotion, isVisible, onContextLost } =
    useCanvasViewportState(containerRef, 0.5);

  return (
    <div
      ref={containerRef}
      className="relative w-full h-44 sm:h-52 lg:h-60 rounded-2xl border border-stone overflow-hidden bg-gradient-to-br from-[#FAF3E9] via-[#F3E6D4] to-[#E8D5BC]"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_48%,rgba(255,255,255,0.72)_0%,rgba(243,230,212,0.18)_58%,rgba(121,81,143,0.12)_100%)]"
      />
      <div className="absolute inset-0 pointer-events-none">
        {!canRender3D ? (
          <StaticBridgeFallback lostCategory={lostCategory} foundCategory={foundCategory} />
        ) : (
          <SceneErrorBoundary
            fallback={
              <StaticBridgeFallback lostCategory={lostCategory} foundCategory={foundCategory} />
            }
          >
            <Suspense
              fallback={
                <StaticBridgeFallback lostCategory={lostCategory} foundCategory={foundCategory} />
              }
            >
              <LazyMatchBridgeScene
                matchKey={matchKey}
                lostCategory={lostCategory}
                foundCategory={foundCategory}
                confirmedPulse={confirmedPulse}
                pointerRef={pointerRef}
                reducedMotion={reducedMotion}
                isVisible={isVisible}
                onMeet={onMeet}
                onContextLost={onContextLost}
              />
            </Suspense>
          </SceneErrorBoundary>
        )}
      </div>
    </div>
  );
}
