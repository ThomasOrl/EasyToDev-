import { motion } from "framer-motion";
import { ArrowRight, ShieldCheck } from "lucide-react";
import { automation } from "../data/content";
import { reveal } from "../lib/reveal";
import ScenePanels from "./ScenePanels";

export default function Automation() {
  return (
    <section id="automatisation" className="section bg-[#0d0d0d]">
      <div className="container">
        <motion.p {...reveal()} className="portfolio-kicker">
          Automatisation & IA
        </motion.p>
        <motion.h2 {...reveal(0.08)} className="section-title max-w-3xl">
          Ce que l'on peut automatiser chez vous.
        </motion.h2>
        <motion.p {...reveal(0.16)} className="section-subtitle">
          {automation.intro}
        </motion.p>

        <ScenePanels items={automation.useCases} />

        <div className="offers">
          {automation.offers.map((offer, index) => (
            <motion.div key={offer.name} {...reveal(index * 0.1)} className="offers__row">
              <h3 className="offers__name">{offer.name}</h3>
              <p className="offers__text">{offer.description}</p>
              <p className="offers__price">{offer.price}</p>
            </motion.div>
          ))}
        </div>

        <ul className="grid md:grid-cols-3 gap-6 mt-12 list-none">
          {automation.guarantees.map((guarantee) => (
            <li key={guarantee} className="flex items-start gap-3 text-sm">
              <ShieldCheck className="w-5 h-5 flex-shrink-0 text-[#8ab8dc]" aria-hidden="true" />
              <span className="text-[#a1a1a1]">{guarantee}</span>
            </li>
          ))}
        </ul>

        <a href="#contact" className="btn btn-primary mt-12">
          Réserver un appel gratuit
          <ArrowRight size={18} />
        </a>
      </div>
    </section>
  );
}
