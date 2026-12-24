import { motion } from "framer-motion";
import { services } from "../data/content";
import { reveal } from "../lib/reveal";
import ScenePanels from "./ScenePanels";

export default function Services() {
  return (
    <section id="sites-web" className="section bg-[#0d0d0d]">
      <div className="container">
        <motion.p {...reveal()} className="portfolio-kicker">
          Sites web
        </motion.p>
        <motion.h2 {...reveal(0.08)} className="section-title">
          Besoin d'un site&nbsp;? Je m'en occupe aussi.
        </motion.h2>
        <ScenePanels items={services} />
      </div>
    </section>
  );
}
