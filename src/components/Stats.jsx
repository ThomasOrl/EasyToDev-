import { motion } from "framer-motion";
import { stats } from "../data/content";
import { reveal } from "../lib/reveal";

export default function Stats() {
  return (
    <section className="stats">
      <div className="container stats__grid">
        {stats.map((stat, index) => (
          <motion.div key={stat.label} {...reveal(index * 0.12)} className="stats__item">
            <div className="stats__value">{stat.value}</div>
            <div className="text-[#a1a1a1] text-sm">{stat.label}</div>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
