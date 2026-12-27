import { useRef } from "react";
import {
  m,
  useMotionValueEvent,
  useScroll,
  useSpring,
} from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { portfolio } from "../data/content";
import { useStillMotion } from "../hooks/useStillMotion";
import { reveal } from "../lib/reveal";

const LAYERS = [1, 2, 3, 4];

// Le site arrive couché en isométrique, puis se redresse au fil du défilement.
function Project({ project }) {
  const ref = useRef(null);
  const still = useStillMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 0.95", "center 0.52"],
  });
  const progress = useSpring(scrollYProgress, { stiffness: 60, damping: 22 });
  useMotionValueEvent(progress, "change", (value) => {
    if (!still) ref.current?.style.setProperty("--p", Math.min(1, Math.max(0, value)));
  });

  // Sans adresse publique, l'image reste identique mais n'est pas cliquable.
  const Slab = project.url ? "a" : "div";
  const slabLink = project.url && {
    href: project.url,
    target: "_blank",
    rel: "noopener noreferrer",
    "aria-label": `Visiter le site ${project.title} (nouvel onglet)`,
  };

  return (
    <article className="project">
      <div ref={ref} className="project__stage" style={{ "--p": still ? 1 : 0 }}>
        <Slab {...slabLink} className="project__slab">
          {LAYERS.map((layer) => (
            <span key={layer} className="project__layer" style={{ "--i": layer }} aria-hidden="true" />
          ))}
          <img
            src={project.image}
            srcSet={`${project.image.replace(".webp", "-1080.webp")} 1080w, ${project.image} 1800w`}
            sizes="(min-width: 1250px) 672px, (min-width: 900px) 55vw, calc(100vw - 48px)"
            alt={`Page d'accueil de ${project.title}`}
            width="1800"
            height="1010"
            className="project__image"
            loading="lazy"
          />
        </Slab>
      </div>

      <m.div {...reveal()} className="project__text">
        <p className="project__category">{project.category}</p>
        <h3 className="project__title">{project.title}</h3>
        <p className="project__description">{project.description}</p>
        <p className="project__tags">{project.tags.join(" · ")}</p>
        {project.url && (
          <a
            href={project.url}
            target="_blank"
            rel="noopener noreferrer"
            className="project__link"
          >
            Visiter le site
            <span className="sr-only"> {project.title} (nouvel onglet)</span>
            <ArrowUpRight size={18} aria-hidden="true" />
          </a>
        )}
      </m.div>
    </article>
  );
}

export default function Portfolio() {
  return (
    <section id="portfolio" className="section">
      <div className="container">
        <m.p {...reveal()} className="portfolio-kicker">
          Une sélection de projets
        </m.p>
        <m.h2 {...reveal(0.08)} className="section-title max-w-3xl">
          Le numérique pensé dans les moindres détails.
        </m.h2>
        <div className="projects">
          {portfolio.map((project) => (
            <Project key={project.title} project={project} />
          ))}
        </div>
      </div>
    </section>
  );
}
