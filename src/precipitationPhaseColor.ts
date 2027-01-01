import type {PrecipType} from './precipitation';

export type PrecipitationPhaseVisualKind='liquid'|'snow'|'mixed'|'freezing'|'storm';

/** Eine Farbe je Niederschlagsart, wie in den Wetterkarten: Schneeregen orange, gefrierend rot, Gewitter magenta.
 * Regen (blau) und Schnee (eistürkis) trennen sich auch in der Helligkeit und bleiben so bei Farbfehlsichtigkeit unterscheidbar. */
export const PRECIPITATION_PHASE_COLORS={
  liquid:'var(--param-precipitation)',
  snow:'var(--param-precipitation-snow)',
  mixed:'var(--param-precipitation-mixed)',
  freezing:'var(--param-precipitation-freezing)',
  storm:'var(--param-precipitation-storm)',
} as const;

/** Phasenlegende: Regen bezeichnet ausschließlich die blaue Phase; nur dargestellte Farben erhalten einen Eintrag. */
export function precipitationPhaseKeys(colors:Iterable<string>){
  const present=new Set(colors);
  return ([['liquid','Regen'],['snow','Schnee/Eis/Graupel'],['mixed','Schneeregen/Mischphase'],['freezing','Gefrierender (Sprüh-)Regen'],['storm','Gewitter/Hagel']] as const).map(([kind,label])=>({label,color:PRECIPITATION_PHASE_COLORS[kind]})).filter(item=>present.has(item.color));
}

export function precipitationPhaseVisualKind(type:PrecipType):PrecipitationPhaseVisualKind{
  if(type==='snow'||type==='snowShowers'||type==='snowGrains'||type==='snowStars'||type==='iceCrystals'||type==='icePellets'||type==='graupelShowers')return'snow';
  if(type==='hailShowers'||type==='thunderstorm'||type==='thunderstormHail')return'storm';
  if(type==='sleet'||type==='sleetShowers'||type==='wintryAfterThunder')return'mixed';
  if(type==='freezingRain'||type==='freezingDrizzle')return'freezing';
  return'liquid';
}

export function precipitationPhaseColor(type:PrecipType){return PRECIPITATION_PHASE_COLORS[precipitationPhaseVisualKind(type)]}

export function precipitationPhaseColorLabel(type:PrecipType){
  const kind=precipitationPhaseVisualKind(type);
  if(kind==='snow')return'Schnee/Eis/Graupel · eistürkis';
  if(kind==='freezing')return'Gefrierender Regen · rot';
  if(kind==='mixed')return'Schneeregen / gemischter Niederschlag · orange';
  if(kind==='storm')return'Gewitter/Hagel · magenta';
  return'Regen/Sprühregen/Schauer · blau';
}
