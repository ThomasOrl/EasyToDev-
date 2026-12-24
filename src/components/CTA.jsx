import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { config } from "../data/content";
import SlatView from "./SlatView";

const projectEmailLink = `mailto:${config.email}?subject=${encodeURIComponent(
  "Appel gratuit de 20 minutes",
)}&body=${encodeURIComponent(
  [
    "Bonjour Thomas,",
    "",
    "Mon activité :",
    "Ce qui me prend du temps, ou ce que je veux améliorer :",
    "Les outils que j'utilise déjà :",
    "Mes disponibilités pour un appel :",
  ].join("\r\n"),
)}`;

export default function CTA() {
  return (
    <section id="contact" className="section">
      <div className="container">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="contact-cta rounded-3xl border border-[#222]"
          data-slat-zone
        >
          <SlatView scene="tower" className="contact-cta__view" />
          <div className="contact-cta__content">
          <p className="contact-cta__eyebrow">APPEL GRATUIT DE 20 MINUTES</p>
          <h2 className="text-4xl md:text-5xl font-semibold mb-6 contact-cta__title">
            Où perdez-vous le plus de temps&nbsp;?
          </h2>
          <p className="text-xl text-[#a1a1a1] max-w-2xl mb-10">
            Une tâche à automatiser ou un site à créer : on en parle, sans engagement.
          </p>
          <a
            href={projectEmailLink}
            className="btn btn-primary text-lg contact-cta__button"
          >
            Réserver mon appel
            <ArrowRight size={20} />
          </a>
          <div className="contact-cta__details">
            <a href={`mailto:${config.email}`}>{config.email}</a>
            <span aria-hidden="true">·</span>
            <span>Réponse sous 48 h</span>
          </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
