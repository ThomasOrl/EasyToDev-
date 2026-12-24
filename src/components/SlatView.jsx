import { useEffect, useRef } from "react";

// Petite scène 3D décorative. Sans WebGL, la zone reste simplement vide.
export default function SlatView({ scene, className = "" }) {
  const ref = useRef(null);

  useEffect(() => {
    let remove;
    let cancelled = false;
    const canvas = ref.current;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // Le moteur 3D n'est chargé qu'à l'approche de la première scène.
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        import("../three/slatViews")
          .then(({ addSlatView }) => {
            if (!cancelled) remove = addSlatView(canvas, scene, still);
          })
          .catch(() => {
            canvas.hidden = true;
          });
      },
      { rootMargin: "100% 0px" },
    );
    observer.observe(canvas);

    return () => {
      cancelled = true;
      observer.disconnect();
      remove?.();
    };
  }, [scene]);

  return <canvas ref={ref} className={`slat-view ${className}`} aria-hidden="true" />;
}
