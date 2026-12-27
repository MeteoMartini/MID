import {readFileSync} from 'node:fs';
import {afterEach,beforeEach,describe,expect,it,vi} from 'vitest';
import {createOfficialWarningRefresh} from '../../src/officialWarningRefresh';

const value=(id:string,receivedAt=Date.now())=>({alerts:[{id,headline:id}] as any[],provider:'DWD',receivedAt});
function setup(confirmed:boolean,initialReceivedAt=Date.now()){
 const state={visible:true,online:true,applied:[] as any[],failed:[] as string[]},signals:AbortSignal[]=[];
 const load=vi.fn(async(signal:AbortSignal):Promise<any>=>{signals.push(signal);return value('neu')});
 const refresh=createOfficialWarningRefresh({load,confirmedAt:confirmed?initialReceivedAt:undefined,apply:v=>state.applied.push(v),fail:m=>state.failed.push(m),available:()=>state.visible&&state.online,now:()=>Date.now(),
  setTimer:(run,delay)=>setTimeout(run,delay) as unknown as number,clearTimer:id=>clearTimeout(id)});
 return{state,load,refresh,signals};
}
describe('amtliche Warnungen bei offener App',()=>{
 beforeEach(()=>{vi.useFakeTimers();vi.setSystemTime(0)});afterEach(()=>vi.useRealTimers());
 it('ruft nach einer bestätigten Lage alle fünf Minuten neu ab',async()=>{
  const{state,load,refresh}=setup(true);refresh.resume();
  await vi.advanceTimersByTimeAsync(299_000);expect(load).not.toHaveBeenCalled();
  await vi.advanceTimersByTimeAsync(1_000);expect(load).toHaveBeenCalledTimes(1);expect(state.applied).toHaveLength(1);
  await vi.advanceTimersByTimeAsync(300_000);expect(load).toHaveBeenCalledTimes(2);refresh.stop();
 });
 it('wiederholt einen gescheiterten ersten Abruf nach fünf Sekunden',async()=>{
  const{state,load,refresh}=setup(false);refresh.resume();
  await vi.advanceTimersByTimeAsync(5_000);expect(load).toHaveBeenCalledTimes(1);expect(state.applied).toHaveLength(1);refresh.stop();
 });
 it('meldet einen Ausfall erst, wenn die letzte Bestätigung zu alt ist, und erholt sich',async()=>{
  const{state,load,refresh}=setup(true);load.mockRejectedValue(new Error('aus'));refresh.resume();
  await vi.advanceTimersByTimeAsync(320_000);expect(load).toHaveBeenCalledTimes(3);expect(state.failed).toEqual([]);
  await vi.advanceTimersByTimeAsync(60_000);expect(state.failed).toEqual(['aus']);expect(state.applied).toEqual([]);
  load.mockResolvedValue(value('wieder da'));await vi.advanceTimersByTimeAsync(300_000);expect(state.applied).toHaveLength(1);refresh.stop();
 });
 it('beendet einen veralteten Entwarnungsstatus auch ohne Netz und ohne neuen Abruf',async()=>{
  const{state,load,refresh}=setup(true);refresh.resume();state.online=false;
  await vi.advanceTimersByTimeAsync(359_999);expect(state.failed).toEqual([]);expect(load).not.toHaveBeenCalled();
  await vi.advanceTimersByTimeAsync(1);expect(state.failed).toHaveLength(1);
  await vi.advanceTimersByTimeAsync(360_000);expect(state.failed).toHaveLength(1);expect(load).not.toHaveBeenCalled();
  state.online=true;refresh.resume();await vi.advanceTimersByTimeAsync(200);expect(state.applied).toHaveLength(1);refresh.stop();
 });
 it('begrenzt die Bestätigungsdauer auch bei schon fehlendem Netz',async()=>{
  const{state,load,refresh}=setup(true);state.online=false;refresh.resume();
  await vi.advanceTimersByTimeAsync(360_000);expect(state.failed).toHaveLength(1);expect(load).not.toHaveBeenCalled();refresh.stop();
 });
 it('lässt eine alte Bestätigung während eines noch offenen Abrufs ablaufen',async()=>{
  const{state,load,refresh}=setup(true);let done!:(v:any)=>void;load.mockImplementation(()=>new Promise(r=>{done=r}));
  refresh.resume();await vi.advanceTimersByTimeAsync(300_000);expect(load).toHaveBeenCalledTimes(1);
  await vi.advanceTimersByTimeAsync(60_000);expect(state.failed).toHaveLength(1);
  done(value('neu bestätigt'));await vi.advanceTimersByTimeAsync(1);expect(state.applied).toHaveLength(1);refresh.stop();
 });
 it('erneuert die Frist ausschließlich bei erfolgreicher Bestätigung',async()=>{
  const{state,refresh}=setup(true);refresh.resume();await vi.advanceTimersByTimeAsync(300_000);expect(state.applied).toHaveLength(1);
  state.online=false;await vi.advanceTimersByTimeAsync(359_999);expect(state.failed).toEqual([]);
  await vi.advanceTimersByTimeAsync(1);expect(state.failed).toHaveLength(1);refresh.stop();
 });
 it('ruht im Hintergrund und holt beim Zurückkehren eine fällige Prüfung sofort nach',async()=>{
  const{state,load,refresh}=setup(true);refresh.resume();state.visible=false;refresh.pause();
  await vi.advanceTimersByTimeAsync(900_000);expect(load).not.toHaveBeenCalled();
  state.visible=true;refresh.resume();expect(state.failed).toHaveLength(1);await vi.advanceTimersByTimeAsync(200);expect(load).toHaveBeenCalledTimes(1);refresh.stop();
 });
 it('häuft bei kurzem Wechsel keine Abrufe an',async()=>{
  const{load,refresh}=setup(true);refresh.resume();await vi.advanceTimersByTimeAsync(60_000);
  for(let i=0;i<5;i++){refresh.pause();refresh.resume();await vi.advanceTimersByTimeAsync(1_000)}
  expect(load).not.toHaveBeenCalled();refresh.stop();
 });
 it('behält beim erneuten Besuch den ursprünglichen Empfangszeitpunkt bei',async()=>{
  vi.setSystemTime(179_999);
  const{state,load,refresh}=setup(true,0);refresh.resume();state.online=false;
  await vi.advanceTimersByTimeAsync(180_000);expect(state.failed).toEqual([]);expect(load).not.toHaveBeenCalled();
  await vi.advanceTimersByTimeAsync(1);expect(state.failed).toHaveLength(1);
  state.online=true;refresh.resume();await vi.advanceTimersByTimeAsync(200);expect(state.applied).toHaveLength(1);
  state.online=false;await vi.advanceTimersByTimeAsync(360_000);expect(state.failed).toHaveLength(2);refresh.stop();
 });
 it('plant einen Abruf fünf Minuten nach dem tatsächlichen Empfang statt nach Cachenutzung',async()=>{
  vi.setSystemTime(179_999);
  const{load,refresh}=setup(true,0);refresh.resume();
  await vi.advanceTimersByTimeAsync(120_000);expect(load).not.toHaveBeenCalled();
  await vi.advanceTimersByTimeAsync(1);expect(load).toHaveBeenCalledTimes(1);refresh.stop();
 });
 it('verweigert eine alte oder in der Zukunft liegende Antwort, auch wenn sie erfolgreich ankommt',async()=>{
  const{state,load,refresh}=setup(false);load.mockResolvedValue(value('alt',-1));refresh.resume();
  await vi.advanceTimersByTimeAsync(5_000);expect(state.applied).toEqual([]);expect(state.failed).toHaveLength(1);
  load.mockResolvedValue(value('Zukunft',Date.now()+60_000));await vi.advanceTimersByTimeAsync(5_000);
  expect(state.applied).toEqual([]);expect(state.failed).toHaveLength(2);
  load.mockImplementation(async()=>value('bestätigt'));await vi.advanceTimersByTimeAsync(15_000);
  expect(state.applied).toHaveLength(1);refresh.stop();
 });
 it('eine im Wiederabruf erhaltene Cache-Antwort erneuert die Empfangszeit nicht',async()=>{
  const{state,load,refresh}=setup(false);load.mockImplementation(async()=>value('Cache',0));refresh.resume();
  await vi.advanceTimersByTimeAsync(5_000);expect(state.applied).toHaveLength(1);state.online=false;
  await vi.advanceTimersByTimeAsync(354_999);expect(state.failed).toEqual([]);
  await vi.advanceTimersByTimeAsync(1);expect(state.failed).toHaveLength(1);refresh.stop();
 });
 it('verwirft nach Ortswechsel eine verspätete Antwort',async()=>{
  const{state,load,refresh,signals}=setup(true);let done!:(v:any)=>void;load.mockImplementation(signal=>{signals.push(signal);return new Promise(r=>{done=r})});
  refresh.resume();await vi.advanceTimersByTimeAsync(300_000);refresh.stop();expect(signals.at(-1)!.aborted).toBe(true);done(value('alter Ort'));
  await vi.advanceTimersByTimeAsync(600_000);expect(state.applied).toEqual([]);expect(load).toHaveBeenCalledTimes(1);
 });
 it('ist in der App an Ort und abgeschlossenen Erstabruf gebunden',()=>{
  const app=readFileSync(new URL('../../src/App.tsx',import.meta.url),'utf8');const at=app.indexOf('createOfficialWarningRefresh({');expect(at).toBeGreaterThan(0);
  const block=app.slice(app.lastIndexOf('useEffect',at),app.indexOf('\n },[',at)+160);
  expect(block).toContain('if(!loc||officialLoading)return');expect(block).toContain('refresh.stop()');expect(block).toContain('confirmedAt:officialError?undefined:officialReceiptRef.current');expect(block).toMatch(/\},\[loc\?\.id,loc\?\.latitude,loc\?\.longitude,officialLoading\]\)/);
 });
});
