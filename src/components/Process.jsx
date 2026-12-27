import { m } from "framer-motion";
import { process } from "../data/content";
import { reveal } from "../lib/reveal";
import SlatView from "./SlatView";

export default function Process() {
  return (
    <section id="process" className="section bg-[#0d0d0d]">
      <div className="container">
        <m.h2 {...reveal()} className="section-title max-w-3xl">
          Un processus simple, du premier appel à la mise en route.
        </m.h2>

        <ol className="steps">
          {process.map((step, index) => (
            <m.li key={step.step} {...reveal(index * 0.15)} className="steps__item" data-slat-zone>
              <SlatView scene={step.scene} className="steps__view" />
              <div>
                <span className="steps__number" aria-hidden="true">
                  {step.step}
                </span>
                <h3 className="steps__title">{step.title}</h3>
                <p className="text-[#a1a1a1] text-sm">{step.description}</p>
              </div>
            </m.li>
          ))}
        </ol>
      </div>
    </section>
  );
}
