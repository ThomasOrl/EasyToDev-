import { ArrowRight } from "lucide-react";
import HeroIllustration from "./HeroIllustration";

export default function Hero() {
  return (
    <section className="hero min-h-screen flex items-center pt-20">
      <div className="container hero__layout">
        <div className="hero__content">
          {/* Le titre glisse sans fondu : il est lisible dès la première image */}
          <h1 className="enter enter--title text-5xl md:text-6xl font-semibold tracking-tight leading-[1.1] mb-6">
            Moins de tâches répétitives. Plus de temps pour vos clients.
          </h1>

          <p
            className="enter text-xl text-[#a1a1a1] max-w-2xl mb-10"
            style={{ "--delay": "200ms" }}
          >
            J'automatise vos tâches répétitives avec l'IA et vos outils
            actuels. Besoin d'un site&nbsp;? C'est aussi possible.
          </p>

          <div
            className="enter flex flex-wrap gap-4"
            style={{ "--delay": "400ms" }}
          >
            <a href="#automatisation" className="btn btn-secondary">
              Voir ce que j'automatise
            </a>
            <a href="#contact" className="btn btn-primary">
              Réserver un appel gratuit
              <ArrowRight size={18} />
            </a>
          </div>

          <p
            className="enter text-sm text-[#888] mt-8"
            style={{ "--delay": "600ms", "--rise": "0px" }}
          >
            Appel de 20 minutes • Sans engagement • Devis clair
          </p>
        </div>

        <div
          className="enter hero__visual"
          style={{ "--delay": "150ms", "--rise": "0px" }}
        >
          <HeroIllustration />
        </div>
      </div>
    </section>
  );
}
