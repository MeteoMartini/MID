import {describe,expect,it} from 'vitest';
import {requiresExtremeOutlookCanvasFallback} from '../../src/extremeOutlookRenderHealth';

const good={contourCount:3,polygonCount:3,hasFillLayer:true,fillStyleVisible:true,hasSource:true,sourceLoaded:true,labelInView:true,renderedFeatureCount:2};
const goodHatch={contourCount:2,polygonCount:2,hasLayer:true,styleVisible:true,hasPattern:true,hasSource:true,sourceLoaded:true};
describe('Extremwetter-Kartenebene: modellierte Konturen erhalten',()=>{
 it('bevorzugt die vollständige native Ebene',()=>expect(requiresExtremeOutlookCanvasFallback(good)).toBe(false));
 it('erfindet bei null echten Konturen keine Ersatzfläche',()=>expect(requiresExtremeOutlookCanvasFallback({...good,contourCount:0,polygonCount:0,renderedFeatureCount:0})).toBe(false));
 it('erkennt auch teilweise leere GeoJSON-MultiPolygone',()=>expect(requiresExtremeOutlookCanvasFallback({...good,polygonCount:2})).toBe(true));
 it('unterscheidet fehlenden Layer und fehlende Quelle',()=>{
  expect(requiresExtremeOutlookCanvasFallback({...good,hasFillLayer:false})).toBe(true);
  expect(requiresExtremeOutlookCanvasFallback({...good,hasSource:false})).toBe(true);
 });
 it('fordert Ersatz bei vollständig transparentem oder verborgenem Füllstil trotz positiver Featureabfrage',()=>expect(requiresExtremeOutlookCanvasFallback({...good,fillStyleVisible:false})).toBe(true));
 it('schaltet bei ausstehender nativer Workerquelle in den Ersatzmodus',()=>expect(requiresExtremeOutlookCanvasFallback({...good,sourceLoaded:false})).toBe(true));
 it('nimmt einen leeren Paint-Query bei sichtbar projizierten Modelllabels ernst',()=>expect(requiresExtremeOutlookCanvasFallback({...good,renderedFeatureCount:0})).toBe(true));
 it('vermeidet Fehlalarm bei außerhalb des Bildausschnitts liegenden Konturen',()=>expect(requiresExtremeOutlookCanvasFallback({...good,labelInView:false,renderedFeatureCount:0})).toBe(false));
 it('akzeptiert eine vollständige eigenständige native Schraffur',()=>expect(requiresExtremeOutlookCanvasFallback({...good,hatch:goodHatch})).toBe(false));
 it.each([
  ['fehlender Hatch-Layer',{hasLayer:false}],
  ['versteckter oder transparenter Hatch-Stil',{styleVisible:false}],
  ['fehlendes oder unpassendes Hatch-Bild',{hasPattern:false}],
  ['fehlende Hatch-Quelle',{hasSource:false}],
  ['noch nicht geladene Hatch-Quelle',{sourceLoaded:false}],
  ['teilweise verlorene Hatch-Geometrie',{polygonCount:1}],
 ] as const)('erhält die Schraffur bei %s durch Canvas-Ersatz',(_label,broken)=>{
  expect(requiresExtremeOutlookCanvasFallback({...good,hatch:{...goodHatch,...broken}})).toBe(true);
 });
 it('prüft erforderliche Hatch-Geometrie auch ohne sichtbares Hauptlabel oder Fill-Query',()=>{
  expect(requiresExtremeOutlookCanvasFallback({...good,labelInView:false,renderedFeatureCount:0,hatch:{...goodHatch,hasPattern:false}})).toBe(true);
  expect(requiresExtremeOutlookCanvasFallback({...good,labelInView:false,renderedFeatureCount:0,hatch:goodHatch})).toBe(false);
 });
 it('fordert ohne echte Hatch-Konturen keine Hatch-Ressourcen',()=>{
  expect(requiresExtremeOutlookCanvasFallback({...good,hatch:{contourCount:0,polygonCount:0,hasLayer:false,styleVisible:false,hasPattern:false,hasSource:false,sourceLoaded:false}})).toBe(false);
 });
 it('behält den Hauptflächen-Schutz bei gesunder Schraffur bei',()=>{
  expect(requiresExtremeOutlookCanvasFallback({...good,polygonCount:2,hatch:goodHatch})).toBe(true);
  expect(requiresExtremeOutlookCanvasFallback({...good,renderedFeatureCount:0,hatch:goodHatch})).toBe(true);
 });
 it('löst bei insgesamt null Gefahrenkonturen auch durch alte Hatch-Metadaten keine Ersatzfläche aus',()=>{
  expect(requiresExtremeOutlookCanvasFallback({...good,contourCount:0,polygonCount:0,hatch:{...goodHatch,sourceLoaded:false}})).toBe(false);
 });
});
