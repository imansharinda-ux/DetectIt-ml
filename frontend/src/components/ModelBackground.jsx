import { memo } from 'react'

function seededRandom(seed) {
  let a = seed
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function buildScene() {
  const rand = seededRandom(21)
  const between = (min, max) => min + rand() * (max - min)
  const pick = (list) => list[Math.floor(rand() * list.length)]

  const layers = [
    [300, 400, 500, 600].map((y) => [1070, y]),
    [250, 340, 450, 560, 650].map((y) => [1180, y]),
    [330, 450, 570].map((y) => [1290, y]),
  ]

  const edges = []
  for (let l = 0; l < 2; l++) {
    for (const p of layers[l]) for (const q of layers[l + 1]) edges.push([p, q])
  }

  const pulses = [...edges]
    .sort(() => rand() - 0.5)
    .slice(0, 16)
    .map(([p, q]) => {
      const dur = between(1.2, 2.4)
      return { path: `M${p[0]} ${p[1]} L${q[0]} ${q[1]}`, dur, begin: -between(0, dur) }
    })

  const nodes = layers.flat().map(([x, y]) => {
    const dur = between(1.5, 3.5)
    return { x, y, dur, begin: -between(0, dur) }
  })

  const inputs = Array.from({ length: 10 }, (_, i) => {
    const sy = Math.round(between(60, 840))
    const ty = layers[0][i % 4][1]
    const d = `M-40 ${sy} C 460 ${sy}, 800 ${ty}, 1070 ${ty}`
    const dots = Array.from({ length: 2 }, () => {
      const dur = between(4, 7)
      return { dur, begin: -between(0, dur), color: pick(['#5cc2ff', '#5cc2ff', '#ffb070']) }
    })
    return { d, dots }
  })

  const outputs = [
    { y: 330, end: 270, color: '#4DB2FF' },
    { y: 570, end: 630, color: '#FF7A1A' },
  ].map(({ y, end, color }) => ({
    d: `M1290 ${y} C 1360 ${y}, 1390 ${end}, 1480 ${end}`,
    color,
  }))

  return { edges, pulses, nodes, inputs, outputs }
}

const scene = buildScene()

function ModelBackground() {
  return (
    <div className="model-bg" aria-hidden="true">
      <div className="model-bg__dots" />
      <svg viewBox="0 0 1440 900" preserveAspectRatio="xMaxYMid slice" className="model-bg__svg">
        <defs>
          <radialGradient id="model-glow" cx="0.82" cy="0.5" r="0.4">
            <stop offset="0" stopColor="#0085F9" stopOpacity="0.22" />
            <stop offset="1" stopColor="#000" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="1440" height="900" fill="url(#model-glow)" />

        <g fill="none" stroke="#2a3a4a" strokeWidth="1">
          {scene.inputs.map((input) => (
            <path key={input.d} d={input.d} />
          ))}
        </g>
        <g>
          {scene.inputs.flatMap((input, i) =>
            input.dots.map((dot, j) => (
              <circle key={`${i}-${j}`} r="2" fill={dot.color}>
                <animateMotion dur={`${dot.dur}s`} begin={`${dot.begin}s`} repeatCount="indefinite" path={input.d} />
                <animate attributeName="opacity" values="0;0.9;0.9;0" keyTimes="0;0.2;0.85;1" dur={`${dot.dur}s`} begin={`${dot.begin}s`} repeatCount="indefinite" />
              </circle>
            )),
          )}
        </g>

        <g stroke="#1f3550" strokeWidth="1">
          {scene.edges.map(([p, q]) => (
            <line key={`${p}-${q}`} x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} />
          ))}
        </g>
        <g>
          {scene.pulses.map((pulse) => (
            <circle key={pulse.path} r="2" fill="#5cc2ff">
              <animateMotion dur={`${pulse.dur}s`} begin={`${pulse.begin}s`} repeatCount="indefinite" path={pulse.path} />
              <animate attributeName="opacity" values="0;1;0" dur={`${pulse.dur}s`} begin={`${pulse.begin}s`} repeatCount="indefinite" />
            </circle>
          ))}
        </g>
        <g>
          {scene.nodes.map((node) => (
            <circle key={`${node.x}-${node.y}`} cx={node.x} cy={node.y} r="5" fill="#050505" stroke="#5cc2ff" strokeWidth="1.4">
              <animate attributeName="stroke-opacity" values="0.4;1;0.4" dur={`${node.dur}s`} begin={`${node.begin}s`} repeatCount="indefinite" />
            </circle>
          ))}
        </g>

        <g>
          {scene.outputs.map((out) => (
            <g key={out.d}>
              <path d={out.d} stroke={out.color} strokeOpacity="0.35" fill="none" />
              {[0, 1, 2, 3, 4].map((j) => (
                <circle key={j} r="3" fill={out.color}>
                  <animateMotion dur="2.4s" begin={`${-j * 0.48}s`} repeatCount="indefinite" path={out.d} />
                </circle>
              ))}
            </g>
          ))}
        </g>
      </svg>
    </div>
  )
}

export default memo(ModelBackground)
