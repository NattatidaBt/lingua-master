/**
 * Real-Time Mandarin Pitch Contour & Signal Processing Engine (Pure TypeScript)
 * - Time-domain autocorrelation F0 pitch estimation (75–460 Hz human voice range)
 * - Semitone normalization mapped onto the linguistic Chao 1–5 tone scale
 * - Reference tone contours & contour similarity scoring
 */

export interface PitchPoint {
  t: number; // normalized 0..1 progress
  hz: number;
  toneLevel: number; // Chao scale 1.0..5.0
}

export interface ToneComparison {
  score: number; // 0..100
  feedback: string;
  mae: number; // mean absolute error on Chao 1..5 scale
}

const MIN_HZ = 75;
const MAX_HZ = 460;

/**
 * Autocorrelation-based F0 pitch estimator for a single mono PCM frame.
 * Returns fundamental frequency in Hz, or null when unvoiced/silent.
 */
export function detectPitchHz(buffer: Float32Array, sampleRate: number, minRms = 0.015): number | null {
  const n = buffer.length;
  if (n < 64 || sampleRate <= 0) return null;

  let rms = 0;
  for (let i = 0; i < n; i++) rms += buffer[i] * buffer[i];
  rms = Math.sqrt(rms / n);
  if (rms < minRms) return null;

  const minLag = Math.max(2, Math.floor(sampleRate / MAX_HZ));
  const maxLag = Math.min(n - 2, Math.floor(sampleRate / MIN_HZ));
  if (maxLag <= minLag) return null;

  let bestLag = -1;
  let bestCorr = 0;
  let energy0 = 0;
  for (let i = 0; i < n; i++) energy0 += buffer[i] * buffer[i];
  if (energy0 === 0) return null;

  for (let lag = minLag; lag <= maxLag; lag++) {
    let corr = 0;
    let energyLag = 0;
    const len = n - lag;
    for (let i = 0; i < len; i++) {
      const a = buffer[i];
      const b = buffer[i + lag];
      corr += a * b;
      energyLag += b * b;
    }
    const norm = corr / Math.sqrt(energy0 * Math.max(energyLag, 1e-12));
    if (norm > bestCorr) {
      bestCorr = norm;
      bestLag = lag;
    }
  }

  if (bestLag === -1 || bestCorr < 0.55) return null;
  const hz = sampleRate / bestLag;
  return hz >= MIN_HZ && hz <= MAX_HZ ? hz : null;
}

/**
 * Smooth pitch sequence with a 3-point median filter to remove octave glitches.
 */
export function medianSmooth(values: number[]): number[] {
  if (values.length < 3) return [...values];
  return values.map((v, i) => {
    if (i === 0 || i === values.length - 1) return v;
    const win = [values[i - 1], v, values[i + 1]].sort((a, b) => a - b);
    return win[1];
  });
}

/**
 * Normalize an array of Hz values onto the linguistic Chao 1–5 tone scale
 * using semitone distance so male, female, and child voices compare fairly.
 */
export function normalizeToChaoScale(hzSeries: number[]): PitchPoint[] {
  const clean = medianSmooth(hzSeries.filter((h) => h >= MIN_HZ && h <= MAX_HZ));
  if (clean.length === 0) return [];

  const semitones = clean.map((h) => 12 * Math.log2(h));
  const minSt = Math.min(...semitones);
  const maxSt = Math.max(...semitones);
  const span = maxSt - minSt;

  return clean.map((hz, i) => {
    const t = clean.length === 1 ? 0.5 : i / (clean.length - 1);
    const level = span < 1.2 ? 3.2 : 1 + ((semitones[i] - minSt) / span) * 4;
    return { t, hz, toneLevel: Math.max(1, Math.min(5, level)) };
  });
}

/**
 * Generate textbook Chao 1–5 pitch contour for a Mandarin tone sequence.
 * e.g. [1] -> 5-5, [2] -> 3-5, [3] -> 2-1-4, [4] -> 5-1, [3, 3] (sandhi) -> [2, 3]
 */
