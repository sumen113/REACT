// ReactBits-style gradient text: colours slowly slide through the text.
const GradientText = ({ children, className = "", speed = 6 }) => (
  <span
    className={`gradient-text ${className}`}
    style={{ animationDuration: `${speed}s` }}
  >
    {children}
  </span>
);

export default GradientText;
