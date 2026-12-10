/** Quantitative region detail reference: use only values admitted by the original-field pipeline.
 * Unknown entries remain in the expected area-time denominator. No raw-data or release admission.
 */
export type MetricKind = 'visibility-m' | 'ceiling-ft-agl';
export type MetricValue = number | 'verified-absent' | null;
export type MetricBound = {kind: 'value'; value: number} | {kind: 'verified-absent'} | {kind: 'unbounded'};
const finite = (n: unknown): n is number => typeof n === 'number' && Number.isFinite(n);
const accepted = (kind: MetricKind, v: unknown): v is Exclude<MetricValue, null> => finite(v) && v >= 0 || kind === 'ceiling-ft-agl' && v === 'verified-absent';
export type MetricBand = 0 | 1 | 2 | 3;
export type MetricBandPolicy = (kind: MetricKind, value: number) => MetricBand;
function lowerMedian(weights: ReadonlyMap<number, number>, missing: number, total: number, assumption: number) {
  const distribution = new Map(weights);
  if (missing > 0) distribution.set(assumption, (distribution.get(assumption) ?? 0) + missing);
  let sum = 0;
  for (const [value, weight] of [...distribution.entries()].sort((a,b) => a[0] - b[0])) {
    sum += weight;
    if (sum >= total / 2) return value;
  }
  throw new Error('Invalid area-time distribution');
}
/** Each row is an exact hourly snapshot of the SAME expected region footprint, 9 rows per window.
 * 'verified-absent' denotes a separately proven absent ceiling, never a missing numeric value.
 * Quantitative median bounds assign missing weight to extremes only for uncertainty analysis.
 * The caller supplies the shared canonical classification policy; no second threshold table here.
 */
export function summarizeAviationMetric(kind: MetricKind, startHour: 0 | 9, cellAreasM2: readonly number[], hourly: readonly (readonly MetricValue[] | null)[], bandOf: MetricBandPolicy) {
  if ((kind !== 'visibility-m' && kind !== 'ceiling-ft-agl') || (startHour !== 0 && startHour !== 9) || !Array.isArray(cellAreasM2) || !cellAreasM2.length || Array.from(cellAreasM2).some(a => !finite(a) || a <= 0) || typeof bandOf !== 'function' || !Array.isArray(hourly) || hourly.length !== 9 || Array.from(hourly).some(row => row !== null && (!Array.isArray(row) || row.length !== cellAreasM2.length))) throw new Error('Invalid expected aviation metric footprint');
  const area = cellAreasM2.reduce((a,b) => a+b,0), total = area * hourly.length;
  if (!finite(total) || total <= 0) throw new Error('Invalid expected metric area-time');
  const weights = new Map<number, number>(), bandWeights = [0,0,0,0], peakBand = [0,0,0,0];
  let missing = 0, known = 0, absent = 0;
  let minimum: {value:number;hour:number;cell:number} | null = null;
  for (let h=0;h<hourly.length;h++) {
    const bands = [0,0,0,0], row = hourly[h];
    for (let cell=0;cell<cellAreasM2.length;cell++) {
      const a = cellAreasM2[cell], v = row?.[cell];
      if (!accepted(kind,v)) { missing += a; continue; }
      known += a;
      if (v === 'verified-absent') { absent += a; weights.set(Infinity,(weights.get(Infinity)??0)+a); continue; }
      weights.set(v,(weights.get(v)??0)+a);
      const band = bandOf(kind,v);
      if (!Number.isInteger(band) || band < 0 || band > 3) throw new Error('Invalid canonical metric band');
      bandWeights[band] += a; bands[band] += a;
      if (!minimum || v < minimum.value) minimum = {value:v,hour:startHour+h,cell};
    }
    for (let b=0;b<4;b++) peakBand[b] = Math.max(peakBand[b],Math.min(1,bands[b]/area));
  }
  const low = lowerMedian(weights,missing,total,0), high = lowerMedian(weights,missing,total,Infinity);
  const bound = (v:number, upper:boolean):MetricBound => finite(v) ? {kind:'value',value:v} : kind === 'ceiling-ft-agl' && (!upper || missing === 0 || low === Infinity) ? {kind:'verified-absent'} : {kind:'unbounded'};
  const lower = bound(low,false), upper = bound(high,true);
  const prevailing:MetricBound|null = low === high ? lower : null;
  const minimumBand = minimum ? bandOf(kind,minimum.value) : null;
  return {kind, coverage:Math.min(1,known/total), complete:missing===0, absentFraction:Math.min(1,absent/total),
    prevailing, prevailingBounds:[lower,upper] as const, minimum, minimumBand,
    minimumBandPeakArea:minimumBand===null?null:peakBand[minimumBand], minimumBandAreaTime:minimumBand===null?null:Math.min(1,bandWeights[minimumBand]/total)};
}
