import { useEffect, useRef } from "react";

// ReactBits-style click spark: little lines burst out wherever you click.
const ClickSpark = ({
  children,
  sparkCount = 8,
  sparkSize = 10,
  sparkRadius = 18,
  duration = 450,
  className = "",
}) => {
  const canvasRef = useRef(null);
  const sparks = useRef([]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const parent = canvas?.parentElement;
    if (!canvas || !parent) return;
    const ctx = canvas.getContext("2d");

    const resize = () => {
      const { width, height } = parent.getBoundingClientRect();
      canvas.width = width;
      canvas.height = height;
    };
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(parent);

    let frame;
    const draw = (time) => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      sparks.current = sparks.current.filter((s) => {
        const progress = (time - s.start) / duration;
        if (progress >= 1) return false;
        const ease = progress * (2 - progress);
        const dist = ease * sparkRadius;
        const len = sparkSize * (1 - ease);
        ctx.strokeStyle = s.color;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(s.x + dist * Math.cos(s.angle), s.y + dist * Math.sin(s.angle));
        ctx.lineTo(
          s.x + (dist + len) * Math.cos(s.angle),
          s.y + (dist + len) * Math.sin(s.angle)
        );
        ctx.stroke();
        return true;
      });
      frame = requestAnimationFrame(draw);
    };
    frame = requestAnimationFrame(draw);

    const onClick = (e) => {
      const rect = parent.getBoundingClientRect();
      const color =
        getComputedStyle(document.documentElement)
          .getPropertyValue("--text")
          .trim() || "#fff";
      const now = performance.now();
      for (let i = 0; i < sparkCount; i++) {
        sparks.current.push({
          x: e.clientX - rect.left,
          y: e.clientY - rect.top,
          angle: (2 * Math.PI * i) / sparkCount,
          start: now,
          color,
        });
      }
    };
    parent.addEventListener("click", onClick);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      parent.removeEventListener("click", onClick);
    };
  }, [sparkCount, sparkSize, sparkRadius, duration]);

  return (
    <>
      <canvas
        ref={canvasRef}
        className={className}
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          pointerEvents: "none",
          zIndex: 5,
        }}
      />
      {children}
    </>
  );
};

export default ClickSpark;
