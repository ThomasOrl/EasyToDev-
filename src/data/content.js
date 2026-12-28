export const config = {
  name: "EasyToDev",
  email: "thomas.orlans.pro@gmail.com",
  location: "Belgique",
  socials: {
    github: "https://github.com/ThomasOrl",
    linkedin:
      "https://www.linkedin.com/in/thomas-orlans-6a8434201/?isSelfProfile=true",
  },
};

export const navigation = [
  { href: "#automatisation", label: "Automatisation" },
  { href: "#process", label: "Processus" },
  { href: "#sites-web", label: "Sites web" },
  { href: "#portfolio", label: "Projets" },
  { href: "#faq", label: "FAQ" },
];

export const stats = [
  { value: "20 min", label: "Premier appel gratuit" },
  { value: "100%", label: "Sur mesure" },
  { value: "48 h", label: "Délai de réponse maximum" },
  { value: "Belgique", label: "Et partout à distance" },
];

export const services = [
  {
    scene: "showcase",
    title: "Site vitrine",
    description:
      "Une landing page ou un site de plusieurs pages, pour présenter votre activité et recevoir des demandes.",
  },
  {
    scene: "redesign",
    title: "Refonte & optimisation",
    description:
      "Modernisation d'un site existant : design, vitesse, confort sur mobile et prise de contact.",
  },
  {
    scene: "app",
    title: "Application web",
    description:
      "Un outil en ligne à votre image : espace client, suivi, réservations ou tableau de bord. Sur\u00a0devis.",
  },
];

export const automation = {
  intro:
    "On part d'une seule tâche qui vous prend du temps chaque semaine, et on l'automatise avec les outils que vous utilisez déjà.",
  useCases: [
    {
      scene: "inbox",
      title: "Demandes entrantes",
      description:
        "Les e-mails et formulaires sont triés par sujet et par urgence, avec une réponse prête à relire.",
    },
    {
      scene: "quotes",
      title: "Devis et relances",
      description:
        "Les brouillons de devis et les messages de relance sont préparés au bon moment.",
    },
    {
      scene: "encode",
      title: "Documents et encodage",
      description:
        "Les informations d'un document sont reprises dans vos outils, sans copier-coller.",
    },
  ],
  example: [
    {
      title: "Réception",
      description: "Un visiteur remplit le formulaire de votre site.",
    },
    {
      title: "Tri",
      description: "La demande est résumée et classée selon son urgence.",
    },
    {
      title: "Préparation",
      description: "Une réponse adaptée est rédigée en brouillon.",
    },
    {
      title: "Validation",
      description: "Vous relisez, vous corrigez si besoin, vous envoyez.",
    },
  ],
  offers: [
    {
      name: "Première automatisation",
      price: "Dès 500 € HTVA",
      description:
        "Une tâche précise et bien délimitée, pour juger du résultat sans gros engagement.",
    },
    {
      name: "Automatisation sur mesure",
      price: "Dès 1 500 € HTVA",
      description:
        "Plusieurs outils reliés entre eux, avec des règles propres à votre activité.",
    },
    {
      name: "Suivi",
      price: "Sur devis",
      description:
        "Surveillance et ajustements après la mise en place. Facultatif.",
    },
  ],
  guarantees: [
    "Aucun message ne part chez vos clients sans votre validation.",
    "On définit ensemble quelles données sont utilisées et où elles vont.",
    "Si une solution plus simple suffit, je vous le dis.",
  ],
};

export const pricing = [
  {
    name: "Landing page",
    price: 390,
    description: "Une seule page pour présenter une offre et recevoir des demandes.",
    delivery: "Livraison sous 1 semaine",
    features: [
      "1 page",
      "Design à votre image",
      "Adapté au mobile",
      "Chargement rapide",
      "Formulaire de contact",
    ],
    cta: "Démarrer ma page",
    recommended: false,
  },
  {
    name: "Site vitrine",
    price: 990,
    description: "Jusqu’à 5 pages pour présenter toute votre activité.",
    delivery: "Livraison sous 2 à 3 semaines",
    includes: "Tout ce que comprend la Landing page, plus\u00a0:",
    features: [
      "Jusqu’à 5\u00a0pages",
      "Animations modernes",
      "Bases du référencement Google",
      "Support pendant 15\u00a0jours",
    ],
    cta: "Démarrer mon site",
    recommended: true,
    badge: "Le plus choisi",
  },
  {
    name: "Site avancé",
    price: 1990,
    description: "Un site complet, à faire évoluer vous-même.",
    delivery: "Livraison en fonction du projet",
    includes: "Tout ce que comprend le Site vitrine, plus\u00a0:",
    features: [
      "Jusqu’à 10\u00a0pages",
      "Textes, photos et tarifs modifiables",
      "Prise de rendez-vous en ligne",
      "Une page par service, utile pour Google",
      "Animations sur mesure",
      "Prise en main avec vous",
      "Support prioritaire pendant 30\u00a0jours",
    ],
    cta: "Discuter du projet",
    recommended: false,
  },
];

