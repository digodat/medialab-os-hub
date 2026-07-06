export interface CurveConfig {
  name: string
  tag: string
  particleCount: number
  trailSpan: number
  durationMs: number
  pulseDurationMs: number
  rotationDurationMs: number
  strokeWidth: number
  rotate: boolean
  [key: string]: unknown
  point: (progress: number, detailScale: number, config: CurveConfig) => { x: number; y: number }
}

export const roseFourCurve: CurveConfig = {
  name: 'Rose Four',
  tag: 'r = a cos(4θ)',
  roseA: 9.2,
  roseABoost: 0.6,
  roseBreathBase: 0.72,
  roseBreathBoost: 0.28,
  roseScale: 3.25,
  rotate: true,
  particleCount: 78,
  trailSpan: 0.32,
  durationMs: 5400,
  rotationDurationMs: 28000,
  pulseDurationMs: 4500,
  strokeWidth: 4.6,
  point(progress, detailScale, config) {
    const t = progress * Math.PI * 2
    const a = (config.roseA as number) + detailScale * (config.roseABoost as number)
    const r =
      a *
      ((config.roseBreathBase as number) + detailScale * (config.roseBreathBoost as number)) *
      Math.cos(4 * t)
    return {
      x: 50 + Math.cos(t) * r * (config.roseScale as number),
      y: 50 + Math.sin(t) * r * (config.roseScale as number),
    }
  },
}

// Kept as an array so MathCurveLoader can keep the same lookup API.
export const curveConfigs: CurveConfig[] = [roseFourCurve]
