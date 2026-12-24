import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import HeroIllustration from "./HeroIllustration";

export default function Hero() {
  return (
    <section className="hero min-h-screen flex items-center pt-20">
      <div className="container hero__layout">
        <div className="hero__content">
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="text-5xl md:text-6xl font-semibold tracking-tight leading-[1.1] mb-6"
          >
            Moins de tâches répétitives. Plus de temps pour vos clients.
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="text-xl text-[#a1a1a1] max-w-2xl mb-10"
          >
            J'automatise vos tâches répétitives avec l'IA et vos outils
            actuels. Besoin d'un site&nbsp;? C'est aussi possible.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.6 }}
            className="flex flex-wrap gap-4"
          >
            <a href="#automatisation" className="btn btn-secondary">
              Voir ce que j'automatise
            </a>
            <a href="#contact" className="btn btn-primary">
              Réserver un appel gratuit
              <ArrowRight size={18} />
            </a>
          </motion.div>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.8 }}
            className="text-sm text-[#888] mt-8"
          >
            Appel de 20 minutes • Sans engagement • Devis clair
          </motion.p>
        </div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 0.3 }}
          className="hero__visual"
        >
          <HeroIllustration />
        </motion.div>
      </div>
    </section>
  );
}
