import { useRef } from "react";
import { useMotionValueEvent, useScroll } from "framer-motion";
import { Star } from "lucide-react";
import { testimonials } from "../data/content";
import { useStillMotion } from "../hooks/useStillMotion";

// Les mots s'éclairent au rythme du défilement.
function Quote({ children }) {
  const ref = useRef(null);
  const still = useStillMotion();
  const words = children.split(" ");
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 0.85", "end 0.5"],
  });
  useMotionValueEvent(scrollYProgress, "change", (progress) => {
    if (!still) ref.current?.style.setProperty("--read", progress * (words.length + 4));
  });

  return (
    <blockquote ref={ref} className="quote__text" style={{ "--read": still ? 999 : 0 }}>
      {words.map((word, index) => (
        <span key={index} style={{ "--i": index }}>
          {word}{" "}
        </span>
      ))}
    </blockquote>
  );
}

export default function Testimonials() {
  return (
    <section className="section bg-[#0d0d0d]">
      <div className="container">
        <h2 className="portfolio-kicker">Témoignages</h2>
        {testimonials.map((testimonial) => (
          <figure key={testimonial.name} className="quote">
            <Quote>{testimonial.content}</Quote>
            <figcaption className="quote__author">
              <img
                src={testimonial.avatar}
                alt={testimonial.avatarAlt || testimonial.name}
                width="48"
                height="48"
                className={`w-12 h-12 ${
                  testimonial.avatarIsLogo
                    ? "rounded-xl border border-[#252525] bg-[#0b0b0b] p-1 object-contain"
                    : "rounded-full object-cover"
                }`}
                loading="lazy"
              />
              <div>
                <div className="font-medium">{testimonial.name}</div>
                <div className="text-sm text-[#a1a1a1]">{testimonial.company}</div>
              </div>
              <div className="quote__stars" role="img" aria-label={`${testimonial.rating} étoiles sur 5`}>
                {Array.from({ length: testimonial.rating }, (_, i) => (
                  <Star key={i} className="w-4 h-4 fill-white" />
                ))}
              </div>
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
