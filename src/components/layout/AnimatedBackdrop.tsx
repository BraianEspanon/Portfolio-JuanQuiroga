import { useReducedMotion } from 'motion/react';

const VERTICAL_INDICES = [-5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5];
const HORIZONTAL_STEPS = [0, 1, 2, 3, 4];
const STATIC_OFFSETS = [34, 92, 184, 310];
const CYCLE_SECONDS = 18;
const LINE_COLOR = '#080c14';

export function AnimatedBackdrop() {
  const prefersReducedMotion = useReducedMotion();

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-surface"
    >
      {/* Halo radial azul profundo inspirado en juanquiroga.carrd.co */}
      <div className="bg-carrd-glow absolute inset-0" />

      {/* Grilla vectorial oscura en perspectiva 3D */}
      <svg
        viewBox="0 0 1440 900"
        preserveAspectRatio="none"
        className="absolute inset-0 h-full w-full"
      >
        <defs>
          <radialGradient id="grid-fade" cx="50%" cy="50%" r="62%">
            <stop offset="0%" stopColor="white" stopOpacity="0.22" />
            <stop offset="35%" stopColor="white" stopOpacity="1" />
            <stop offset="100%" stopColor="white" stopOpacity="0.55" />
          </radialGradient>
          <mask id="grid-mask">
            <rect width="1440" height="900" fill="url(#grid-fade)" />
          </mask>
        </defs>

        <g mask="url(#grid-mask)">
          {/* Líneas radiales espaciadas (celdas más grandes) */}
          {VERTICAL_INDICES.map((i) => {
            const xHorizon = 720 + i * 68;
            const xEdge = 720 + i * 360;
            return (
              <g key={i}>
                <line
                  x1={xHorizon}
                  y1={450}
                  x2={xEdge}
                  y2={900}
                  stroke={LINE_COLOR}
                  strokeOpacity="0.34"
                  strokeWidth="1.25"
                  vectorEffect="non-scaling-stroke"
                />
                <line
                  x1={xHorizon}
                  y1={450}
                  x2={xEdge}
                  y2={0}
                  stroke={LINE_COLOR}
                  strokeOpacity="0.34"
                  strokeWidth="1.25"
                  vectorEffect="non-scaling-stroke"
                />
              </g>
            );
          })}

          {/* Línea sutil de horizonte */}
          <line
            x1={0}
            y1={450}
            x2={1440}
            y2={450}
            stroke={LINE_COLOR}
            strokeOpacity="0.2"
            strokeWidth="1"
            vectorEffect="non-scaling-stroke"
          />

          {/* Líneas horizontales animadas desplazándose lentamente en perspectiva */}
          {prefersReducedMotion
            ? STATIC_OFFSETS.map((offset) => (
                <g key={offset}>
                  <line
                    x1={0}
                    y1={450 + offset}
                    x2={1440}
                    y2={450 + offset}
                    stroke={LINE_COLOR}
                    strokeOpacity="0.34"
                    strokeWidth="1.25"
                    vectorEffect="non-scaling-stroke"
                  />
                  <line
                    x1={0}
                    y1={450 - offset}
                    x2={1440}
                    y2={450 - offset}
                    stroke={LINE_COLOR}
                    strokeOpacity="0.34"
                    strokeWidth="1.25"
                    vectorEffect="non-scaling-stroke"
                  />
                </g>
              ))
            : HORIZONTAL_STEPS.map((step) => {
                const begin = `-${(step * CYCLE_SECONDS) / HORIZONTAL_STEPS.length}s`;
                return (
                  <g key={step}>
                    {/* Plano inferior: horizonte -> abajo */}
                    <line
                      x1={0}
                      y1={450}
                      x2={1440}
                      y2={450}
                      stroke={LINE_COLOR}
                      strokeOpacity="0"
                      strokeWidth="1.25"
                      vectorEffect="non-scaling-stroke"
                    >
                      <animate
                        attributeName="y1"
                        values="450;900"
                        dur={`${CYCLE_SECONDS}s`}
                        begin={begin}
                        repeatCount="indefinite"
                        calcMode="spline"
                        keyTimes="0;1"
                        keySplines="0.55 0.05 0.9 0.35"
                      />
                      <animate
                        attributeName="y2"
                        values="450;900"
                        dur={`${CYCLE_SECONDS}s`}
                        begin={begin}
                        repeatCount="indefinite"
                        calcMode="spline"
                        keyTimes="0;1"
                        keySplines="0.55 0.05 0.9 0.35"
                      />
                      <animate
                        attributeName="stroke-opacity"
                        values="0;0.38;0.28"
                        keyTimes="0;0.4;1"
                        dur={`${CYCLE_SECONDS}s`}
                        begin={begin}
                        repeatCount="indefinite"
                      />
                    </line>

                    {/* Plano superior: horizonte -> arriba */}
                    <line
                      x1={0}
                      y1={450}
                      x2={1440}
                      y2={450}
                      stroke={LINE_COLOR}
                      strokeOpacity="0"
                      strokeWidth="1.25"
                      vectorEffect="non-scaling-stroke"
                    >
                      <animate
                        attributeName="y1"
                        values="450;0"
                        dur={`${CYCLE_SECONDS}s`}
                        begin={begin}
                        repeatCount="indefinite"
                        calcMode="spline"
                        keyTimes="0;1"
                        keySplines="0.55 0.05 0.9 0.35"
                      />
                      <animate
                        attributeName="y2"
                        values="450;0"
                        dur={`${CYCLE_SECONDS}s`}
                        begin={begin}
                        repeatCount="indefinite"
                        calcMode="spline"
                        keyTimes="0;1"
                        keySplines="0.55 0.05 0.9 0.35"
                      />
                      <animate
                        attributeName="stroke-opacity"
                        values="0;0.38;0.28"
                        keyTimes="0;0.4;1"
                        dur={`${CYCLE_SECONDS}s`}
                        begin={begin}
                        repeatCount="indefinite"
                      />
                    </line>
                  </g>
                );
              })}
        </g>
      </svg>

      {/* Viñeta sutil superior/inferior para mantener máxima legibilidad */}
      <div className="bg-carrd-vignette absolute inset-0" />
    </div>
  );
}
