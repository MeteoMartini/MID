import { AVIATION_AREA_WINDOWS, validJetAxis, type JetPoint, type Grid } from './aviationAreaOutlookCore';

/** Time-bound reference consumer, not a meteorological jet detector or a GRIB admission gate. */
const HOUR = 3600000;
export const MAX_JET_AXES_PER_HOUR = 128;
export const MAX_JET_POINTS_PER_HOUR = 8192;
type Identity = Pick<Grid, 'model' | 'runMs' | 'gridSha256'>;
export type JetAxisInput = { id: string; points: readonly JetPoint[] };
/** Complete/partial describes upstream declared spatial inventory, not independently verified coverage. */
export type JetFrame = Identity & {
  validMs: number;
  sourceManifestSha256: string;
  coverage: 'complete' | 'partial';
  axes: readonly JetAxisInput[];
};
const hashOK = (v: unknown) => typeof v === 'string' && /^[a-f0-9]{64}$/.test(v);
const idOK = (v: unknown) => typeof v === 'string' && /^[A-Za-z0-9._:-]{1,96}$/.test(v);

function validateIdentity(id: Identity) {
  if (!id || !['icon-d2', 'icon-d2-ruc'].includes(id.model) || !hashOK(id.gridSha256) ||
    !Number.isSafeInteger(id.runMs) || id.runMs < 0 || id.runMs % (id.model === 'icon-d2' ? 3 * HOUR : HOUR) !== 0 ||
    !Number.isFinite(new Date(id.runMs + 18 * HOUR).getTime())) throw new Error('Invalid aviation jet identity');
}

function buildSnapshot(id: Identity, hour: number, frame: JetFrame | null) {
  const validMs = id.runMs + hour * HOUR;
  const features: { type: 'Feature'; id: string; geometry: { type: 'LineString'; coordinates: [number, number][] }; properties: {
    validMs: number; sourceManifestSha256: string; speedKt: number[]; flightLevel: number[]; maxSpeedPointIndex: number;
  } }[] = [];
  if (frame === null) return { hour, validMs, coverage: 'missing' as const, sourceManifestSha256: null, presence: 'unknown' as const,
    lines: { type: 'FeatureCollection' as const, features } };
  if (!frame || frame.model !== id.model || frame.runMs !== id.runMs || frame.gridSha256 !== id.gridSha256 || frame.validMs !== validMs ||
    !hashOK(frame.sourceManifestSha256) || !['complete', 'partial'].includes(frame.coverage) || !Array.isArray(frame.axes) ||
    frame.axes.length > MAX_JET_AXES_PER_HOUR) throw new Error('Foreign or over-budget aviation jet frame');
  const ids = new Set<string>();
  let pointCount = 0;
  for (const axis of frame.axes) {
    if (!axis || !idOK(axis.id) || ids.has(axis.id) || !Array.isArray(axis.points) ||
      axis.points.length > MAX_JET_POINTS_PER_HOUR - pointCount || !validJetAxis(axis.points)) throw new Error('Invalid or over-budget aviation jet axis');
    ids.add(axis.id);
    pointCount += axis.points.length;
    const coordinates: [number, number][] = [], speedKt: number[] = [], flightLevel: number[] = [];
    let maxSpeedPointIndex = 0;
    for (let i = 0; i < axis.points.length; i++) {
      const p = axis.points[i];
      // D2/RUC reference is regional; reject unsupported seams/poles, never draw a world-spanning segment.
      if (Math.abs(p.lat) >= 90 || (i > 0 && Math.abs(p.lon - coordinates[i-1][0]) >= 180)) throw new Error('Unsupported regional jet geometry');
      if (i > 0 && p.lon === coordinates[i-1][0] && p.lat === coordinates[i-1][1]) throw new Error('Degenerate jet segment');
      coordinates.push([p.lon, p.lat]); speedKt.push(p.speedKt); flightLevel.push(p.flightLevel);
      if (speedKt[i] > speedKt[maxSpeedPointIndex]) maxSpeedPointIndex = i;
    }
    features.push({ type: 'Feature', id: axis.id, geometry: { type: 'LineString', coordinates }, properties: {
      validMs, sourceManifestSha256: frame.sourceManifestSha256, speedKt, flightLevel, maxSpeedPointIndex,
    } });
  }
  // Deterministic output without assuming that IDs track a jet through time.
  features.sort((a, b) => a.id < b.id ? -1 : a.id > b.id ? 1 : 0);
  return { hour, validMs, coverage: frame.coverage, sourceManifestSha256: frame.sourceManifestSha256,
    presence: features.length ? 'present' as const : frame.coverage === 'complete' ? 'absent-reported' as const : 'unknown' as const,
    lines: { type: 'FeatureCollection' as const, features } };
}

/** All 18 slots must be explicit, including null for missing. +18 is an exclusive boundary.
 * No cross-run/temporal fill, mean axis, interpolation, tracking or inference of direction from geometry.
 * Per-point FL and speed are paired with the original input position and exact time; no AMSL conversion.
 */
export function buildAviationJetSnapshots(identity: Identity, hourly: readonly (JetFrame | null)[]) {
  validateIdentity(identity);
  const id = { model: identity.model, runMs: identity.runMs, gridSha256: identity.gridSha256 };
  if (!Array.isArray(hourly) || hourly.length !== 18) throw new Error('Expected 18 explicit aviation jet snapshots');
  const snapshots = Array.from(hourly, (frame, hour) => buildSnapshot(id, hour, frame));
  const periods = AVIATION_AREA_WINDOWS.map(window => {
    const slots = snapshots.slice(window[0], window[1]);
    const completeHours = slots.filter(s => s.coverage === 'complete').length;
    const partialHours = slots.filter(s => s.coverage === 'partial').length;
    const presentHours = slots.filter(s => s.presence === 'present').length;
    return { windowHours: [window[0], window[1]] as const, startMs: id.runMs + window[0] * HOUR,
      endExclusiveMs: id.runMs + window[1] * HOUR, expectedSnapshots: 9 as const,
      completeHours, partialHours, missingHours: 9 - completeHours - partialHours, presentHours,
      presence: presentHours > 0 ? 'present' as const : completeHours === 9 ? 'absent-reported' as const : 'unknown' as const,
      snapshots: slots };
  });
  return { schema: 'mid.aviation-jet-snapshots.reference.v1' as const, ...id, periods,
    originalBytesVerified: false as const, nativeSpatialCoverageVerified: false as const,
    meteorologicalDiagnosisVerified: false as const, flightAuthorization: false as const, releaseAuthorized: false as const };
}

type Outlook = ReturnType<typeof buildAviationJetSnapshots>;
/** Exact selection from a trusted in-process reference output; missing stays missing. */
export function selectAviationJetSnapshot(outlook: Outlook, startHour: 0 | 9, validMs: number) {
  if ((startHour !== 0 && startHour !== 9) || !Number.isSafeInteger(validMs)) throw new Error('Invalid aviation jet selection');
  const period = outlook.periods[startHour === 0 ? 0 : 1];
  const slot = period.snapshots.find(s => s.validMs === validMs);
  if (!slot) throw new Error('Jet validity outside selected window or not an hourly snapshot');
  return slot;
}
