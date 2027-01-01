import unittest,tempfile,json,sys,gzip
from pathlib import Path
from datetime import datetime,timedelta,timezone
import numpy as np
from eccodes import codes_grib_new_from_samples,codes_set,codes_set_values,codes_get_message,codes_release,CODES_MISSING_LONG
from build_synoptic_fields import decode,contours,write_fields,COMPONENTS,theta_e,CORE_HOURS,HOURS,EXTENDED_HOURS,extended_hours
class SynopticTest(unittest.TestCase):
    def test_independent_cloud_weather_hours_and_budget(self):
        from build_cloud_weather_fields import cloud_hours
        from prepare_ruc_pages import fit_synoptic_budget
        stamp=datetime(2026,10,7,12,tzinfo=timezone.utc)
        for model in ('icon-d2','icon-eu','icon'):self.assertEqual(cloud_hours(model,stamp)[:13],tuple(range(13)))
        self.assertEqual(cloud_hours('icon-eu',stamp)[-1],120)
        self.assertEqual(cloud_hours('icon',stamp)[-1],180)
        self.assertEqual(cloud_hours('icon',stamp.replace(hour=6))[-1],120)
        surface={'gust':{'unit':'km/h','frames':[{'hour':h,'bytes':50000} for h in (1,48)]}}
        both={'models':{'icon-eu':{'frames':[{'hour':h,'bytes':1000} for h in CORE_HOURS],'cloudWeatherFrames':[{'hour':1,'bytes':1000}],'surface':surface}}}
        kept=fit_synoptic_budget(both,65000)['models']['icon-eu'] # additions leave first, distant terms before near ones
        self.assertEqual([f['hour'] for f in kept['surface']['gust']['frames']],[1]);self.assertEqual((len(kept['frames']),len(kept['cloudWeatherFrames'])),(len(CORE_HOURS),1))
        views={'models':{'icon-eu':{'frames':[{'hour':h,'bytes':1000} for h in CORE_HOURS],'cloudWeatherFrames':[],'overviewFrames':[{'hour':h,'bytes':50000} for h in (1,48)]}}}
        self.assertEqual([f['hour'] for f in fit_synoptic_budget(views,65000)['models']['icon-eu']['overviewFrames']],[1])
        flight={'models':{'icon-d2':{'frames':[{'hour':h,'bytes':1000} for h in CORE_HOURS],'cloudWeatherFrames':[],'flightFrames':[{'hour':h,'bytes':50000} for h in (1,27)],'flightIcingFrames':[{'hour':24,'bytes':50000}]}}}
        kept=fit_synoptic_budget(flight,65000)['models']['icon-d2'];self.assertEqual(([f['hour'] for f in kept['flightFrames']],kept['flightIcingFrames'],len(kept['frames'])),([1],[],len(CORE_HOURS)))
        product={'frames':[{'hour':h,'bytes':1000} for h in CORE_HOURS],'cloudWeatherFrames':[{'hour':h,'bytes':10000} for h in range(13)]}
        minimal={'models':{'icon-eu':{'frames':product['frames'],'cloudWeatherFrames':[]}}}
        available=len(CORE_HOURS)*1000+len((json.dumps(minimal,separators=(',',':'),ensure_ascii=False)+'\n').encode())+3000
        result=fit_synoptic_budget({'models':{'icon-eu':product}},available)
        self.assertEqual(len(result['models']['icon-eu']['frames']),len(CORE_HOURS));self.assertFalse(result['models']['icon-eu']['cloudWeatherFrames'])
    def test_hourly_cloud_weather_precedes_optional_synoptic_density(self):
        from prepare_ruc_pages import fit_synoptic_budget
        import copy
        product={'frames':[{'hour':h,'bytes':1000} for h in CORE_HOURS]+[{'hour':72,'bytes':30000}],
                 'cloudWeatherFrames':[{'hour':h,'bytes':100} for h in range(1,13)]}
        result=fit_synoptic_budget({'models':{'icon-eu':copy.deepcopy(product)}},15000)
        self.assertEqual([f['hour'] for f in result['models']['icon-eu']['cloudWeatherFrames']],list(range(1,13)))
        self.assertNotIn(72,[f['hour'] for f in result['models']['icon-eu']['frames']])
        self.assertEqual(result['cloudWeatherBudget']['pruned'],[])
        self.assertEqual(len(product['frames']),len(CORE_HOURS)+1)
    def test_cloud_weather_raw_identity_missing_and_units(self):
        for field,category,number,value in [('clct',6,1,75),('ww',19,25,61)]:
            def message(**patch):
                g=codes_grib_new_from_samples('regular_ll_sfc_grib2')
                try:
                    params={'centre':78,'Ni':12,'Nj':12,'latitudeOfFirstGridPointInDegrees':52.5,'latitudeOfLastGridPointInDegrees':47,'longitudeOfFirstGridPointInDegrees':6,'longitudeOfLastGridPointInDegrees':11.5,'iDirectionIncrementInDegrees':.5,'jDirectionIncrementInDegrees':.5,'dataDate':20261007,'dataTime':1200,'discipline':0,'parameterCategory':category,'parameterNumber':number,'typeOfFirstFixedSurface':1,'scaledValueOfFirstFixedSurface':0,'typeOfSecondFixedSurface':255,'stepUnits':1,'forecastTime':3};params.update(patch)
                    for k,v in params.items():codes_set(g,k,v)
                    codes_set(g,'bitmapPresent',1);values=np.full(144,float(value));values[0]=9999;codes_set(g,'missingValue',9999);codes_set_values(g,values);return codes_get_message(g)
                finally:codes_release(g)
            lat,lon,values=decode(message(),'2026100712',3,field,None)
            self.assertEqual(values.shape,(12,12));self.assertEqual(np.isnan(values).sum(),1);self.assertAlmostEqual(np.nanmax(values),value)
            for patch in [{'centre':7},{'parameterNumber':0},{'scaledValueOfFirstFixedSurface':2}]:
                with self.assertRaises(ValueError):decode(message(**patch),'2026100712',3,field,None)
            unset={'scaleFactorOfFirstFixedSurface':CODES_MISSING_LONG,'scaledValueOfFirstFixedSurface':CODES_MISSING_LONG}
            if field=='ww':self.assertEqual(np.nanmax(decode(message(**unset),'2026100712',3,field,None)[2]),61)
            else:
                with self.assertRaises(ValueError):decode(message(**unset),'2026100712',3,field,None)
    def test_independent_metpy_references(self):
        # Bolton saturation differs from MetPy Ambaum saturation by <0.3 K here.
        # MetPy 1.7.1 equivalent_potential_temperature(850hPa,T,dewpoint_from_relative_humidity(T,RH)).
        for t,rh,expected in [(-20,20,265.754148625),(0,50,292.797881289),(15,80,332.034761543),(25,95,383.110977241)]:self.assertAlmostEqual(float(theta_e(np.array(t+273.15),np.array(rh))),expected,delta=.3)
    def test_actual_grib_identity(self):
        g=codes_grib_new_from_samples('regular_ll_pl_grib2')
        try:
            for k,v in {'Ni':12,'Nj':12,'latitudeOfFirstGridPointInDegrees':52.5,'latitudeOfLastGridPointInDegrees':47,'longitudeOfFirstGridPointInDegrees':6,'longitudeOfLastGridPointInDegrees':11.5,'iDirectionIncrementInDegrees':.5,'jDirectionIncrementInDegrees':.5,'dataDate':20261007,'dataTime':1200,'typeOfLevel':'isobaricInhPa','level':850,'shortName':'t','stepUnits':1,'forecastTime':3}.items():codes_set(g,k,v)
            codes_set_values(g,np.full(144,288.15));data=codes_get_message(g)
        finally:codes_release(g)
        lat,lon,v=decode(data,'2026100712',3,'t',850);self.assertEqual(v.shape,(12,12));self.assertAlmostEqual(v[0,0],288.15,delta=.0001)
        for run,hour,field,level in [('2026100706',3,'t',850),('2026100712',6,'t',850),('2026100712',3,'t',500),('2026100712',3,'u',850)]:
            with self.assertRaises(ValueError):decode(data,run,hour,field,level)
    def test_contours_native_analytic_mask(self):
        lat=np.linspace(47,55,81);lon=np.linspace(6,15,91);values=540+2*(lat[:,None]-47)+2*(lon[None,:]-6);fc=contours(values,lat,lon,4);self.assertTrue(fc['features'])
        for f in fc['features']:
            for x,y in f['geometry']['coordinates'][2:-2]:
                if 6.4<x<14.6 and 47.4<y<54.6:self.assertAlmostEqual(540+2*(y-47)+2*(x-6),f['properties']['level'],delta=.001)
        values[30:50,30:50]=np.nan;fc=contours(values,lat,lon,4)
        self.assertFalse(any(9.1<x<10.8 and 50.1<y<51.8 for f in fc['features'] for x,y in f['geometry']['coordinates']))
    def test_same_field_components_and_mask(self):
        with tempfile.TemporaryDirectory() as td:
            lat=np.linspace(47,52.5,12);lon=np.linspace(6,11.5,12);values={'t':288.15,'relhum':80,'fi':560,'pmsl':1012,'u':30,'v':10};fields={(3,f,l):np.full((12,12),values[f]) for f,l in COMPONENTS};fields[(3,'t',850)][0,0]=np.nan;stamp=datetime(2026,10,7,12,tzinfo=timezone.utc);frames=write_fields(Path(td),'icon-eu',stamp,7,fields,lat,lon,(3,));d=json.loads(gzip.decompress((Path(td)/frames[0]['file']).read_bytes()));self.assertIsNone(d['thetae'][0]);self.assertEqual(d['unit'],'°C');self.assertEqual(d['time'],'2026-10-07T15:00:00+00:00');self.assertTrue(d['wind']);self.assertEqual(set(('height','pressure','humidity')).intersection(d),{'height','pressure','humidity'})
    def test_theta_and_humidity_levels(self):
        lat=np.linspace(47,52.5,12);lon=np.linspace(6,11.5,12);x,y=np.meshgrid(lon,lat);rh=50+5*(x-6);fields={(3,f,l):np.full((12,12),{'t':288.15,'relhum':80,'fi':560,'pmsl':1012,'u':40,'v':10}[f]) for f,l in COMPONENTS};fields[(3,'relhum',700)]=rh;fields[(3,'t',850)]=280+(x-6)*3
        with tempfile.TemporaryDirectory() as td:
            stamp=datetime(2026,10,7,12,tzinfo=timezone.utc);frames=write_fields(Path(td),'icon-eu',stamp,14,fields,lat,lon,(3,));d=json.loads(gzip.decompress((Path(td)/frames[0]['file']).read_bytes()))
            self.assertTrue(d['thetaContours']['features']);self.assertTrue(all(f['properties']['level']%6==0 for f in d['thetaContours']['features']));self.assertEqual({f['properties']['level'] for f in d['humidity']['features']},{60})
    def test_optional_terms_budget_preserves_core(self):
        from prepare_ruc_pages import fit_synoptic_budget
        import copy
        payload={'models':{'icon-eu':{'frames':[{'hour':h,'bytes':1000} for h in HOURS]}}}
        full=copy.deepcopy(payload);self.assertEqual(len(fit_synoptic_budget(full,20000)['models']['icon-eu']['frames']),13)
        limited=fit_synoptic_budget(copy.deepcopy(payload),11000);hours={f['hour'] for f in limited['models']['icon-eu']['frames']};self.assertTrue(set(CORE_HOURS).issubset(hours));self.assertLess(len(hours),13)
        with self.assertRaises(ValueError):fit_synoptic_budget(copy.deepcopy(payload),1000)
    def test_optional_horizon_is_same_cycle_and_failure_preserves_core(self):
        import build_synoptic_fields as module
        from unittest.mock import patch
        stamp=datetime(2026,10,8,6,tzinfo=timezone.utc);calls=[]
        def builder(model,output,now=None,hours=HOURS,cached=None,strict_run=False):
            calls.append((model,tuple(hours),strict_run,now))
            if model=='icon-eu' and hours==(72,):raise RuntimeError('upstream unavailable')
            return {'run':stamp.isoformat(),'frames':[{'hour':h} for h in hours],'origins':[]}
        with tempfile.TemporaryDirectory() as td,patch.object(module,'restore_cache',return_value={}),patch('build_cloud_weather_fields.build'),patch('build_icon_surface_fields.build'),patch('build_icon_overview_fields.build'),patch.object(module,'model_product',side_effect=builder),patch.object(module,'global_product',side_effect=builder):
            result=module.build(Path(td))
        self.assertEqual([f['hour'] for f in result['models']['icon-d2']['frames']],sorted(set(HOURS+(1,2,4,5))))
        self.assertEqual([f['hour'] for f in result['models']['icon-eu']['frames']],sorted(set(HOURS+extended_hours('icon-eu',stamp))-{72}))
        self.assertEqual([f['hour'] for f in result['models']['gfs']['frames']],sorted(set(HOURS+extended_hours('gfs',stamp))))
        self.assertFalse(result['unavailable'])
        for model,hours,strict,now in calls:
            if hours not in (HOURS,CORE_HOURS):self.assertTrue(strict);self.assertEqual(now,stamp);self.assertTrue(model!='icon-d2' or hours[0] in (1,2,4,5))
    def test_horizon_budget_drops_density_before_range(self):
        from prepare_ruc_pages import fit_synoptic_budget
        payload={'models':{'gfs':{'frames':[{'hour':h,'bytes':1000} for h in HOURS+EXTENDED_HOURS]}}}
        result=fit_synoptic_budget(payload,13000)
        self.assertTrue(set(CORE_HOURS+EXTENDED_HOURS).issubset(f['hour'] for f in result['models']['gfs']['frames']))
    def test_horizon_cycle_and_optional_icon_budget(self):
        from prepare_ruc_pages import fit_synoptic_budget
        self.assertEqual(extended_hours('icon',datetime(2026,10,8,0,tzinfo=timezone.utc))[0],180)
        self.assertEqual(extended_hours('icon',datetime(2026,10,8,6,tzinfo=timezone.utc))[0],120)
        for model,end in [('gfs',384),('ifs',360),('icon-eu',120)]:self.assertEqual(extended_hours(model,datetime.now(timezone.utc))[0],end)
        payload={'models':{id:{'frames':[{'hour':h,'bytes':1000} for h in CORE_HOURS+(60,72,120)]} for id in ('icon-eu','icon')}}
        result=fit_synoptic_budget(payload,15000)
        self.assertNotIn('icon',result['models'])
        self.assertIn(120,[f['hour'] for f in result['models']['icon-eu']['frames']])
