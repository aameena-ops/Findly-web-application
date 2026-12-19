import { lazy, Suspense, useRef } from 'react';
import { HeroCampusFallback } from './HeroCampusFallback.tsx';
import { SceneErrorBoundary, useCanvasViewportState } from './webglUtils.tsx';

const LazyHeroCampusScene = lazy(() => import('./HeroCampusScene.tsx'));

export function HeroCampus3D() {
  const containerRef = useRef<HTMLDivElement>(null);
  const { pointerRef, canRender3D, reducedMotion, isVisible, onContextLost } =
    useCanvasViewportState(containerRef, 0.55);

  return (
    <div ref={containerRef} className="relative w-full h-full flex flex-col">
      {!canRender3D ? (
        <HeroCampusFallback />
      ) : (
        <div className="relative flex-1 min-h-[300px] sm:min-h-[360px] lg:min-h-[430px] rounded-3xl bg-gradient-to-br from-[#FAF3E9] via-[#F3E6D4] to-[#E8D5BC] border border-stone overflow-hidden flex flex-col">
          {/* Warm studio spotlight backdrop */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_52%_44%,rgba(255,255,255,0.72)_0%,rgba(243,230,212,0.18)_58%,rgba(121,81,143,0.12)_100%)]"
          />

          <div className="relative z-10 flex-1 w-full min-h-[260px] sm:min-h-[315px] lg:min-h-[385px] pointer-events-none">
            <div className="absolute inset-0 pointer-events-none">
              <SceneErrorBoundary fallback={<HeroCampusFallback subtleCaption={false} />}>
                <Suspense fallback={<HeroCampusFallback subtleCaption={false} />}>
                  <LazyHeroCampusScene
                    pointerRef={pointerRef}
                    reducedMotion={reducedMotion}
                    isVisible={isVisible}
                    onContextLost={onContextLost}
                  />
                </Suspense>
              </SceneErrorBoundary>
            </div>
          </div>

          <p className="relative z-10 pb-3.5 px-4 text-center text-xs font-serif italic text-espresso-muted pointer-events-none">
            From library study booths to lecture halls — connecting campus desks with students.
          </p>
        </div>
      )}
    </div>
  );
}
