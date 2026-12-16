import { useEffect, useRef } from 'react';

const FORMULAS = [
  'E = mc²',
  'F = ma',
  '∫ f(x) dx',
  'sin²θ + cos²θ = 1',
  'PV = nRT',
  'E = hν',
  'λ = h / p',
  '1/f = 1/v + 1/u',
  '∇ × B = μ₀J',
  'iℏ ∂Ψ/∂t = ĤΨ',
  'dy/dx = lim Δy/Δx',
  '∑ xᵢ',
  'ΔG = ΔH − TΔS',
  'v² = u² + 2as',
  'e^(iπ) + 1 = 0',
  'C₆H₁₂O₆',
  'ω = 2πf',
  'F = G(m₁m₂)/r²',
];

export default function ScienceCanvasBackground() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    let animationFrameId;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const mouse = { x: -9999, y: -9999 };
    const pulses = [];

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };

    const handleMouseMove = (e) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    };

    const handleMouseLeave = () => {
      mouse.x = -9999;
      mouse.y = -9999;
    };

    const handleClick = (e) => {
      pulses.push({ x: e.clientX, y: e.clientY, radius: 10, alpha: 0.65 });
    };

    window.addEventListener('resize', handleResize);
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseleave', handleMouseLeave);
    window.addEventListener('click', handleClick);

    // 1. Floating Particle Nodes (Constellation)
    const nodeCount = Math.min(75, Math.floor((width * height) / 19000));
    const nodes = Array.from({ length: nodeCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.55,
      vy: (Math.random() - 0.5) * 0.55,
      radius: Math.random() * 1.8 + 1.2,
    }));

    // 2. Dynamic Lifecycle Formulas (Fade In -> Drift -> Fade Out -> Respawn New Formula)
    const formulaCount = Math.min(22, Math.floor(width / 65));
    const createFormulaParticle = (initialDelay = false) => ({
      text: FORMULAS[Math.floor(Math.random() * FORMULAS.length)],
      x: Math.random() * (width - 120) + 60,
      y: Math.random() * (height - 80) + 40,
      vx: (Math.random() - 0.5) * 0.35,
      vy: -0.15 - Math.random() * 0.25, // Gently floats upward
      life: initialDelay ? Math.random() * 300 : 0,
      maxLife: 320 + Math.random() * 240,
      size: Math.floor(Math.random() * 4) + 12,
    });

    const formulaParticles = Array.from({ length: formulaCount }, () =>
      createFormulaParticle(true)
    );

    // Subtle Hexagonal Grid Renderer with Cursor Spotlight
    const drawHexGrid = () => {
      const hexRadius = 44;
      const hexHeight = Math.sqrt(3) * hexRadius;
      const hexWidth = 2 * hexRadius;
      const vertDist = hexHeight;
      const horizDist = hexWidth * 0.75;

      for (let col = -1; col < width / horizDist + 2; col++) {
        for (let row = -1; row < height / vertDist + 2; row++) {
          const cx = col * horizDist;
          const cy = row * vertDist + (col % 2 === 0 ? 0 : vertDist / 2);

          const distToMouse = Math.hypot(cx - mouse.x, cy - mouse.y);
          const spotlight = Math.max(0, 1 - distToMouse / 260);
          const alpha = 0.032 + spotlight * 0.14;

          ctx.beginPath();
          for (let i = 0; i < 6; i++) {
            const angle = (Math.PI / 3) * i;
            const px = cx + hexRadius * Math.cos(angle);
            const py = cy + hexRadius * Math.sin(angle);
            if (i === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.closePath();
          ctx.strokeStyle = `rgba(56, 189, 248, ${alpha})`;
          ctx.lineWidth = spotlight > 0.2 ? 1.2 : 0.8;
          ctx.stroke();
        }
      }
    };

    const render = () => {
      // Deep Midnight Navy Gradient Background
      const bgGrad = ctx.createRadialGradient(
        width * 0.3,
        height * 0.4,
        50,
        width * 0.5,
        height * 0.5,
        Math.max(width, height)
      );
      bgGrad.addColorStop(0, '#0C1628');
      bgGrad.addColorStop(0.55, '#080E1A');
      bgGrad.addColorStop(1, '#050810');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, width, height);

      // Draw Hexagonal Lattice
      drawHexGrid();

      // Soft Cursor Torch Glow
      if (mouse.x > 0 && mouse.y > 0) {
        const glow = ctx.createRadialGradient(mouse.x, mouse.y, 0, mouse.x, mouse.y, 240);
        glow.addColorStop(0, 'rgba(56, 189, 248, 0.12)');
        glow.addColorStop(1, 'rgba(56, 189, 248, 0)');
        ctx.fillStyle = glow;
        ctx.fillRect(0, 0, width, height);
      }

      // Click Ripple Pulses
      for (let i = pulses.length - 1; i >= 0; i--) {
        const p = pulses[i];
        p.radius += 5;
        p.alpha -= 0.015;
        if (p.alpha <= 0) {
          pulses.splice(i, 1);
          continue;
        }
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(125, 211, 252, ${p.alpha})`;
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }

      // Update & Draw Constellation Nodes
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        n.x += n.vx;
        n.y += n.vy;

        if (n.x < 0 || n.x > width) n.vx *= -1;
        if (n.y < 0 || n.y > height) n.vy *= -1;

        // Subtle cursor attraction
        const dxMouse = mouse.x - n.x;
        const dyMouse = mouse.y - n.y;
        const distMouse = Math.hypot(dxMouse, dyMouse);

        if (distMouse < 190) {
          ctx.beginPath();
          ctx.moveTo(n.x, n.y);
          ctx.lineTo(mouse.x, mouse.y);
          ctx.strokeStyle = `rgba(56, 189, 248, ${(1 - distMouse / 190) * 0.45})`;
          ctx.lineWidth = 1;
          ctx.stroke();
        }

        // Node-to-Node Connections
        for (let j = i + 1; j < nodes.length; j++) {
          const n2 = nodes[j];
          const dist = Math.hypot(n.x - n2.x, n.y - n2.y);
          if (dist < 130) {
            ctx.beginPath();
            ctx.moveTo(n.x, n.y);
            ctx.lineTo(n2.x, n2.y);
            ctx.strokeStyle = `rgba(56, 189, 248, ${(1 - dist / 130) * 0.22})`;
            ctx.lineWidth = 0.8;
            ctx.stroke();
          }
        }

        // Draw Glowing Dot
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.radius, 0, Math.PI * 2);
        ctx.fillStyle = distMouse < 180 ? '#7DD3FC' : 'rgba(125, 211, 252, 0.55)';
        ctx.fill();
      }

      // Update & Draw Dynamic Fading Math/Physics Formulas
      for (let i = 0; i < formulaParticles.length; i++) {
        const fp = formulaParticles[i];
        fp.x += fp.vx;
        fp.y += fp.vy;
        fp.life += 1;

        if (fp.life >= fp.maxLife) {
          formulaParticles[i] = createFormulaParticle(false);
          continue;
        }

        // Smooth Sine Fade-In & Fade-Out Curve
        const progress = fp.life / fp.maxLife;
        const fade = Math.sin(progress * Math.PI);

        // Brighten when cursor approaches formula
        const distToMouse = Math.hypot(fp.x - mouse.x, fp.y - mouse.y);
        const hoverBoost = distToMouse < 170 ? (1 - distToMouse / 170) * 0.55 : 0;
        const finalAlpha = Math.min(0.95, fade * 0.34 + hoverBoost);

        if (distToMouse < 160) {
          ctx.beginPath();
          ctx.moveTo(fp.x, fp.y - 4);
          ctx.lineTo(mouse.x, mouse.y);
          ctx.strokeStyle = `rgba(125, 211, 252, ${(1 - distToMouse / 160) * 0.35})`;
          ctx.lineWidth = 0.8;
          ctx.stroke();
        }

        ctx.font = `500 ${fp.size}px "Cambria Math", Georgia, serif`;
        ctx.fillStyle =
          hoverBoost > 0.15
            ? `rgba(186, 230, 253, ${finalAlpha})`
            : `rgba(125, 211, 252, ${finalAlpha})`;
        ctx.fillText(fp.text, fp.x, fp.y);
      }

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseleave', handleMouseLeave);
      window.removeEventListener('click', handleClick);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 w-full h-full pointer-events-none z-0"
    />
  );
}