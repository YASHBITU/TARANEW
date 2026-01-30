import React, { useEffect, useRef } from 'react';

interface SentientBackgroundProps {
  isTalking?: boolean;
}

const SentientBackground: React.FC<SentientBackgroundProps> = ({ isTalking = false }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mouseRef = useRef({ x: -1000, y: -1000 });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let particles: Particle[] = [];
    
    // Mobile Performance Protocol: 70% reduction in particles
    const isMobile = window.innerWidth < 768;
    const particleCount = isMobile ? 35 : 120;
    const connectionDistance = isMobile ? 80 : 120;
    const mouseAttractionRadius = isMobile ? 120 : 250;

    class Particle {
      x: number; y: number; vx: number; vy: number; size: number; color: string;
      constructor(w: number, h: number) {
        this.x = Math.random() * w;
        this.y = Math.random() * h;
        this.vx = (Math.random() - 0.5) * 0.4;
        this.vy = (Math.random() - 0.5) * 0.4;
        this.size = Math.random() * 1.5 + 0.5;
        this.color = Math.random() > 0.8 ? '#D4AF37' : 'rgba(255, 255, 255, 0.2)';
      }
      update(w: number, h: number, mouse: { x: number; y: number }, warp: boolean) {
        const speed = warp ? 4 : 1;
        this.x += this.vx * speed;
        this.y += this.vy * speed;
        const dx = mouse.x - this.x;
        const dy = mouse.y - this.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        if (distance < mouseAttractionRadius) {
          const force = (mouseAttractionRadius - distance) / mouseAttractionRadius;
          this.x += (dx / distance) * force * 1.5;
          this.y += (dy / distance) * force * 1.5;
        }
        if (this.x < 0) this.x = w; if (this.x > w) this.x = 0;
        if (this.y < 0) this.y = h; if (this.y > h) this.y = 0;
      }
      draw(c: CanvasRenderingContext2D) {
        c.beginPath();
        c.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        c.fillStyle = this.color;
        c.fill();
      }
    }

    const init = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      canvas.width = w;
      canvas.height = h;
      particles = [];
      for (let i = 0; i < particleCount; i++) particles.push(new Particle(w, h));
    };

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.lineWidth = 0.5;
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < connectionDistance) {
            ctx.strokeStyle = `rgba(212, 175, 55, ${(1 - dist / connectionDistance) * 0.15})`;
            ctx.beginPath();
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.stroke();
          }
        }
        particles[i].update(canvas.width, canvas.height, mouseRef.current, isTalking);
        particles[i].draw(ctx);
      }
      animationFrameId = requestAnimationFrame(animate);
    };

    window.addEventListener('resize', init);
    init(); animate();
    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', init);
    };
  }, [isTalking]);

  return <canvas ref={canvasRef} className="fixed inset-0 z-0 bg-[#020202] pointer-events-none" />;
};

export default SentientBackground;