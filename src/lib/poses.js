// Stick-figure keyframes on a 100x100 canvas, facing right, floor at y~92.
// Single source of truth: ExerciseVisualizer animates a -> b, and
// scripts/build-sprite.mjs renders pose `a` into public/assets/moves.svg.

export const SEGMENTS = [
  ['neck', 'hip'], ['neck', 'elbow'], ['elbow', 'hand'],
  ['hip', 'knee'], ['knee', 'foot'], ['hip', 'knee2'], ['knee2', 'foot2'],
]

const STAND = {
  head: [50, 18], neck: [50, 28], hip: [50, 54],
  elbow: [58, 41], hand: [62, 53], knee: [50, 74], foot: [50, 92],
}

const PUSH_UP = {
  head: [80, 44], neck: [72, 50], hip: [42, 66],
  elbow: [72, 66], hand: [72, 90], knee: [26, 78], foot: [10, 90],
}

export const MOVES = {
  squat: {
    label: 'Squat', dur: 2.2,
    a: STAND,
    b: { head: [60, 32], neck: [58, 42], hip: [38, 68], elbow: [68, 48], hand: [80, 46], knee: [62, 70], foot: [56, 92] },
  },
  pushup: {
    label: 'Push-up', dur: 1.8,
    a: PUSH_UP,
    b: { head: [82, 76], neck: [74, 78], hip: [44, 84], elbow: [60, 84], hand: [72, 90], knee: [28, 88], foot: [12, 90] },
  },
  plank: {
    label: 'Plank', dur: 3,
    a: { head: [80, 60], neck: [72, 64], hip: [44, 72], elbow: [72, 88], hand: [80, 88], knee: [28, 78], foot: [10, 88] },
    b: { head: [80, 60], neck: [72, 64], hip: [44, 70], elbow: [72, 88], hand: [80, 88], knee: [28, 77], foot: [10, 88] },
  },
  lunge: {
    label: 'Lunge', dur: 2.4,
    a: { ...STAND, knee2: [50, 74], foot2: [50, 92] },
    b: { head: [54, 28], neck: [52, 38], hip: [48, 62], elbow: [54, 50], hand: [52, 60], knee: [68, 66], foot: [66, 92], knee2: [30, 82], foot2: [14, 92] },
  },
  bridge: {
    label: 'Glute bridge', dur: 2.2,
    a: { head: [10, 82], neck: [20, 84], hip: [46, 86], elbow: [34, 88], hand: [48, 88], knee: [66, 68], foot: [72, 90] },
    b: { head: [10, 82], neck: [20, 84], hip: [46, 62], elbow: [34, 88], hand: [48, 88], knee: [66, 62], foot: [72, 90] },
  },
  pull: {
    label: 'Band row / pull-apart', dur: 1.8,
    a: { ...STAND, elbow: [62, 34], hand: [76, 34] },
    b: { ...STAND, elbow: [40, 36], hand: [56, 38] },
  },
  press: {
    label: 'Overhead press', dur: 2,
    a: { ...STAND, elbow: [58, 38], hand: [58, 26] },
    b: { ...STAND, elbow: [56, 16], hand: [52, 4] },
  },
  mountain: {
    label: 'Mountain climber', dur: 0.9,
    a: { ...PUSH_UP, knee: [26, 78], foot: [10, 90], knee2: [58, 76], foot2: [52, 88] },
    b: { ...PUSH_UP, knee: [58, 76], foot: [52, 88], knee2: [26, 78], foot2: [10, 90] },
  },
  generic: {
    label: 'Move', dur: 1.6,
    a: STAND,
    b: { ...STAND, elbow: [60, 24], hand: [66, 10] },
  },
}

// Map an exercise name (from the AI or the fallback pool) to a move key.
export function resolveMove(name = '') {
  const n = name.toLowerCase()
  if (/mountain|climber/.test(n)) return 'mountain'
  if (/push[\s-]?up/.test(n)) return 'pushup'
  if (/plank/.test(n)) return 'plank'
  if (/squat/.test(n)) return 'squat'
  if (/lunge|split/.test(n)) return 'lunge'
  if (/bridge|hip thrust/.test(n)) return 'bridge'
  if (/press|overhead/.test(n)) return 'press'
  if (/row|pull/.test(n)) return 'pull'
  return 'generic'
}

// Line coordinates for a pose, skipping joints the pose doesn't have.
export function segmentsFor(pose) {
  return SEGMENTS.filter(([p, q]) => pose[p] && pose[q]).map(([p, q]) => ({
    key: `${p}-${q}`, x1: pose[p][0], y1: pose[p][1], x2: pose[q][0], y2: pose[q][1],
  }))
}