// Pas de prix fixe : le devis dépend de l'existant ou des fonctions.
export const quotedPricing = [
  {
    name: "Refonte & optimisation",
    description:
      "Vous avez déjà un site. Le prix dépend de ce qu'il faut garder ou refaire.",
    price: "Sur devis",
  },
  {
    name: "Application web",
    description:
      "Vous avez besoin d'un outil en ligne. Le prix dépend des fonctions prévues.",
    price: "Sur devis",
  },
];

export const hosting = {
  name: "Nom de domaine & hébergement",
  description:
    "Je m'occupe du déploiement, de l'hébergement et de votre nom de domaine\u00a0: vous n'avez rien à faire. Sur devis pour une application web.",
  price: "10\u00a0€",
  unit: "par mois, TVA comprise",
};

export const portfolio = [
  {
    title: "Mirevio",
    category: "CRM",
    description:
      "Un CRM pour gérer ses clients, ses devis et son planning au même endroit. Facturation via Peppol possible avec un abonnement.",
    image: "/projets/mirevio.webp",
    url: "https://mirevio.netlify.app",
    tags: ["Clients", "Devis", "Planning", "Application web"],
  },
  {
    title: "JarvisAI",
    category: "Plateforme d'apprentissage",
    description:
      "Une plateforme pour apprendre à apprivoiser l'IA en toute sécurité, une mission à la fois.",
    image: "/projets/jarvisai.webp",
    url: "https://jarvisai.be",
    tags: ["IA", "Sécurité", "Apprentissage"],
  },
  {
    title: "Pasyvero",
    category: "Site vitrine",
    description:
      "Un site vitrine dédié à la présentation de produits d’entretien pour l’automobile et le nautisme.",
    image: "/projets/pasyvero.webp",
    url: "https://pasyvero.be",
    tags: ["Automobile", "Nautisme", "Entretien"],
  },
  {
    title: "ForgeYourBody",
    category: "Application de suivi sportif",
    description:
      "Une application pour planifier vos séances, suivre vos performances et mesurer votre progression.",
    image: "/projets/forgeyourbody.webp",
    url: "https://Forgeyourbody.com",
    tags: ["Suivi sportif", "Fitness", "Application web"],
  },
  {
    title: "Stativo",
    category: "Application de suivi de matchs",
    description:
      "Une application pour suivre votre club, consulter ses statistiques et vivre chaque match.",
    image: "/projets/stativo.webp",
    url: "https://stativo.onrender.com/welcome",
    tags: ["Football", "Stats", "Application web"],
  },
];

export const process = [
  {
    step: "01",
    scene: "call",
    title: "Appel gratuit",
    description:
      "20 minutes pour comprendre votre activité et ce qui vous prend du temps.",
  },
  {
    step: "02",
    scene: "plan",
    title: "Proposition",
    description: "Vous recevez une solution claire, avec un prix et un délai.",
  },
  {
    step: "03",
    scene: "build",
    title: "Réalisation",
    description:
      "Je construis votre automatisation ou votre site, et vous testez avec moi.",
  },
  {
    step: "04",
    scene: "launch",
    title: "Mise en route",
    description: "Tout est vérifié, mis en ligne et expliqué simplement.",
  },
];

export const about = {
  title: "Le visage derrière EasyToDev, c'est moi, Thomas.",
  role: "Fondateur d'EasyToDev · Développement web & Automatisation",
  image: "/thomas.webp",
  imageAlt: "Portrait de Thomas, créateur d'EasyToDev",
  paragraphs: [
    "Enfant, j'étais déjà attiré par les ordinateurs et par l'idée que chaque détail pouvait être personnalisé. Tout a commencé avec MSN, Skype, les blogs, et puis Facebook. J'aimais créer, personnaliser et peaufiner chaque détail pour que tout soit exactement comme je l'imaginais.",
    "Avec le temps, cette curiosité est devenue une véritable passion pour le développement et la création numérique.",
    "Même à l'ère de l'intelligence artificielle, j'ai conservé ce même souci du détail. Derrière la rigueur du code et la logique des systèmes, il existe une véritable place pour la créativité, le sens esthétique et les idées. C'est cette dimension humaine qui, selon moi, fait toute la différence.",
    "Aujourd'hui, je mets cette passion au service d'EasyToDev. À travers le développement web et l'automatisation, mon objectif est de concevoir des solutions modernes, utiles et adaptées aux besoins de chaque entreprise.",
  ],
  closing:
    "Derrière chaque projet, il y a avant tout une personne qui prend le temps de comprendre vos besoins et de donner vie à vos idées.",
};