export function buildReferenceContour(tones: (1 | 2 | 3 | 4 | 5)[], pointsPerSyl = 16): PitchPoint[] {
  if (tones.length === 0) return [];
  const rawLevels: number[] = [];

  tones.forEach((tone, idx) => {
    // Apply display sandhi automatically on consecutive 3rd tones
    const effectiveTone: 1 | 2 | 3 | 4 | 5 =
      tone === 3 && tones[idx + 1] === 3 ? 2 : tone;

    for (let i = 0; i < pointsPerSyl; i++) {
      const p = i / Math.max(1, pointsPerSyl - 1);
      let lvl = 3;
      if (effectiveTone === 1) lvl = 4.85;
      else if (effectiveTone === 2) lvl = 2.8 + 2.0 * Math.pow(p, 0.9);
      else if (effectiveTone === 3) {
        // Low dipping 2-1-4 (half-third when followed by another syllable)
        if (idx < tones.length - 1) lvl = 2.1 - 0.9 * Math.sin(p * Math.PI * 0.75);
        else lvl = p < 0.45 ? 2.2 - 1.15 * (p / 0.45) : 1.05 + 2.65 * ((p - 0.45) / 0.55);
      } else if (effectiveTone === 4) {
        lvl = 4.9 - 3.65 * Math.pow(p, 0.85);
      } else {
        lvl = 2.8 - 0.6 * p;
      }
      rawLevels.push(Math.max(1, Math.min(5, lvl)));
    }
  });

  return rawLevels.map((toneLevel, i) => ({
    t: rawLevels.length === 1 ? 0.5 : i / (rawLevels.length - 1),
    hz: 0,
    toneLevel,
  }));
}

/**
 * Resample a PitchPoint series to N evenly spaced points on Chao 1..5 scale.
 */
function resample(points: PitchPoint[], n: number): number[] {
  if (points.length === 0) return [];
  if (points.length === 1) return Array(n).fill(points[0].toneLevel);
  const out: number[] = [];
  for (let i = 0; i < n; i++) {
    const t = i / Math.max(1, n - 1);
    const pos = t * (points.length - 1);
    const lo = Math.floor(pos);
    const hi = Math.min(points.length - 1, lo + 1);
    const frac = pos - lo;
    out.push(points[lo].toneLevel * (1 - frac) + points[hi].toneLevel * frac);
  }
  return out;
}

/**
 * Compare learner contour against target Chao reference contour.
 */
export function compareToneContours(learner: PitchPoint[], ref: PitchPoint[]): ToneComparison {
  if (learner.length < 4 || ref.length < 2) {
    return { score: 0, mae: 4, feedback: "ข้อมูลเสียงสั้นเกินไป ลองพูดให้ดังและยาวขึ้นอีกนิด" };
  }
  const N = 24;
  const a = resample(learner, N);
  const b = resample(ref, N);
  let sum = 0;
  for (let i = 0; i < N; i++) sum += Math.abs(a[i] - b[i]);
  const mae = sum / N;
  const score = Math.max(0, Math.min(100, Math.round(100 - mae * 28)));

  let feedback = "เส้นระดับเสียงใกล้เคียงต้นแบบมาก ออกเสียงวรรณยุกต์ได้ชัดเจน";
  if (score < 55) feedback = "ทิศทางเสียงยังไม่ตรงกับต้นแบบ ลองฟังเทียบช้า ๆ แล้วเลียนแบบการขึ้น-ลงของเส้นสีเขียว";
  else if (score < 78) feedback = "จับทิศทางหลักได้แล้ว ลองเน้นช่วงขึ้นสูงสุดหรือลงต่ำสุดให้ชัดอีกนิด";

  return { score, mae: Number(mae.toFixed(2)), feedback };
}

/**
 * Deterministic demo learner curve slightly perturbed around the reference
 * so portfolio reviewers can preview live overlay comparison without a mic.
 */
export function buildDemoLearnerContour(ref: PitchPoint[]): PitchPoint[] {
  return ref.map((p, i) => {
    const drift = Math.sin(i * 0.42) * 0.38 + (i / Math.max(1, ref.length)) * 0.12;
    return { t: p.t, hz: 190 + p.toneLevel * 32, toneLevel: Math.max(1, Math.min(5, p.toneLevel + drift)) };
  });
}
