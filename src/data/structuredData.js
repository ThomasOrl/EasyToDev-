import { automation, config, pricing, quotedPricing } from "./content";

// Données lues par Google (schema.org), ajoutées à la page par scripts/prerender.mjs.
const url = "https://easytodev.net/";

const service = (name, description, price) => ({
  "@type": "Offer",
  itemOffered: { "@type": "Service", name, description },
  ...(price && {
    priceSpecification: {
      "@type": "PriceSpecification",
      price,
      priceCurrency: "EUR",
      valueAddedTaxIncluded: false,
    },
  }),
});

export const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": `${url}#site`,
      url,
      name: config.name,
      inLanguage: "fr-BE",
      publisher: { "@id": `${url}#activite` },
    },
    {
      "@type": "ProfessionalService",
      "@id": `${url}#activite`,
      name: config.name,
      url,
      image: `${url}og-image.jpg`,
      logo: `${url}apple-touch-icon.png`,
      description:
        "Automatisation, IA et création de sites web pour indépendants et petites entreprises.",
      address: { "@type": "PostalAddress", addressCountry: "BE" },
      areaServed: ["Belgique", "France"].map((name) => ({ "@type": "Country", name })),
      sameAs: [config.socials.github, config.socials.linkedin.split("?")[0]],
      hasOfferCatalog: {
        "@type": "OfferCatalog",
        name: "Services",
        itemListElement: [
          ...automation.offers.map((o) => service(o.name, o.description)),
          ...pricing.map((o) => service(o.name, o.description, o.price)),
          ...quotedPricing.map((o) => service(o.name, o.description)),
        ],
      },
    },
  ],
};
