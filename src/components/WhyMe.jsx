import { m } from "framer-motion";
import { whyMe } from "../data/content";
import { reveal } from "../lib/reveal";

export default function WhyMe() {
  return (
    <section className="section">
      <div className="container split">
        <m.h2 {...reveal()} className="section-title split__title">
          Pourquoi travailler avec moi&nbsp;?
        </m.h2>

        <ul className="reasons">
          {whyMe.map((item) => (
            <m.li key={item.title} {...reveal()} className="reasons__item">
              <h3 className="reasons__title">{item.title}</h3>
              <p className="text-[#a1a1a1]">{item.description}</p>
            </m.li>
          ))}
        </ul>
      </div>
    </section>
  );
}
