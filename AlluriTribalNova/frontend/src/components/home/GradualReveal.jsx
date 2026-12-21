import { motion } from "framer-motion";

const EASE = [0.22, 1, 0.36, 1];

// Each word rises into place, going from blurred and transparent to sharp.
const word = {
  hidden: { opacity: 0, y: "0.45em", filter: "blur(8px)" },
  show: { opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: 1.1, ease: EASE } },
};

/** Seconds a line takes to start its last word, so the next line can follow it. */
export function revealLength(text, stagger = 0.11) {
  return text.split(/\s+/).filter(Boolean).length * stagger;
}

/**
 * Reveals a line gradually, word by word, starting after `delay` seconds.
 * accent: { from, className } colours the letters from that position on (e.g. "Nova" in "TribalNova").
 * The text keeps its space while hidden, so nothing around it moves when it appears.
 */
export default function GradualReveal({ text, as = "p", delay = 0, stagger = 0.11, accent, reduceMotion = false, className = "" }) {
  const Tag = motion[as] ?? motion.p;
  const words = [...text.matchAll(/\S+/g)].map((match) => ({ value: match[0], start: match.index }));
  const line = { hidden: {}, show: { transition: { delayChildren: delay, staggerChildren: stagger } } };

  const renderWord = ({ value, start }) => {
    const split = accent ? accent.from - start : -1;
    if (split <= 0 && accent && start >= accent.from) return <span className={accent.className}>{value}</span>;
    if (split > 0 && split < value.length) {
      return <>{value.slice(0, split)}<span className={accent.className}>{value.slice(split)}</span></>;
    }
    return value;
  };

  return (
    <Tag className={`block ${className}`} variants={line} initial={reduceMotion ? false : "hidden"} animate="show">
      {words.map((item, index) => (
        <span key={`${index}-${item.value}`}>
          <motion.span className="inline-block" variants={word}>{renderWord(item)}</motion.span>
          {index < words.length - 1 && " "}
        </span>
      ))}
    </Tag>
  );
}
