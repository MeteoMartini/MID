/** MID aviation area reference: pure aggregation, not a raw-GRIB admission or a flight authorization. */
export const AVIATION_AREA_WINDOWS = [[0, 9], [9, 18]] as const;
export type Window = typeof AVIATION_AREA_WINDOWS[number];
export type Rank = 0 | 1 | 2 | 3;
export type Frequency = 'NONE' | 'ISOL' | 'LOCL' | 'FRQ' | 'PREV';
export type Ceiling = { kind: 'base'; amslM: number; terrainM: number } | { kind: 'verified-absent' };
export type CloudLayer = { cover: 'FEW' | 'SCT' | 'BKN' | 'OVC'; baseFtAmsl: number; topFtAmsl: number };
export type Condition = { visM: number | null; ceiling: Ceiling | null; ww: number | null; clouds: readonly CloudLayer[] | null };
export type HazardKind = 'icing' | 'turbulence' | 'cb' | 'cat';
export type VerticalLayer = { severity: 1 | 2 | 3 | 4; lower: number; upper: number; reference: 'ft AMSL' | 'FL' };
export type Hazard = { kind: 'verified-absent' } | { kind: 'present'; layers: readonly VerticalLayer[] };
export type Sample = { condition: Condition | null; hazards?: Partial<Record<HazardKind, Hazard | null>> };
export type Grid = { model: 'icon-d2' | 'icon-d2-ruc'; runMs: number; gridSha256: string; cellAreaM2: readonly number[] };
export type Frame = { model: Grid['model']; runMs: number; validMs: number; gridSha256: string; cells: readonly (Sample | null)[] };
export type JetPoint = { lat: number; lon: number; speedKt: number; flightLevel: number };
const HOUR = 3600000, METRES_PER_FOOT = 0.3048;
const fraction = (numerator: number, denominator: number) => Math.min(1, numerator / denominator);
const finite = (n: unknown): n is number => typeof n === 'number' && Number.isFinite(n);
/** Single MID diagnostic policy for both the combined class and quantitative metric details. */
export function aviationMetricRank(kind: 'visibility-m' | 'ceiling-ft-agl', value: number): Rank {
  if (!finite(value) || value < 0) throw new Error('Invalid aviation metric value');
  if (kind === 'visibility-m') return value < 1500 ? 3 : value < 5000 ? 2 : value < 8000 ? 1 : 0;
  if (kind === 'ceiling-ft-agl') return value > 3000 ? 0 : value >= 1500 ? 1 : value >= 500 ? 2 : 3;
  throw new Error('Invalid aviation metric kind');
}
export function frequency(f: number): Frequency {
  if (!finite(f) || f < 0 || f > 1) throw new Error('Invalid area fraction');
  return f === 0 ? 'NONE' : f < .125 ? 'ISOL' : f < .25 ? 'LOCL' : f < .5 ? 'FRQ' : 'PREV';
}
export function ceilingAglFt(c: Ceiling | null): number | null {
  if (!c || c.kind !== 'base' || !finite(c.amslM) || !finite(c.terrainM) || c.amslM < c.terrainM) return null;
  const value = (c.amslM - c.terrainM) / METRES_PER_FOOT;
  return finite(value) ? value : null;
}
// Proposed MID diagnostic bands, not legal SERA VMC minima. VIS is near-surface visibility.
export function conditionRank(c: Condition | null): Rank | null {
  if (!c || !finite(c.visM) || c.visM < 0) return null;
  const h = ceilingAglFt(c.ceiling);
  if (c.ceiling?.kind !== 'verified-absent' && h === null) return null;
  const visibilityRank = aviationMetricRank('visibility-m', c.visM);
  const cloudRank = h === null ? 0 : aviationMetricRank('ceiling-ft-agl', h);
  return Math.max(visibilityRank, cloudRank) as Rank;
}
export function validClouds(layers: readonly CloudLayer[] | null): layers is readonly CloudLayer[] {
  return Array.isArray(layers) && Array.from(layers).every(l => l && ['FEW', 'SCT', 'BKN', 'OVC'].includes(l.cover) && finite(l.baseFtAmsl) && finite(l.topFtAmsl) && l.topFtAmsl >= l.baseFtAmsl);
}
function validate(grid: Grid, window: Window, frames: readonly (Frame | null)[]) {
  if (!['icon-d2', 'icon-d2-ruc'].includes(grid.model) || !Number.isSafeInteger(grid.runMs) || grid.runMs % HOUR !== 0 || !/^[a-f0-9]{64}$/.test(grid.gridSha256) || !grid.cellAreaM2.length || Array.from(grid.cellAreaM2).some(a => !finite(a) || a <= 0)) throw new Error('Invalid expected native grid');
  if (!AVIATION_AREA_WINDOWS.some(w => w[0] === window[0] && w[1] === window[1]) || frames.length !== window[1] - window[0]) throw new Error('Invalid hourly inventory');
  frames.forEach((f, i) => { if (f && (f.model !== grid.model || f.runMs !== grid.runMs || f.gridSha256 !== grid.gridSha256 || f.validMs !== grid.runMs + (window[0] + i) * HOUR || f.cells.length !== grid.cellAreaM2.length)) throw new Error('Foreign model, run, grid, validity or cell count'); });
}
function selectedArea(grid: Grid, indices: readonly number[]) {
  if (!indices.length || new Set(indices).size !== indices.length || indices.some(i => !Number.isInteger(i) || i < 0 || i >= grid.cellAreaM2.length)) throw new Error('Invalid region cell indices');
  return indices.reduce((sum, i) => sum + grid.cellAreaM2[i], 0);
}
function adverseMedian(weights: readonly number[], missing: number, missingRank: Rank, total: number): Rank {
  let sum = 0;
  for (let r = 3; r >= 0; r--) { sum += weights[r] + (r === missingRank ? missing : 0); if (sum >= total / 2) return r as Rank; }
  return 0;
}
/** Caller must provide the complete expected native footprint, even for absent fields/frames.
 * SHA strings alone are not transport evidence: actual original-byte/bitmap checks are upstream.
 * Each hourly snapshot has equal time weight; exact +18 is an end-boundary snapshot, not another hour.
 */
