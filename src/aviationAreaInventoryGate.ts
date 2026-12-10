/** Read-only aviation inventory preflight. A directory listing is NEVER GRIB admission. */
export const AVIATION_SURFACE_FIELDS = ['VIS', 'CEILING', 'WW', 'HSURF'] as const;
export type SurfaceField = typeof AVIATION_SURFACE_FIELDS[number];
export type AviationModel = 'icon-d2' | 'icon-d2-ruc';
export type AviationWindow = readonly [0, 9] | readonly [9, 18];
export type DirectoryEvidence = {
  model: AviationModel; runMs: number; field: SurfaceField;
  httpStatus: number; leadMinutes: readonly number[];
};
const HOUR = 3600000;
const WINDOWS = [[0, 9], [9, 18]] as const;
const modelOK = (m: unknown): m is AviationModel => m === 'icon-d2' || m === 'icon-d2-ruc';
const validRun = (m: AviationModel, run: number) => Number.isSafeInteger(run) && run >= 0 && run % (m === 'icon-d2' ? 3 * HOUR : HOUR) === 0;
const fieldOK = (f: unknown): f is SurfaceField => AVIATION_SURFACE_FIELDS.some(x => x === f);
const windowOK = (w: AviationWindow) => WINDOWS.some(x => x[0] === w[0] && x[1] === w[1]);
function validateEvidence(record: DirectoryEvidence, model: AviationModel, runMs: number) {
  if (!record || record.model !== model || record.runMs !== runMs || !fieldOK(record.field) || !Number.isInteger(record.httpStatus) || record.httpStatus < 100 || record.httpStatus > 599 || !Array.isArray(record.leadMinutes)) throw new Error('Foreign or malformed directory evidence');
  const maxLead = model === 'icon-d2' ? 48 * 60 : 27 * 60;
  if (Array.from(record.leadMinutes).some(n => !Number.isInteger(n) || n < 0 || n > maxLead) || new Set(record.leadMinutes).size !== record.leadMinutes.length || (record.httpStatus !== 200 && record.leadMinutes.length)) throw new Error('Malformed or contradictory lead inventory');
  if (record.field === 'HSURF' && record.leadMinutes.some(n => n !== 0)) throw new Error('Static terrain must be bound to lead zero');
}
function expected(field: SurfaceField, window: AviationWindow): number[] {
  return field === 'HSURF' ? [0] : Array.from({length: window[1] - window[0]}, (_, i) => (window[0] + i) * 60);
}
/** Caller supplies a readback of the exact parameter directory for one model/run.
 * Do not interpret 404 as a global absence of a parameter or an empty field.
 * The result describes listing completeness only; even all listings present cannot release a map.
 */
export function inspectAviationSurfaceInventory(model: AviationModel, runMs: number, window: AviationWindow, evidence: readonly DirectoryEvidence[]) {
  if (!modelOK(model) || !validRun(model, runMs) || !windowOK(window) || !Array.isArray(evidence)) throw new Error('Invalid aviation inventory request');
  const records = new Map<SurfaceField, DirectoryEvidence>();
  for (const record of evidence) {
    validateEvidence(record, model, runMs);
    if (records.has(record.field)) throw new Error('Duplicate field directory evidence');
    records.set(record.field, record);
  }
  const fields = AVIATION_SURFACE_FIELDS.map(field => {
    const record = records.get(field), required = expected(field, window);
    const leads = new Set(record?.httpStatus === 200 ? record.leadMinutes : []);
    const listed = required.filter(n => leads.has(n));
    const missing = required.filter(n => !leads.has(n));
    const state = !record || record.httpStatus !== 200 ? 'unverified' as const : missing.length ? 'partial-listing' as const : 'complete-listing' as const;
    return {field, httpStatus: record?.httpStatus ?? null, state, required, listed, missing, endBoundaryListed: field === 'HSURF' || record?.httpStatus !== 200 ? null : leads.has(window[1] * 60)};
  });
  return {model, runMs, window: [...window] as AviationWindow, fields, completeListing: fields.every(f => f.state === 'complete-listing'), originalBytesVerified: false as const, releaseAuthorized: false as const};
}
/** One coherent model/run for both outlooks. Do not fill missing hours with another run or model. */
export function inspectAviationSurfaceRun(model: AviationModel, runMs: number, evidence: readonly DirectoryEvidence[]) {
  const periods = WINDOWS.map(window => inspectAviationSurfaceInventory(model, runMs, window, evidence));
  return {model, runMs, periods, completeListing: periods.every(p => p.completeListing), originalBytesVerified: false as const, releaseAuthorized: false as const};
}
