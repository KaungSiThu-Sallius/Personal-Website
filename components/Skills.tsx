import React, { useEffect, useRef, useState } from 'react';
import { SKILLS } from '../constants';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { Database, Code, BarChart3, PieChart } from 'lucide-react';

interface SpringState {
  x: number;
  y: number;
  vx: number;
  vy: number;
  scale: number;
  vScale: number;
  tx: number;
  ty: number;
  tScale: number;
}

const getIcon = (category: string) => {
  switch (category) {
    case 'Core': return <Code size={16} />;
    case 'Tools': return <Database size={16} />;
    case 'Analysis': return <BarChart3 size={16} />;
    default: return <PieChart size={16} />;
  }
};

const Skills: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const pillRefs = useRef<(HTMLDivElement | null)[]>([]);
  const springsRef = useRef<SpringState[]>(
    SKILLS.map(() => ({ x: 0, y: 0, vx: 0, vy: 0, scale: 1, vScale: 0, tx: 0, ty: 0, tScale: 1 }))
  );
  const [visible, setVisible] = useState(false);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.15 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (reducedMotion) return;

    let rafId = 0;
    let lastTime = performance.now();

    const stepSprings = (now: number) => {
      const dt = Math.min(0.033, (now - lastTime) / 1000);
      lastTime = now;

      const stiffness = 210;
      const damping = 16;

      springsRef.current.forEach((s, idx) => {
        const ax = (s.tx - s.x) * stiffness - s.vx * damping;
        const ay = (s.ty - s.y) * stiffness - s.vy * damping;
        const as = (s.tScale - s.scale) * 260 - s.vScale * 18;

        s.vx += ax * dt;
        s.vy += ay * dt;
        s.vScale += as * dt;

        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.scale += s.vScale * dt;

        const el = pillRefs.current[idx];
        if (el) {
          el.style.transform = `translate3d(${s.x.toFixed(2)}px, ${s.y.toFixed(2)}px, 0) scale(${s.scale.toFixed(3)})`;
        }
      });

      rafId = requestAnimationFrame(stepSprings);
    };

    rafId = requestAnimationFrame(stepSprings);
    return () => cancelAnimationFrame(rafId);
  }, [reducedMotion]);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (reducedMotion) return;
    const INFLUENCE_RADIUS = 135;

    pillRefs.current.forEach((pill, idx) => {
      const s = springsRef.current[idx];
      if (!pill || !s) return;
      const rect = pill.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = e.clientX - cx;
      const dy = e.clientY - cy;
      const dist = Math.hypot(dx, dy);

      const isInside =
        e.clientX >= rect.left &&
        e.clientX <= rect.right &&
        e.clientY >= rect.top &&
        e.clientY <= rect.bottom;

      if (isInside) {
        // Magnetic subtle follow + springy lift on direct hover
        s.tx = dx * 0.14;
        s.ty = dy * 0.18 - 3;
        s.tScale = 1.08;
      } else if (dist < INFLUENCE_RADIUS && dist > 1) {
        // Neighbor pills gently ripple away from cursor
        const strength = (1 - dist / INFLUENCE_RADIUS);
        const push = strength * strength * 11;
        s.tx = -(dx / dist) * push;
        s.ty = -(dy / dist) * push;
        s.tScale = 1 + strength * 0.02;
      } else {
        s.tx = 0;
        s.ty = 0;
        s.tScale = 1;
      }
    });
  };

  const handlePointerLeave = () => {
    springsRef.current.forEach((s) => {
      s.tx = 0;
      s.ty = 0;
      s.tScale = 1;
    });
  };

  const handlePillClick = (idx: number) => {
    if (reducedMotion) return;
    const s = springsRef.current[idx];
    if (!s) return;
    // Playful spring pop impulse on click
    s.vScale += 2.6;
    s.vy -= 90;
  };

  return (
    <section ref={sectionRef} id="skills" className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl font-serif font-bold text-slate-800 mb-4">Technical Expertise</h2>
          <div className="w-20 h-1 bg-sage-400 mx-auto rounded-full"></div>
          <p className="mt-4 text-slate-500 max-w-2xl mx-auto">
            A comprehensive toolkit designed for end-to-end data science workflows.
          </p>
        </div>

        <div className="max-w-4xl mx-auto">
          <div
            ref={gridRef}
            onPointerMove={handlePointerMove}
            onPointerLeave={handlePointerLeave}
            className="flex flex-wrap justify-center gap-4 py-2"
          >
            {SKILLS.map((skill, idx) => (
              <div
                key={skill.name}
                style={{
                  transitionDelay: reducedMotion ? '0ms' : `${Math.min(idx * 35, 420)}ms`,
                }}
                className={`transition-all duration-500 ${
                  visible || reducedMotion
                    ? 'opacity-100 translate-y-0'
                    : 'opacity-0 translate-y-4'
                }`}
              >
                <div
                  ref={(el) => {
                    pillRefs.current[idx] = el;
                  }}
                  onClick={() => handlePillClick(idx)}
                  className="group relative inline-flex items-center px-6 py-3 rounded-full border border-slate-200 bg-slate-50 hover:border-sage-400 hover:bg-white hover:shadow-md transition-colors duration-200 cursor-pointer select-none will-change-transform"
                >
                  <span className="text-sage-400 mr-2 group-hover:text-sage-500 transition-colors">
                    {getIcon(skill.category)}
                  </span>
                  <span className="text-slate-700 font-medium">{skill.name}</span>
                  <span className="absolute -top-1.5 -right-1.5 w-3 h-3 bg-sage-400 rounded-full opacity-0 scale-50 group-hover:opacity-100 group-hover:scale-100 transition-all duration-200"></span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default Skills;
