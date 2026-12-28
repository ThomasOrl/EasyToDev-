import { m } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { about, config } from "../data/content";
import { reveal } from "../lib/reveal";

// Du plus grand cadre au plus petit, en éventail derrière la photo ; le 0 reste droit.
const FRAMES = [5, 4, 3, 2, 1, 0];

export default function About() {
  return (
    <section id="a-propos" className="section">
      <div className="container about">
        <m.div {...reveal()} className="about__photo">
          {FRAMES.map((frame) => (
            <span key={frame} className="about__frame" style={{ "--i": frame }} aria-hidden="true" />
          ))}
          <img
            src={about.image}
            srcSet={`${about.image.replace(".webp", "-480.webp")} 480w, ${about.image} 680w`}
            sizes="(min-width: 768px) 328px, 224px"
            alt={about.imageAlt}
            width="680"
            height="945"
            loading="lazy"
          />
        </m.div>

        <m.div {...reveal(0.12)}>
          <p className="portfolio-kicker">Qui suis-je&nbsp;?</p>
          <h2 className="section-title">{about.title}</h2>
          <p className="about__role">{about.role}</p>
          {about.paragraphs.map((paragraph) => (
            <p key={paragraph} className="about__text">
              {paragraph}
            </p>
          ))}
          <p className="about__text about__text--closing">{about.closing}</p>
          <a
            href={config.socials.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            className="project__link"
          >
            Me retrouver sur LinkedIn
            <span className="sr-only"> (nouvel onglet)</span>
            <ArrowUpRight size={18} aria-hidden="true" />
          </a>
        </m.div>
      </div>
    </section>
  );
}
