import { motion, useReducedMotion } from "framer-motion";
import { CircleCheck, FileText, Inbox, ListFilter } from "lucide-react";

// Projection isométrique : x part vers la droite, y vers la gauche, z vers le haut.
const COS = Math.cos(Math.PI / 6);
const SIN = 0.5;
const ORIGIN = { x: 330, y: 250 };

const iso = (x, y, z = 0) => [
  ORIGIN.x + (x - y) * COS,
  ORIGIN.y + (x + y) * SIN - z,
];
const points = (...list) => list.map((p) => iso(...p).join(",")).join(" ");
const pathFrom = (list) =>
  list.map((p, i) => `${i ? "L" : "M"}${iso(...p).join(" ")}`).join(" ");

// Matrices pour poser un contenu à plat sur une face.
const topPlane = (x, y, z) => {
  const [e, f] = iso(x, y, z);
  return `matrix(${COS} ${SIN} ${-COS} ${SIN} ${e} ${f})`;
};
const frontPlane = (x, y, z) => {
  const [e, f] = iso(x, y, z);
  return `matrix(${COS} ${SIN} 0 1 ${e} ${f})`;
};

const ACCENT = "#8ab8dc";
const BLOCK = { w: 104, d: 104, h: 40 };

const blocks = [
  { label: "Réception", icon: Inbox, cx: -60, cy: 155 },
  { label: "Tri", icon: ListFilter, cx: -60, cy: -60 },
  { label: "Préparation", icon: FileText, cx: 135, cy: 205 },
  { label: "Validation", icon: CircleCheck, cx: 276, cy: 103 },
];

const flow = [
  [-60, 155],
  [-60, -60],
  [135, -60],
  [135, 205],
  [276, 205],
  [276, 103],
  [276, -70],
];

const smallCubes = [
  { cx: -190, cy: 20 },
  { cx: 40, cy: 330 },
];

const crosses = [
  [-150, -120],
  [60, 90],
  [230, 330],
  [-180, 260],
  [380, 20],
  [20, -170],
];

const PANEL = { x: 200, y: -90, w: 190, z0: 40, h: 190 };

function Block({ x, y, w, d, h, label, Icon, accent = true }) {
  return (
    <g>
      <polygon
        points={points([x - 8, y - 8, 0], [x + w + 8, y - 8, 0], [x + w + 8, y + d + 8, 0], [x - 8, y + d + 8, 0])}
        fill="rgba(255,255,255,0.015)"
        stroke="rgba(255,255,255,0.08)"
        strokeDasharray="3 4"
      />
      {/* Face droite */}
      <polygon
        points={points([x + w, y, 0], [x + w, y + d, 0], [x + w, y + d, h], [x + w, y, h])}
        fill="#0d0d0d"
        stroke="rgba(255,255,255,0.16)"
      />
      {/* Face avant */}
      <polygon
        points={points([x, y + d, 0], [x + w, y + d, 0], [x + w, y + d, h], [x, y + d, h])}
        fill="#111"
        stroke="rgba(255,255,255,0.16)"
      />
      {accent && (
        <polygon
          points={points([x, y + d, 0], [x + w * 0.55, y + d, 0], [x + w * 0.55, y + d, h], [x, y + d, h])}
          fill="url(#hero-face-accent)"
        />
      )}
      {/* Face du dessus */}
      <polygon
        points={points([x, y, h], [x + w, y, h], [x + w, y + d, h], [x, y + d, h])}
        fill="#1a1a1a"
        stroke="rgba(255,255,255,0.24)"
      />
      {w > 60 && (
        <polygon
          points={points([x + 10, y + 10, h], [x + w - 10, y + 10, h], [x + w - 10, y + d - 10, h], [x + 10, y + d - 10, h])}
          fill="none"
          stroke="rgba(255,255,255,0.1)"
          strokeDasharray="4 4"
        />
      )}
      {Icon && (
        <g transform={topPlane(x, y, h)}>
          <Icon
            x={w / 2 - 18}
            y={d / 2 - 18}
            width={36}
            height={36}
            color={ACCENT}
            strokeWidth={1.6}
          />
        </g>
      )}
      {label && (
        <g transform={frontPlane(x, y + d, h)}>
          <text
            x={10}
            y={h / 2 + 4}
            fill="#bdbdbd"
            fontSize="11"
            fontWeight="500"
            letterSpacing="0.02em"
          >
            {label}
          </text>
        </g>
      )}
      {w > 60 &&
        [0, 1, 2].map((i) => {
          const [cx, cy] = iso(x + w, y + d - 18 - i * 10, h / 2);
          return (
            <circle
              key={i}
              cx={cx}
              cy={cy}
              r={1.6}
              fill={i === 0 ? ACCENT : "rgba(255,255,255,0.35)"}
            />
          );
        })}
    </g>
  );
}

