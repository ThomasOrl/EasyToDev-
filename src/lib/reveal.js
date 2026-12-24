// Apparition douce, commune à toutes les sections.
export const reveal = (delay = 0) => ({
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "0px 0px -8% 0px" },
  transition: { duration: 1.1, delay, ease: [0.22, 1, 0.36, 1] },
});
