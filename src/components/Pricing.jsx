import { useLayoutEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight, Check, ChevronDown, Clock3 } from "lucide-react";
import { pricing } from "../data/content";
import SlatView from "./SlatView";

function PricingCard({ plan, index, isOpen, onOpen, onClose }) {
  const cardRef = useRef(null);
  const detailsRef = useRef(null);
  const detailsId = `pricing-details-${index}`;

  // Hauteur réelle du détail : le fond et le contenu s'animent ensemble dessus.
  useLayoutEffect(() => {
    const card = cardRef.current;
    const details = detailsRef.current;
    if (!isOpen) {
      card.style.setProperty("--open-height", "0px");
      return;
    }
    const measure = () => {
      const height = `${details.offsetHeight}px`;
      card.style.setProperty("--open-height", height);
      // La grille réserve la même place : la suite de la page descend d'autant.
      card
        .closest(".pricing-grid")
        .style.setProperty("--grid-open-height", height);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(details);
    return () => observer.disconnect();
  }, [isOpen]);

  return (
    <div className="pricing-item" data-slat-zone>
      <SlatView scene={`offer${index + 1}`} className="pricing-item__view" />
      <motion.div
        ref={cardRef}
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6, delay: index * 0.1 }}
        className={`pricing-card${plan.recommended ? " pricing-card--recommended" : ""}${isOpen ? " pricing-card--open" : ""}`}
        onPointerEnter={(event) => {
          if (event.pointerType === "mouse") onOpen();
        }}
        onPointerLeave={(event) => {
          if (event.pointerType === "mouse") onClose();
        }}
        onFocus={(event) => {
          if (event.target.matches("a:focus-visible")) onOpen();
        }}
        onBlur={(event) => {
          if (
            event.relatedTarget &&
            !event.currentTarget.contains(event.relatedTarget)
          )
            onClose();
        }}
        onKeyDown={(event) => {
          if (event.key === "Escape") onClose();
        }}
      >
        <div className="pricing-card__surface" aria-hidden="true" />
        {plan.badge && (
          <span className="pricing-card__badge">{plan.badge}</span>
        )}

        <div className="pricing-card__header">
          <h3 className="pricing-card__name">{plan.name}</h3>
          <div className="pricing-card__price">
            <span>{plan.price}</span>
            <span className="pricing-card__currency">€</span>
            <span className="pricing-card__tax">/ HTVA</span>
          </div>
        </div>
        <p className="pricing-card__description">{plan.description}</p>
        <a
          href="#contact"
          className={`btn pricing-card__cta ${
            plan.recommended ? "btn-primary" : "btn-secondary"
          }`}
        >
          {plan.cta}
          <ArrowRight size={16} />
        </a>

        {/* Écrans tactiles uniquement : pas de survol possible */}
        <button
          type="button"
          className="pricing-card__toggle"
          aria-expanded={isOpen}
          aria-controls={detailsId}
          onClick={isOpen ? onClose : onOpen}
        >
          Voir le détail
          <span className="sr-only"> de l’offre {plan.name}</span>
          <ChevronDown size={16} aria-hidden="true" />
        </button>

        <div id={detailsId} className="pricing-card__drawer">
          <div ref={detailsRef} className="pricing-card__details">
            <ul className="pricing-card__features">
              {plan.features.map((feature, i) => (
                <li
                  key={feature}
                  style={{ "--i": i }}
                  className="pricing-card__line flex items-start gap-3 text-sm"
                >
                  <Check className="pricing-card__check flex-shrink-0" />
                  <span className="text-[#a1a1a1]">{feature}</span>
                </li>
              ))}
            </ul>
            <div
              className="pricing-card__delivery pricing-card__line"
              style={{ "--i": plan.features.length }}
            >
              <Clock3 size={16} />
              <p>{plan.delivery}</p>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

export default function Pricing() {
  const [openPlan, setOpenPlan] = useState(null);
  const gridRef = useRef(null);

  useLayoutEffect(() => {
    if (!openPlan)
      gridRef.current.style.setProperty("--grid-open-height", "0px");
  }, [openPlan]);

  return (
    <section className="section pricing-section">
      <div className="container">
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="section-title mb-4"
        >
          Sites web : des offres simples et transparentes.
        </motion.h2>
        <div
          ref={gridRef}
          className="grid md:grid-cols-3 gap-6 mt-12 pricing-grid"
        >
          {pricing.map((plan, index) => (
            <PricingCard
              key={plan.name}
              plan={plan}
              index={index}
              isOpen={openPlan === plan.name}
              onOpen={() => setOpenPlan(plan.name)}
              onClose={() =>
                setOpenPlan((current) =>
                  current === plan.name ? null : current,
                )
              }
            />
          ))}
        </div>

        <p className="text-center text-[#888] text-sm mt-8">
          Chaque projet étant différent, un devis personnalisé peut être proposé
          après discussion.
        </p>
      </div>
    </section>
  );
}
