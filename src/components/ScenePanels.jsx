import { motion } from "framer-motion";
import { reveal } from "../lib/reveal";
import SlatView from "./SlatView";

// Trois colonnes, chacune avec sa scène 3D au-dessus du texte.
export default function ScenePanels({ items }) {
  return (
    <div className="panels">
      {items.map((item, index) => (
        <motion.div
          key={item.title}
          {...reveal(index * 0.12)}
          className="panels__item"
          data-slat-zone
        >
          <SlatView scene={item.scene} className="panels__view" />
          <h3 className="panels__title">{item.title}</h3>
          <p className="panels__text">{item.description}</p>
        </motion.div>
      ))}
    </div>
  );
}
