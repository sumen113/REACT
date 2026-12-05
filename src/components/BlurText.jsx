import { createElement } from "react";
import { motion } from "motion/react";

// ReactBits-style blur text: each word fades and un-blurs in one after another.
const BlurText = ({
  text,
  delay = 90,
  animateBy = "words",
  className = "",
  as: tag = "p",
}) => {
  const parts = animateBy === "words" ? text.split(" ") : text.split("");

  return createElement(
    tag,
    { className, "aria-label": text },
    parts.map((part, i) => (
        <motion.span
          key={i}
          aria-hidden="true"
          initial={{ filter: "blur(10px)", opacity: 0, y: -24 }}
          animate={{ filter: "blur(0px)", opacity: 1, y: 0 }}
          transition={{
            duration: 0.55,
            delay: (i * delay) / 1000,
            ease: "easeOut",
          }}
          style={{ display: "inline-block", willChange: "transform, filter, opacity" }}
        >
          {part === " " ? " " : part}
          {animateBy === "words" && i < parts.length - 1 ? " " : ""}
        </motion.span>
    ))
  );
};

export default BlurText;