export function summarizeConditions(grid: Grid, window: Window, frames: readonly (Frame | null)[], indices: readonly number[]) {
  validate(grid, window, frames);
  const area = selectedArea(grid, indices), total = area * frames.length;
  if (!finite(total) || total <= 0) throw new Error('Invalid expected area-time');
  const weights = [0, 0, 0, 0], peak = [0, 0, 0, 0], weather = Array<number>(100).fill(0);
  let known = 0, missing = 0, visKnown = 0, ceilingKnown = 0, wxKnown = 0, cloudKnown = 0;
  let minimumVisibility: { value: number; hour: number; cell: number } | null = null, minimumCeiling: { value: number; hour: number; cell: number } | null = null;
  for (let h = 0; h < frames.length; h++) {
    const hourly = [0, 0, 0, 0], f = frames[h];
    for (const i of indices) {
      const a = grid.cellAreaM2[i], c = f?.cells[i]?.condition ?? null, r = conditionRank(c), hour = window[0] + h;
      if (r !== null) { known += a; weights[r] += a; hourly[r] += a; } else missing += a;
      if (!c) continue;
      if (finite(c.visM) && c.visM >= 0) { visKnown += a; if (!minimumVisibility || c.visM < minimumVisibility.value) minimumVisibility = { value: c.visM, hour, cell: i }; }
      const ceiling = ceilingAglFt(c.ceiling);
      if (c.ceiling?.kind === 'verified-absent' || ceiling !== null) ceilingKnown += a;
      if (ceiling !== null && (!minimumCeiling || ceiling < minimumCeiling.value)) minimumCeiling = { value: ceiling, hour, cell: i };
      if (finite(c.ww) && Number.isInteger(c.ww) && c.ww >= 0 && c.ww <= 99) { wxKnown += a; weather[c.ww] += a; }
      if (validClouds(c.clouds)) cloudKnown += a;
    }
    for (let r = 0; r < 4; r++) peak[r] = Math.max(peak[r], fraction(hourly[r], area));
  }
  const low = adverseMedian(weights, missing, 0, total), high = adverseMedian(weights, missing, 3, total);
  let worst = weights.length - 1; while (worst >= 0 && weights[worst] === 0) worst--;
  return { prevailingAtLeast: low === high ? low : null, prevailingRange: [low, high] as const, coverage: fraction(known, total), complete: missing === 0,
    rankFractions: weights.map(w => fraction(w, total)), worstRank: worst < 0 ? null : worst as Rank,
    worstAreaTime: worst < 0 ? null : fraction(weights[worst], total), worstPeakArea: worst < 0 ? null : peak[worst],
    worstPeakQualifier: worst < 0 ? null : frequency(peak[worst]), minimumVisibility, minimumCeiling,
    visibilityCoverage: fraction(visKnown, total), ceilingCoverage: fraction(ceilingKnown, total), weatherCoverage: fraction(wxKnown, total), cloudCoverage: fraction(cloudKnown, total),
    weather: weather.flatMap((w, code) => w > 0 ? [{ code, areaTime: fraction(w, total), qualifier: frequency(fraction(w, total)) }] : []) };
}
export function validHazard(h: Hazard | null | undefined, kind: HazardKind): h is Hazard {
  return !!h && (h.kind === 'verified-absent' || h.kind === 'present' && Array.isArray(h.layers) && h.layers.length > 0 && Array.from(h.layers).every(l => l && Number.isInteger(l.severity) && l.severity >= 1 && l.severity <= (kind === 'cb' ? 1 : 4) && (l.reference === 'FL' || l.reference === 'ft AMSL') && finite(l.lower) && finite(l.upper) && l.upper >= l.lower));
}
/** Only previously qualified hazard classes enter this consumer; it does not infer EDR/icing intensity from proxies. */
export function summarizeHazard(grid: Grid, window: Window, frames: readonly (Frame | null)[], indices: readonly number[], kind: HazardKind) {
  validate(grid, window, frames);
  const area = selectedArea(grid, indices), total = area * frames.length;
  if (!finite(total) || total <= 0) throw new Error('Invalid expected area-time');
  const weights = [0, 0, 0, 0, 0], peak = [0, 0, 0, 0, 0]; let known = 0, missing = 0;
  for (const f of frames) {
    const hourly = [0, 0, 0, 0, 0];
    for (const i of indices) {
      const a = grid.cellAreaM2[i], hazard = f?.cells[i]?.hazards?.[kind];
      if (!validHazard(hazard, kind)) { missing += a; continue; }
      const s = hazard.kind === 'verified-absent' ? 0 : Math.max(...hazard.layers.map(l => l.severity));
      known += a; weights[s] += a; hourly[s] += a;
    }
    for (let s = 0; s <= 4; s++) peak[s] = Math.max(peak[s], fraction(hourly[s], area));
  }
  let worst = weights.length - 1; while (worst >= 0 && weights[worst] === 0) worst--;
  return { coverage: fraction(known, total), complete: missing === 0, maxSeverity: worst < 0 ? null : worst, areaTimeFractions: weights.map(w => fraction(w, total)), peakAreaFractions: peak };
}
/** Native mesh adjacency must come from the verified grid, not a projected rectangular display raster. */
export function connectedRegions(keys: readonly (string | null)[], neighbours: readonly (readonly number[])[]) {
  if (keys.length !== neighbours.length || Array.from(neighbours).some((ns, i) => !Array.isArray(ns) || Array.from(ns).some(n => !Number.isInteger(n) || n < 0 || n >= keys.length || n === i || !neighbours[n]?.includes(i)))) throw new Error('Invalid native adjacency');
  const ids = new Int32Array(keys.length).fill(-1), groups: number[][] = [];
  for (let i = 0; i < keys.length; i++) {
    if (keys[i] === null || ids[i] >= 0) continue;
    const id = groups.length, queue = [i]; ids[i] = id;
    for (let j = 0; j < queue.length; j++) for (const n of neighbours[queue[j]]) if (ids[n] < 0 && keys[n] === keys[i]) { ids[n] = id; queue.push(n); }
    groups.push(queue);
  }
  return { ids, groups };
}
/** Jet lines are qualified at individual valid times, never averaged into a fictional trajectory. */
export function validJetAxis(points: readonly JetPoint[]) {
  return points.length >= 2 && Array.from(points).every(p => p && finite(p.lat) && Math.abs(p.lat) <= 90 && finite(p.lon) && Math.abs(p.lon) <= 180 && finite(p.speedKt) && p.speedKt >= 80 && finite(p.flightLevel) && p.flightLevel >= 0);
}
/** Return real paired layer witnesses for a selected cell and hour, never a synthetic vertical envelope. */
export function verticalEvidenceAt(grid: Grid, window: Window, frames: readonly (Frame | null)[], cell: number, hour: number) {
  validate(grid, window, frames);
  selectedArea(grid, [cell]);
  if (!Number.isInteger(hour) || hour < window[0] || hour >= window[1]) throw new Error('Invalid evidence hour');
  const sample = frames[hour - window[0]]?.cells[cell] ?? null;
  const clouds = sample?.condition?.clouds ?? null;
  const hazards: Partial<Record<HazardKind, Hazard | null>> = {};
  for (const kind of ['icing', 'turbulence', 'cb', 'cat'] as const) {
    const h = sample?.hazards?.[kind];
    hazards[kind] = validHazard(h, kind) ? h : null;
  }
  return { hour, cell, clouds: validClouds(clouds) ? clouds : null, hazards };
}