class ReuseTests(unittest.TestCase):
    def published(self,stamp):
        import gzip,hashlib,json
        from build_synoptic_fields import ALGORITHM
        ref=lambda name,hour:{'hour':hour,'file':name,'bytes':len(self.files.setdefault(name,gzip.compress(name.encode(),mtime=0))),'sha256':hashlib.sha256(self.files[name]).hexdigest()}
        self.files={}
        product=lambda model:{'run':stamp.isoformat(),'frames':[ref(f'{model}-{h:03d}.bin',h) for h in CORE_HOURS],'origins':[]}
        models={'gfs':product('gfs'),'icon-eu':{**product('icon-eu'),'cloudWeatherFrames':[ref('icon-eu-cw-003.bin',3)],'surface':{'gust':{'unit':'km/h','frames':[ref('icon-eu-gust-003.bin',3)]}}}}
        index=json.dumps({'schema':'mid.synoptic.fields.v1','algorithm':ALGORITHM,'models':models}).encode()
        self.prefix=f"runs/x__synoptic_{hashlib.sha256(index).hexdigest()[:16]}/synoptic-fields/"
        return models,{'latest.json':json.dumps({'synopticFields':{'key':self.prefix+'index.json'}}).encode(),self.prefix+'index.json':index}
    def restore(self,site,out):
        import json,threading
        import build_synoptic_fields as module
        from unittest.mock import patch
        self.urls=[];lock=threading.Lock()
        def get(url,timeout):
            with lock:self.urls.append(url)
            self.assertTrue(url.startswith('https://meteomartini.github.io/MID-Data/'))
            key=url.removeprefix('https://meteomartini.github.io/MID-Data/');content=site.get(key,self.files.get(key.removeprefix(self.prefix)))
            if content is None:raise module.requests.HTTPError('404')
            return type('Response',(),{'content':content,'json':lambda self:json.loads(content)})()
        with patch.object(module,'_get',side_effect=get):return module.restore_cache(out)
    def test_complete_cycles_are_restored_byte_for_byte_from_the_data_site(self):
        models,site=self.published(datetime.now(timezone.utc).replace(microsecond=0))
        with tempfile.TemporaryDirectory() as td:
            self.assertEqual(self.restore(site,Path(td)),models)
            self.assertEqual({p.name:p.read_bytes() for p in Path(td).iterdir()},self.files)
            self.assertEqual(len(self.urls),len(set(self.urls)))
    def test_one_damaged_or_missing_file_drops_only_its_whole_model(self):
        for name,change in (('icon-eu-gust-003.bin',b'damaged'),('icon-eu-012.bin',None)):
            with self.subTest(name),tempfile.TemporaryDirectory() as td:
                _,site=self.published(datetime.now(timezone.utc).replace(microsecond=0))
                if change is None:del self.files[name]
                else:self.files[name]=change
                self.assertEqual(set(self.restore(site,Path(td))),{'gfs'})
                self.assertFalse([p for p in Path(td).iterdir() if not p.name.startswith('gfs')])
    def test_kept_terms_are_restored_and_never_cost_the_model(self):
        for damaged in (False,True):
            with self.subTest(damaged),tempfile.TemporaryDirectory() as td:
                import hashlib,json
                stamp=datetime.now(timezone.utc).replace(microsecond=0);models,site=self.published(stamp);data=b'kept';name='prev-gfs-384.bin';self.files[name]=data
                models['gfs']['previous']={'run':(stamp-timedelta(hours=6)).isoformat(),'frames':[{'hour':384,'file':name,'bytes':len(data),'sha256':hashlib.sha256(data).hexdigest()}]}
                index=json.dumps({**json.loads(site[self.prefix+'index.json']),'models':models}).encode();self.prefix=f"runs/x__synoptic_{hashlib.sha256(index).hexdigest()[:16]}/synoptic-fields/"
                site={'latest.json':json.dumps({'synopticFields':{'key':self.prefix+'index.json'}}).encode(),self.prefix+'index.json':index}
                if damaged:self.files[name]=b'bad!'
                restored=self.restore(site,Path(td));self.assertEqual('previous' in restored['gfs'],not damaged);self.assertEqual((Path(td)/name).is_file(),not damaged);self.assertEqual(len(restored),2)
    def test_fallback_to_an_older_run_reports_why(self):
        import io,contextlib,requests,build_synoptic_fields as module
        from unittest.mock import patch
        now=datetime(2027,1,1,8,7,tzinfo=timezone.utc);cached={'run':datetime(2026,12,31,12,tzinfo=timezone.utc).isoformat()}
        output=io.StringIO()
        with patch.object(module.requests,'get',side_effect=requests.HTTPError('503 Slow Down')),contextlib.redirect_stdout(output):
            self.assertIs(module.global_product('ifs',Path('.'),now=now,cached=cached),cached)
        log=output.getvalue()
        self.assertIn('::warning::ifs synoptic uses older run 2026-12-31T12:00:00+00:00',log);self.assertIn('2027010100Z 503 Slow Down',log)
    def test_current_cached_run_stays_quiet(self):
        import io,contextlib,build_synoptic_fields as module
        now=datetime(2027,1,1,8,7,tzinfo=timezone.utc);cached={'run':datetime(2027,1,1,0,tzinfo=timezone.utc).isoformat()}
        output=io.StringIO()
        with contextlib.redirect_stdout(output):self.assertIs(module.global_product('ifs',Path('.'),now=now,cached=cached),cached)
        self.assertEqual(output.getvalue(),'')
    def test_expired_cycle_is_never_reused(self):
        _,site=self.published(datetime.now(timezone.utc)-timedelta(hours=25))
        with tempfile.TemporaryDirectory() as td:self.assertEqual(self.restore(site,Path(td)),{});self.assertEqual(len(self.urls),2)
