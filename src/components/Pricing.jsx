import { useEffect, useRef, useState } from "react";
import { m } from "framer-motion";
import { ArrowRight, Check, ChevronDown, Clock3 } from "lucide-react";
import { hosting, pricing, quotedPricing } from "../data/content";
import { reveal } from "../lib/reveal";
import SlatView from "./SlatView";

// 1099 → 1 099, avec une espace fine insécable.
const formatPrice = (price) =>
  String(price).replace(/\B(?=(\d{3})+$)/g, "\u202f");

function Plan({ plan, index, isOpen, onOpen, onClose }) {
  const planRef = useRef(null);
  const detailsRef = useRef(null);
  const detailsId = `pricing-details-${index}`;

  // Hauteur réelle du détail : la colonne et le cadre s'animent ensemble dessus.
  useEffect(() => {
    const column = planRef.current;
    const details = detailsRef.current;
    if (!isOpen) {
      column.style.setProperty("--open-height", "0px");
      return;
    }
    const measure = () => {
      const height = `${details.offsetHeight}px`;
      column.style.setProperty("--open-height", height);
      // Le cadre réserve la même place : la suite de la page descend d'autant.
      column
        .closest(".pricing-grid")
        .style.setProperty("--grid-open-height", height);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(details);
    return () => observer.disconnect();
  }, [isOpen]);

  return (
    <m.div
      ref={planRef}
      {...reveal(index * 0.12)}
      className={`pricing-plan${plan.recommended ? " pricing-plan--recommended" : ""}${isOpen ? " pricing-plan--open" : ""}`}
      data-slat-zone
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
      <SlatView scene={`offer${index + 1}`} className="pricing-plan__view" />

      <div className="pricing-plan__head">
        <h4 className="pricing-plan__name">{plan.name}</h4>
        {plan.badge && (
          <span className="pricing-plan__badge">{plan.badge}</span>
        )}
      </div>
      <p className="pricing-plan__price">
        <span>{formatPrice(plan.price)}</span>
        <span className="pricing-plan__currency">€</span>
        <span className="pricing-plan__tax">HTVA</span>
      </p>
      <p className="pricing-plan__description">{plan.description}</p>
      <a
        href="#contact"
        className={`btn pricing-plan__cta ${
          plan.recommended ? "btn-primary" : "btn-secondary"
        }`}
      >
        {plan.cta}
        <ArrowRight size={16} />
      </a>

      {/* À la souris, simple repère : le survol ouvre déjà le détail */}
      <button
        type="button"
        className="pricing-plan__toggle"
        aria-expanded={isOpen}
        aria-controls={detailsId}
        onClick={isOpen ? onClose : onOpen}
      >
        Voir le détail
        <span className="sr-only"> de l’offre {plan.name}</span>
        <ChevronDown size={16} aria-hidden="true" />
      </button>

      <div id={detailsId} className="pricing-plan__drawer">
        <div ref={detailsRef} className="pricing-plan__details">
          {plan.includes && (
            <p
              className="pricing-plan__line pricing-plan__line--includes"
              style={{ "--i": 0 }}
            >
              {plan.includes}
            </p>
          )}
          <ul>
            {plan.features.map((feature, i) => (
              <li
                key={feature}
                style={{ "--i": i }}
                className="pricing-plan__line"
              >
                <Check size={16} />
                {feature}
              </li>
            ))}
          </ul>
          <p
            className="pricing-plan__line pricing-plan__line--delivery"
            style={{ "--i": plan.features.length }}
          >
            <Clock3 size={16} />
            {plan.delivery}
          </p>
        </div>
      </div>
    </m.div>
  );
}

export default function Pricing() {
  const [openPlan, setOpenPlan] = useState(null);
  const gridRef = useRef(null);

  useEffect(() => {
    if (!openPlan)
      gridRef.current.style.setProperty("--grid-open-height", "0px");
  }, [openPlan]);

  return (
    <section className="section pricing-section">
      <div className="container">
        <m.p {...reveal()} className="portfolio-kicker">
          Tarifs
        </m.p>
        <m.h2 {...reveal(0.08)} className="section-title">
          Un prix clair, selon votre projet.
        </m.h2>

        <h3 className="pricing-group">Créer un nouveau site</h3>
        <div
          ref={gridRef}
          className={`pricing-grid${openPlan ? " pricing-grid--open" : ""}`}
        >
          {pricing.map((plan, index) => (
            <Plan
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

        <h3 className="pricing-group pricing-group--quoted">
          Améliorer un site ou créer une application
        </h3>
        <div className="pricing-quoted">
          {quotedPricing.map((offer, index) => (
            <m.div
              key={offer.name}
              {...reveal(index * 0.1)}
              className="offers__row"
            >
              <h4 className="offers__name">{offer.name}</h4>
              <p className="offers__text">{offer.description}</p>
              <p className="offers__price">{offer.price}</p>
            </m.div>
          ))}
        </div>

        <h3 className="pricing-group pricing-group--quoted">
          Après la mise en ligne
        </h3>
        <div className="pricing-quoted">
          <m.div {...reveal()} className="offers__row">
            <h4 className="offers__name">{hosting.name}</h4>
            <p className="offers__text">{hosting.description}</p>
            <p className="offers__price">
              {hosting.price}
              <span className="offers__unit">{hosting.unit}</span>
            </p>
          </m.div>
        </div>

        <p className="pricing-note">
          Le prix exact est confirmé par un devis, après l’appel gratuit de
          20&nbsp;minutes.
        </p>
      </div>
    </section>
  );
}