export const whyMe = [
  {
    title: "Partir de vos besoins",
    description: "On commence par la tâche qui vous coûte le plus de temps.",
  },
  {
    title: "Sur mesure",
    description: "Pas de template générique, ni de solution toute faite.",
  },
  {
    title: "Solutions fiables",
    description: "Des outils actuels, testés avant la mise en route.",
  },
  {
    title: "Simple à utiliser",
    description: "Vous gardez vos habitudes, sans formation compliquée.",
  },
  {
    title: "Un seul interlocuteur",
    description: "Automatisation et site web, au même endroit.",
  },
  {
    title: "Communication",
    description: "Un accompagnement clair pendant tout le projet.",
  },
];

export const testimonials = [
  {
    name: "Patrick",
    company: "Pasyvero",
    avatar: "/pasyvero-logo.webp",
    avatarAlt: "Logo Pasyvero",
    avatarIsLogo: true,
    content:
      "Thomas a su comprendre notre activité et présenter clairement notre gamme de produits. Le site reflète l’univers de Pasyvero et facilite la découverte de nos solutions.",
    rating: 5,
  },
];

export const faq = [
  {
    question: "Combien coûte une automatisation ?",
    answer:
      "À partir de 500 € HTVA pour une seule tâche simple, et à partir de 1 500 € HTVA quand plusieurs outils doivent être reliés. Le prix exact est fixé dans un devis après l'appel gratuit.",
  },
  {
    question: "L'IA peut-elle écrire à mes clients sans mon accord ?",
    answer:
      "Non. L'IA prépare des brouillons, et c'est vous qui relisez et validez avant tout envoi.",
  },
  {
    question: "Que deviennent mes données ?",
    answer:
      "Avant de commencer, on définit ensemble quelles données sont nécessaires, quels services les traitent et lesquelles doivent rester en dehors.",
  },
  {
    question: "Combien coûte une landing page ?",
    answer:
      "Les tarifs commencent à 390 € HTVA pour une landing page simple. Chaque projet étant unique, un devis personnalisé est proposé après discussion de vos besoins.",
  },
  {
    question: "Combien de temps faut-il pour réaliser un projet ?",
    answer:
      "Le délai dépend de l’offre choisie : comptez environ une semaine pour une landing page et deux à trois semaines pour un site vitrine. Pour un site avancé, une refonte ou une application web, le calendrier est défini selon les besoins et les fonctionnalités prévues.",
  },
  {
    question: "Est-ce que le design est personnalisé ?",
    answer:
      "Oui, absolument. Chaque projet bénéficie d'un design sur mesure, adapté à votre marque et à vos objectifs. Aucun template n'est utilisé.",
  },
  {
    question: "Utilisez-vous l'IA pour créer les sites ?",
    answer:
      "Oui, j'utilise l'IA au quotidien pour aller plus vite sur certaines tâches. En effet, à l'heure actuelle, il est très rare de trouver un développeur qui s'en passe totalement. L'intelligence artificielle est un outil, pas un remplacement de mon expertise. C'est moi qui conçois votre site, qui relis le code et qui teste tout avant la livraison, sur ordinateur comme sur mobile.",
  },
  {
    question: "Est-ce que le site est responsive ?",
    answer:
      "Oui, tous les sites sont entièrement responsive et optimisés pour offrir une expérience parfaite sur mobile, tablette et desktop.",
  },
  {
    question: "Est-ce que vous vous occupez de la mise en ligne ?",
    answer:
      "Oui. Je m’occupe de la mise en ligne. Le nom de domaine et l’hébergement de votre site coûtent ensuite 10 € TVA comprise par mois. Pour une application web, l’hébergement est sur devis, car il dépend de la base de données et des outils externes utilisés.",
  },
  {
    question:
      "Travaillez-vous avec des entreprises partout en France / Belgique ?",
    answer:
      "Oui, je travaille avec des clients en Belgique, en France et à l'international. Toutes les communications se font à distance via visioconférence.",
  },
  {
    question: "Comment démarrer un projet ?",
    answer:
      "Envoyez-moi un e-mail pour fixer un appel gratuit de 20 minutes. On fait le point sur vos besoins, puis je vous envoie un devis personnalisé.",
  },
];