class LongerRunTests(unittest.TestCase):
    """ICON Global: 00/12 UTC reach +180 h, 06/18 UTC only +120 h."""
    def product(self,run,hours,output,tag):
        import gzip,hashlib
        def ref(prefix,h):
            name=f'icon-{prefix}{h:03d}.bin';data=gzip.compress(f'{tag}:{name}'.encode(),mtime=0);(output/name).write_bytes(data)
            return {'hour':h,'time':(run+timedelta(hours=h)).isoformat(),'file':name,'bytes':len(data),'sha256':hashlib.sha256(data).hexdigest()}
        return {'label':'DWD ICON Global','run':run.isoformat(),'resolutionKm':28,'license':'CC BY 4.0','origins':[],'frames':[ref('',h) for h in hours],'cloudWeatherFrames':[ref('cw-',h) for h in hours if h>=60],'overviewFrames':[ref('ov-',h) for h in hours if h>=60],'surface':{'gust':{'unit':'km/h','frames':[ref('gust-',h) for h in hours if h>=60]},'precipitation':{'unit':'mm/1 h','frames':[ref('precipitation-',72)]}}}
    def build(self,cached_run,cached_hours,new_run,new_hours,out,cached_previous=None):
        import build_synoptic_fields as module
        from unittest.mock import patch
        cached=self.product(cached_run,cached_hours,out,'old')
        if cached_previous:cached['previous']=cached_previous
        def builder(model,output,now=None,hours=HOURS,cached=None,strict_run=False):
            if model!='icon' or strict_run:raise RuntimeError('not part of this test')
            return cached if cached and cached['run']==new_run.isoformat() else self.product(new_run,new_hours,out,'new')
        with patch.object(module,'restore_cache',return_value={'icon':cached}),patch('build_cloud_weather_fields.build'),patch('build_icon_surface_fields.build'),patch('build_icon_overview_fields.build'),patch.object(module,'model_product',side_effect=builder),patch.object(module,'global_product',side_effect=builder):
            return module.build(out)['models']['icon']
    LONG=CORE_HOURS+(60,72,96,120,144,168,180);SHORT=CORE_HOURS+(60,72,96,120)
    def setUp(self):self.run0=datetime.now(timezone.utc).replace(minute=0,second=0,microsecond=0)-timedelta(hours=10)
    def test_shorter_run_keeps_the_later_terms_of_the_longer_one(self):
        import hashlib
        from synoptic_inventory import FILENAME_RE,all_frames
        with tempfile.TemporaryDirectory() as td:
            out=Path(td);product=self.build(self.run0,self.LONG,self.run0+timedelta(hours=6),self.SHORT,out);previous=product['previous']
            self.assertEqual(product['run'],(self.run0+timedelta(hours=6)).isoformat());self.assertEqual([f['hour'] for f in product['frames']],list(self.SHORT))
            self.assertEqual(previous['run'],self.run0.isoformat());self.assertNotIn('origins',previous)
            for frames in (previous['frames'],previous['cloudWeatherFrames'],previous['overviewFrames'],previous['surface']['gust']['frames']):self.assertEqual([f['hour'] for f in frames],[144,168,180])
            self.assertNotIn('precipitation',previous['surface']);names=[f['file'] for f in all_frames(product)];self.assertEqual(len(names),len(set(names)))
            for f in all_frames(product):self.assertRegex(f['file'],FILENAME_RE);self.assertEqual(hashlib.sha256((out/f['file']).read_bytes()).hexdigest(),f['sha256'])
            # Next hour, same 06 UTC run: the kept terms stay.
            again=self.build(self.run0+timedelta(hours=6),self.SHORT,self.run0+timedelta(hours=6),self.SHORT,out,previous);self.assertEqual(again['previous'],previous)
    def test_partial_run_replaces_only_what_it_reaches(self):
        with tempfile.TemporaryDirectory() as td:
            previous=self.build(self.run0,self.LONG,self.run0+timedelta(hours=6),CORE_HOURS+(60,72,144),Path(td))['previous'];self.assertEqual([f['hour'] for f in previous['frames']],[168,180])
    def test_full_run_ends_the_continuation(self):
        with tempfile.TemporaryDirectory() as td:self.assertNotIn('previous',self.build(self.run0,self.LONG,self.run0+timedelta(hours=6),self.LONG,Path(td)))
    def test_expired_run_is_not_kept(self):
        with tempfile.TemporaryDirectory() as td:self.assertNotIn('previous',self.build(self.run0-timedelta(hours=14),self.LONG,self.run0+timedelta(hours=6),self.SHORT,Path(td)))
    def test_storage_budget_drops_kept_terms_first(self):
        from prepare_ruc_pages import fit_synoptic_budget
        frames=lambda hours:[{'hour':h,'bytes':1000,'file':'x'} for h in hours]
        payload={'models':{'icon-eu':{'frames':frames(CORE_HOURS)},'icon':{'frames':frames(CORE_HOURS+(120,)),'previous':{'frames':frames((144,180))}}}}
        result=fit_synoptic_budget(payload,21500);self.assertNotIn('previous',result['models']['icon']);self.assertIn(120,[f['hour'] for f in result['models']['icon']['frames']])
        self.assertEqual(result['cloudWeatherBudget']['pruned'],[{'model':'icon','kind':'previous','reason':'pages-storage-budget'}])
if __name__=='__main__':unittest.main()
