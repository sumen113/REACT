// ReactBits-style shiny text: a highlight sweeps across the text.
const ShinyText = ({ text, speed = 4, className = "" }) => (
  <span
    className={`shiny-text ${className}`}
    style={{ animationDuration: `${speed}s` }}
  >
    {text}
  </span>
);

export default ShinyText;
