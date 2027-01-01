import {describe,expect,it} from 'vitest';
import {mapRendererReadiness} from '../../src/mapRendererReadiness';

describe('Kopfzeile der Karte',()=>{
 it('meldet bei einer Summenkarte keine fehlenden Zeitstände',()=>expect(mapRendererReadiness(false,false,'ready',true).label).toBe('Summe über den Zeitraum'));
 it('meldet Renderer-Fehler auch bei einer Summenkarte',()=>expect(mapRendererReadiness(true,false,'error',true).label).toBe('Karte nicht darstellbar'));
 it('bleibt ohne Summe bei der bisherigen Meldung',()=>expect(mapRendererReadiness(false,false,'ready').label).toBe('Keine Kartenzeitstände'));
});
