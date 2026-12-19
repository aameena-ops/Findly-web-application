import { lazy, Suspense, useRef } from 'react';
import { CategoryMiniIllustration } from './CategoryMiniIllustration.tsx';
import { SceneErrorBoundary, useCanvasViewportState } from './webglUtils.tsx';

const LazyCategoryPreviewScene = lazy(() => import('./CategoryPreviewScene.tsx'));

interface CategoryPreview3DProps {
  category: string;
}

function StaticCategoryFallback({ category }: { category: string }) {
  return (
    <div
      key={category}
      className="animate-preview-swap w-full h-full flex items-center justify-center p-6 pointer-events-none"
    >
      <CategoryMiniIllustration category={category} className="w-36 h-36 sm:w-40 sm:h-40" />
    </div>
  );
}

export function CategoryPreview3D({ category }: CategoryPreview3DProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const { pointerRef, canRender3D, reducedMotion, isVisible, onContextLost } =
    useCanvasViewportState(containerRef, 0.45);

  return (
    <div
      ref={containerRef}
      className="relative w-full h-56 sm:h-64 lg:h-72 rounded-2xl border border-stone overflow-hidden bg-gradient-to-br from-[#FAF3E9] via-[#F3E6D4] to-[#E8D5BC]"
    >
      {/* Warm studio radial spotlight */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_44%,rgba(255,255,255,0.74)_0%,rgba(243,230,212,0.18)_58%,rgba(121,81,143,0.12)_100%)]"
      />

      <div className="absolute inset-0 pointer-events-none">
        {!canRender3D ? (
          <StaticCategoryFallback category={category} />
        ) : (
          <SceneErrorBoundary fallback={<StaticCategoryFallback category={category} />}>
            <Suspense fallback={<StaticCategoryFallback category={category} />}>
              <LazyCategoryPreviewScene
                category={category}
                pointerRef={pointerRef}
                reducedMotion={reducedMotion}
                isVisible={isVisible}
                onContextLost={onContextLost}
              />
            </Suspense>
          </SceneErrorBoundary>
        )}
      </div>
    </div>
  );
}