function Panel() {
  const { x, y, w, z0, h } = PANEL;
  const depth = 8;
  return (
    <g>
      {/* Tranche du panneau */}
      <polygon
        points={points([x + w, y - depth, z0], [x + w, y, z0], [x + w, y, z0 + h], [x + w, y - depth, z0 + h])}
        fill="url(#hero-panel-edge)"
      />
      <polygon
        points={points([x, y, z0], [x + w, y, z0], [x + w, y, z0 + h], [x, y, z0 + h])}
        fill="rgba(17,17,17,0.92)"
        stroke="rgba(255,255,255,0.16)"
      />
      <g transform={frontPlane(x, y, z0 + h)}>
        <rect x={16} y={16} width={18} height={18} rx={4} fill={ACCENT} opacity="0.9" />
        <path d="M21 25.5l2.5 2.5 5-5" stroke="#0a0a0a" strokeWidth="1.8" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <text x={42} y={29} fill="#f5f5f5" fontSize="12" fontWeight="600">
          Nouvelle demande
        </text>

        <rect x={16} y={48} width={w - 32} height={66} rx={6} fill="rgba(255,255,255,0.03)" stroke="rgba(255,255,255,0.08)" />
        <text fill="#a1a1a1" fontSize="10.5">
          <tspan x={26} y={68}>Résumer la demande</tspan>
          <tspan x={26} y={84}>et préparer une</tspan>
          <tspan x={26} y={100}>réponse.</tspan>
        </text>

        <rect x={16} y={128} width={w - 32} height={26} rx={6} fill="rgba(138,184,220,0.08)" stroke="rgba(138,184,220,0.25)" />
        <circle cx={30} cy={141} r={3} fill={ACCENT} />
        <text x={40} y={145} fill={ACCENT} fontSize="10.5" fontWeight="500">
          Brouillon prêt à relire
        </text>
      </g>
    </g>
  );
}

export default function HeroIllustration({ className = "" }) {
  const reduceMotion = useReducedMotion();
  const flowPath = pathFrom(flow);

  const gridLines = [];
  for (let v = -240; v <= 480; v += 40) {
    gridLines.push(pathFrom([[v, -240], [v, 440]]));
    gridLines.push(pathFrom([[-240, v], [480, v]]));
  }

  return (
    <div className={`hero-illustration ${className}`} aria-hidden="true">
      <svg viewBox="30 50 740 465" role="presentation" focusable="false">
        <defs>
          <radialGradient id="hero-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={ACCENT} stopOpacity="0.2" />
            <stop offset="100%" stopColor={ACCENT} stopOpacity="0" />
          </radialGradient>
          <radialGradient id="hero-fade" cx="50%" cy="48%" r="52%">
            <stop offset="55%" stopColor="#fff" stopOpacity="1" />
            <stop offset="100%" stopColor="#fff" stopOpacity="0" />
          </radialGradient>
          <mask id="hero-grid-mask">
            <rect x="30" y="50" width="740" height="465" fill="url(#hero-fade)" />
          </mask>
          <linearGradient id="hero-face-accent" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor={ACCENT} stopOpacity="0.38" />
            <stop offset="100%" stopColor={ACCENT} stopOpacity="0" />
          </linearGradient>
          <linearGradient id="hero-panel-edge" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={ACCENT} stopOpacity="0.55" />
            <stop offset="100%" stopColor={ACCENT} stopOpacity="0.08" />
          </linearGradient>
        </defs>

        <ellipse cx="430" cy="300" rx="320" ry="190" fill="url(#hero-glow)" />

        <g mask="url(#hero-grid-mask)" stroke="rgba(255,255,255,0.065)" fill="none">
          {gridLines.map((d) => (
            <path key={d} d={d} />
          ))}
        </g>

        <g stroke="rgba(255,255,255,0.22)" strokeWidth="1">
          {crosses.map(([cx, cy]) => {
            const [sx, sy] = iso(cx, cy);
            return (
              <path key={`${cx}-${cy}`} d={`M${sx - 5} ${sy}h10M${sx} ${sy - 5}v10`} />
            );
          })}
        </g>

        <path d={flowPath} fill="none" stroke="rgba(255,255,255,0.2)" strokeWidth="1.2" />
        <path
          d={flowPath}
          fill="none"
          stroke={ACCENT}
          strokeOpacity="0.85"
          strokeWidth="1.2"
          strokeDasharray="14 90"
        >
          {!reduceMotion && (
            <animate attributeName="stroke-dashoffset" from="0" to="-208" dur="3s" repeatCount="indefinite" />
          )}
        </path>

        {smallCubes.map(({ cx, cy }, index) => (
          <motion.g
            key={`${cx}-${cy}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.5 + index * 0.1 }}
          >
            <Block x={cx - 18} y={cy - 18} w={36} d={36} h={20} accent={false} />
          </motion.g>
        ))}

        <motion.g
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.9 }}
        >
          <Panel />
        </motion.g>

        {/* Ordre de dessin : de l'arrière vers l'avant */}
        {[...blocks]
          .sort((a, b) => a.cx + a.cy - (b.cx + b.cy))
          .map((block) => (
            <motion.g
              key={block.label}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.7,
                delay: 0.4 + blocks.indexOf(block) * 0.12,
              }}
            >
              <Block
                x={block.cx - BLOCK.w / 2}
                y={block.cy - BLOCK.d / 2}
                {...BLOCK}
                label={block.label}
                Icon={block.icon}
              />
            </motion.g>
          ))}
      </svg>
    </div>
  );
}
