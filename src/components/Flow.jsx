import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { automation } from "../data/content";
import Hero from "./Hero";
import { heroBlocks } from "../data/heroBlocks";
import { whenIdle } from "../lib/whenIdle";

// Animation 3D seulement si l'appareil la supporte et si le visiteur
// n'a pas demandé à réduire les animations.
function canAnimate() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
  if (!window.CSS?.supports("overflow", "clip")) return false;
  const gl = document.createElement("canvas").getContext("webgl2");
  gl?.getExtension("WEBGL_lose_context")?.loseContext();
  return Boolean(gl);
}

// Vérifié une seule fois. La page pré-rendue suppose que oui, le cas courant.
let supported;
const isSupported = () => (supported ??= canAnimate());
const neverChanges = () => () => {};

const title = "Exemple : une demande arrive depuis votre site";

function StaticExample() {
  return (
    <section className="flow-static">
      <div className="container">
        <div className="p-6 md:p-10 rounded-2xl border border-[#222]">
          <h2 className="text-xl font-medium mb-8">{title}</h2>
          <ol className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8 list-none">
            {automation.example.map((step, index) => (
              <li key={step.title}>
                <span className="text-sm text-[#888]">{index + 1}</span>
                <p className="font-medium mt-1 mb-1">{step.title}</p>
                <p className="text-[#a1a1a1] text-sm">{step.description}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

export default function Flow() {
  const [failed, setFailed] = useState(false);
  const animated =
    useSyncExternalStore(neverChanges, isSupported, () => true) && !failed;
  const [ready, setReady] = useState(false);
  const [step, setStep] = useState(0);
  const rootRef = useRef(null);
  const stageRef = useRef(null);
  const storyRef = useRef(null);
  const textRef = useRef(null);

  useEffect(() => {
    if (!animated) return;
    let cancelled = false;
    let dispose;

    // L'illustration dessinée suffit au début : la 3D se charge ensuite.
    const cancel = whenIdle(() => {
      import("../three/flowScene")
        .then(({ createFlowScene }) => {
          if (cancelled) return;
          dispose = createFlowScene({
            stage: stageRef.current,
            root: rootRef.current,
            story: storyRef.current,
            anchor: rootRef.current.querySelector(".hero-illustration svg"),
            blocks: heroBlocks,
            onReady: () => setReady(true),
            onFrame: ({ step: nextStep, text, decor, floor }) => {
              setStep(nextStep);
              textRef.current.style.opacity = text;
              rootRef.current.style.setProperty("--flow-decor", decor);
              stageRef.current.style.setProperty("--flow-floor", floor);
            },
          });
        })
        .catch(() => {
          if (!cancelled) setFailed(true);
        });
    });

    return () => {
      cancelled = true;
      cancel();
      dispose?.();
    };
  }, [animated]);

  if (!animated) {
    return (
      <>
        <Hero />
        <StaticExample />
      </>
    );
  }

  return (
    <div ref={rootRef} className={`flow${ready ? " flow--ready" : ""}`}>
      <div className="flow__track" aria-hidden="true">
        <div ref={stageRef} className="flow__stage" />
      </div>
      <Hero />
      <section ref={storyRef} className="flow__story" aria-labelledby="flow-title">
        <div className="flow__pin">
          <div ref={textRef} className="container flow__text">
            <h2 id="flow-title" className="flow__title">
              {title}
            </h2>
            <ol className="flow__steps">
              {automation.example.map((item, index) => (
                <li
                  key={item.title}
                  className={`flow__step${index === step ? " flow__step--active" : ""}`}
                >
                  <p className="flow__step-title">{item.title}</p>
                  <div className="flow__step-body">
                    <p>{item.description}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>
    </div>
  );
}
