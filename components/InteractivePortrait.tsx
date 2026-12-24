import React, { useEffect, useRef } from 'react';
import { useReducedMotion } from '../hooks/useReducedMotion';

interface InteractivePortraitProps {
  src: string;
  alt: string;
}

const MAX_EYE_X = 7.2;
const MAX_EYE_Y = 3.6;
const MAX_TILT_DEG = 10.5;

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

/**
 * Renders the user's real portrait with smooth 60fps cursor-tracking eyes,
 * natural periodic blinking, and subtle 3D head tilt.
 */
const InteractivePortrait: React.FC<InteractivePortraitProps> = ({ src, alt }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const leftIrisRef = useRef<SVGGElement>(null);
  const rightIrisRef = useRef<SVGGElement>(null);
  const leftLidRef = useRef<SVGGElement>(null);
  const rightLidRef = useRef<SVGGElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);

  const targetRef = useRef({ nx: 0, ny: 0 });
  const currentRef = useRef({ nx: 0, ny: 0 });
  const blinkProgressRef = useRef(0);
  const isBlinkingRef = useRef(false);
  const blinkPhaseRef = useRef<'idle' | 'closing' | 'opening'>('idle');
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (reducedMotion) return;

    const handlePointerMove = (e: PointerEvent) => {
      const el = containerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;

      const dx = e.clientX - cx;
      const dy = e.clientY - cy;
      // Normalize over a tighter viewport radius for more expressive eye & tilt motion
      const radiusX = Math.max(window.innerWidth * 0.32, 200);
      const radiusY = Math.max(window.innerHeight * 0.32, 190);

      // Soft non-linear curve (tanh-like) so nearby movement feels responsive without snapping
      const rawX = dx / radiusX;
      const rawY = dy / radiusY;
      targetRef.current.nx = Math.tanh(rawX * 1.65);
      targetRef.current.ny = Math.tanh(rawY * 1.65);
    };

    const handlePointerLeave = () => {
      targetRef.current.nx = 0;
      targetRef.current.ny = 0;
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    document.addEventListener('mouseleave', handlePointerLeave);

    let rafId = 0;
    let lastTime = performance.now();

    const triggerBlink = () => {
      if (!isBlinkingRef.current) {
        isBlinkingRef.current = true;
        blinkPhaseRef.current = 'closing';
      }
    };

    // Natural irregular blink interval (4s - 6.8s)
    let blinkTimeoutId = window.setTimeout(function scheduleNextBlink() {
      triggerBlink();
      blinkTimeoutId = window.setTimeout(scheduleNextBlink, 4000 + Math.random() * 2800);
    }, 3200);

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      // Smooth exponential damping (~60fps)
      const followRate = 1 - Math.exp(-14 * dt);
      currentRef.current.nx += (targetRef.current.nx - currentRef.current.nx) * followRate;
      currentRef.current.ny += (targetRef.current.ny - currentRef.current.ny) * followRate;

      const { nx, ny } = currentRef.current;
      const eyeX = clamp(nx * MAX_EYE_X, -MAX_EYE_X, MAX_EYE_X);
      const eyeY = clamp(ny * MAX_EYE_Y, -MAX_EYE_Y, MAX_EYE_Y);

      if (leftIrisRef.current) {
        leftIrisRef.current.setAttribute('transform', `translate(${eyeX.toFixed(2)}, ${eyeY.toFixed(2)})`);
      }
      if (rightIrisRef.current) {
        rightIrisRef.current.setAttribute('transform', `translate(${eyeX.toFixed(2)}, ${eyeY.toFixed(2)})`);
      }

      // Eyelid blink animation (~75ms close, ~95ms open)
      if (isBlinkingRef.current) {
        if (blinkPhaseRef.current === 'closing') {
          blinkProgressRef.current += dt * 13.5;
          if (blinkProgressRef.current >= 1) {
            blinkProgressRef.current = 1;
            blinkPhaseRef.current = 'opening';
          }
        } else if (blinkPhaseRef.current === 'opening') {
          blinkProgressRef.current -= dt * 10.0;
          if (blinkProgressRef.current <= 0) {
            blinkProgressRef.current = 0;
            blinkPhaseRef.current = 'idle';
            isBlinkingRef.current = false;
          }
        }

        const p = blinkProgressRef.current;
        const eased = p * p * (3 - 2 * p);
        const leftShift = -29 + eased * 29;
        const rightShift = -29 + eased * 29;
        if (leftLidRef.current) {
          leftLidRef.current.setAttribute('transform', `translate(0, ${leftShift.toFixed(2)})`);
          leftLidRef.current.setAttribute('opacity', p > 0.02 ? '1' : '0');
        }
        if (rightLidRef.current) {
          rightLidRef.current.setAttribute('transform', `translate(0, ${rightShift.toFixed(2)})`);
          rightLidRef.current.setAttribute('opacity', p > 0.02 ? '1' : '0');
        }
      }

      // Subtle 3D portrait tilt toward cursor
      if (cardRef.current) {
        const rotY = nx * MAX_TILT_DEG;
        const rotX = -ny * (MAX_TILT_DEG * 0.9);
        cardRef.current.style.transform =
          `perspective(820px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg)`;
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      clearTimeout(blinkTimeoutId);
      window.removeEventListener('pointermove', handlePointerMove);
      document.removeEventListener('mouseleave', handlePointerLeave);
    };
  }, [reducedMotion]);

  const handleClick = () => {
    if (reducedMotion || isBlinkingRef.current) return;
    isBlinkingRef.current = true;
    blinkPhaseRef.current = 'closing';
  };

  if (reducedMotion) {
    return (
      <div className="relative mb-8 group">
        <div className="absolute inset-0 bg-sage-400 rounded-full blur opacity-20 group-hover:opacity-30 transition-opacity duration-500" />
        <img
          src={src}
          alt={alt}
          width="1122"
          height="1402"
          fetchPriority="high"
          className="relative w-40 h-40 md:w-48 md:h-48 rounded-full object-cover border-4 border-white shadow-xl transition-transform duration-500 group-hover:scale-105"
        />
      </div>
    );
  }

  return (
    <div ref={containerRef} className="relative mb-8 group select-none">
      <div className="absolute inset-0 bg-sage-400 rounded-full blur opacity-20 group-hover:opacity-35 transition-opacity duration-500" />

      <div>
        <div
          ref={cardRef}
          onClick={handleClick}
          role="img"
          aria-label={alt}
          className="relative w-40 h-40 md:w-48 md:h-48 rounded-full overflow-hidden border-4 border-white shadow-xl transition-[box-shadow] duration-300 group-hover:shadow-2xl cursor-pointer will-change-transform"
          style={{ transformStyle: 'preserve-3d' }}
        >
        {/* SVG locks base photo + sclera + moving irises + blink lids to the exact 1122x1402 coordinate space */}
        <svg
          viewBox="0 140 1122 1122"
          className="w-full h-full block pointer-events-none"
          aria-hidden="true"
        >
          <defs>
            {/* Left eye opening (viewer left) */}
            <clipPath id="left-eye-clip">
              <path d="M 426.5 555.2 C 435 548.5, 449 545.8, 459 545.8 C 470 545.8, 480.5 551.2, 486.5 558.5 C 479.5 566.5, 469 570.5, 458 570.8 C 446.5 570.6, 434.5 563.5, 426.5 555.2 Z" />
            </clipPath>

            {/* Right eye opening (viewer right) */}
            <clipPath id="right-eye-clip">
              <path d="M 629.5 554.8 C 637 547.5, 648.5 542.5, 660 542.3 C 672.5 542.3, 683.5 546.5, 691.5 552.0 C 683.5 560.5, 672.5 565.5, 659.5 566.5 C 647.5 566.3, 636.5 561.2, 629.5 554.8 Z" />
            </clipPath>

            {/* Soft upper eyelid shadow so irises sit naturally behind eyelashes */}
            <linearGradient id="upper-lid-shadow" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1d1210" stopOpacity="0.34" />
              <stop offset="32%" stopColor="#1d1210" stopOpacity="0.10" />
              <stop offset="100%" stopColor="#1d1210" stopOpacity="0" />
            </linearGradient>
          </defs>

          {/* Base untouched portrait */}
          <image
            href={src}
            x="0"
            y="0"
            width="1122"
            height="1402"
            preserveAspectRatio="none"
          />

          {/* Left Eye Socket Layer */}
          <g clipPath="url(#left-eye-clip)">
            <image
              href="/assets/eye-rig/left-sclera.png"
              x="418"
              y="538"
              width="80"
              height="40"
              preserveAspectRatio="none"
            />
            <g ref={leftIrisRef}>
              <image
                href="/assets/eye-rig/left-iris.png"
                x="436.5"
                y="530.5"
                width="48"
                height="48"
                preserveAspectRatio="none"
              />
            </g>
            <rect x="424" y="544" width="66" height="14" fill="url(#upper-lid-shadow)" />
            <g ref={leftLidRef} opacity="0" transform="translate(0, -29)">
              <image
                href="/assets/eye-rig/left-eyelid.png"
                x="418"
                y="538"
                width="80"
                height="36"
                preserveAspectRatio="none"
              />
            </g>
          </g>

          {/* Right Eye Socket Layer */}
          <g clipPath="url(#right-eye-clip)">
            <image
              href="/assets/eye-rig/right-sclera.png"
              x="620"
              y="534"
              width="80"
              height="40"
              preserveAspectRatio="none"
            />
            <g ref={rightIrisRef}>
              <image
                href="/assets/eye-rig/right-iris.png"
                x="633.5"
                y="526.5"
                width="48"
                height="48"
                preserveAspectRatio="none"
              />
            </g>
            <rect x="628" y="540" width="66" height="14" fill="url(#upper-lid-shadow)" />
            <g ref={rightLidRef} opacity="0" transform="translate(0, -29)">
              <image
                href="/assets/eye-rig/right-eyelid.png"
                x="620"
                y="534"
                width="80"
                height="36"
                preserveAspectRatio="none"
              />
            </g>
          </g>
        </svg>
        </div>
      </div>
    </div>
  );
};

export default InteractivePortrait;
