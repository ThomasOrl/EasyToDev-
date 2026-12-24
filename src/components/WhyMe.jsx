import { motion } from "framer-motion";
import { whyMe } from "../data/content";
import { reveal } from "../lib/reveal";

export default function WhyMe() {
  return (
    <section className="section">
      <div className="container split">
        <motion.h2 {...reveal()} className="section-title split__title">
          Pourquoi travailler avec moi&nbsp;?
        </motion.h2>

        <ul className="reasons">
          {whyMe.map((item) => (
            <motion.li key={item.title} {...reveal()} className="reasons__item">
              <h3 className="reasons__title">{item.title}</h3>
              <p className="text-[#a1a1a1]">{item.description}</p>
            </motion.li>
          ))}
        </ul>
      </div>
    </section>
  );
}
