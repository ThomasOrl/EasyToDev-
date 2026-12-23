import { motion } from "framer-motion";
import { ArrowRight, FileText, Inbox, Send, ShieldCheck } from "lucide-react";
import { automation } from "../data/content";

const icons = {
  inbox: Inbox,
  send: Send,
  "file-text": FileText,
};

const reveal = {
  initial: { opacity: 0, y: 20 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true },
};

export default function Automation() {
  return (
    <section id="automatisation" className="section bg-[#0d0d0d]">
      <div className="container">
        <motion.p {...reveal} className="portfolio-kicker">
          Automatisation & IA
        </motion.p>
        <motion.h2 {...reveal} className="section-title max-w-3xl">
          Ce que l'on peut automatiser chez vous.
        </motion.h2>
        <motion.p {...reveal} className="section-subtitle">
          {automation.intro}
        </motion.p>

        <div className="grid md:grid-cols-3 gap-6 mt-12">
          {automation.useCases.map((useCase, index) => {
            const Icon = icons[useCase.icon];
            return (
              <motion.div
                key={useCase.title}
                {...reveal}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                className="p-6 rounded-2xl bg-[#111] border border-[#222] hover:border-[#333] transition-colors"
              >
                <Icon className="w-8 h-8 mb-4 text-white" aria-hidden="true" />
                <h3 className="text-lg font-medium mb-2">{useCase.title}</h3>
                <p className="text-[#a1a1a1] text-sm">{useCase.description}</p>
              </motion.div>
            );
          })}
        </div>

        <motion.div
          {...reveal}
          className="mt-6 p-6 md:p-10 rounded-2xl border border-[#222]"
        >
          <h3 className="text-xl font-medium mb-8">
            Exemple : une demande arrive depuis votre site
          </h3>
          <ol className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8 list-none">
            {automation.example.map((step, index) => (
              <li key={step.title}>
                <span className="text-sm text-[#888]">{index + 1}</span>
                <p className="font-medium mt-1 mb-1">{step.title}</p>
                <p className="text-[#a1a1a1] text-sm">{step.description}</p>
              </li>
            ))}
          </ol>
        </motion.div>

        <div className="grid md:grid-cols-3 gap-6 mt-6">
          {automation.offers.map((offer, index) => (
            <motion.div
              key={offer.name}
              {...reveal}
              transition={{ duration: 0.6, delay: index * 0.1 }}
              className="p-6 rounded-2xl bg-[#111] border border-[#222]"
            >
              <h3 className="text-lg font-medium">{offer.name}</h3>
              <p className="text-2xl font-semibold tracking-tight mt-2 mb-3">
                {offer.price}
              </p>
              <p className="text-[#a1a1a1] text-sm">{offer.description}</p>
            </motion.div>
          ))}
        </div>

        <ul className="grid md:grid-cols-3 gap-6 mt-12 list-none">
          {automation.guarantees.map((guarantee) => (
            <li key={guarantee} className="flex items-start gap-3 text-sm">
              <ShieldCheck
                className="w-5 h-5 flex-shrink-0"
                aria-hidden="true"
              />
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
