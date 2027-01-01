import hashlib
import json,gzip,tempfile,unittest
from datetime import datetime,timezone
from pathlib import Path
from types import SimpleNamespace
from unittest.mock import patch
import numpy as np
import requests
from eccodes import codes_get_message,codes_grib_new_from_samples,codes_release,codes_set,codes_set_values
import dwd_icon_v1 as source

STAMP=datetime(2026,12,23,12,tzinfo=timezone.utc)
UUID='c6b12daa91ad64045b26c1b6452a2a20'
PARAMETERS={ # discipline, category, number, surface type, surface value
    't_2m':(0,0,0,103,2),'pmsl':(0,3,1,101,0),'u_10m':(0,2,2,103,10),'v_10m':(0,2,3,103,10),'vmax_10m':(0,2,22,103,10),
    'clct':(0,6,1,1,0),'ww':(0,19,25,1,0),'t':(0,0,0,100,None),'relhum':(0,1,1,100,None),'fi':(0,3,4,100,None),
    'u':(0,2,2,100,None),'v':(0,2,3,100,None),'tot_prec':(0,1,52,1,0),
    'ceiling':(0,6,13,2,0),'hsurf':(0,3,6,1,0),'hzerocl':(0,3,6,4,0),'qc':(0,1,22,150,None),'hhl':(0,3,6,150,None),
    'tke':(0,19,11,150,None),'u_layer':(0,2,2,150,None),'v_layer':(0,2,3,150,None),'echotop':(0,3,0,25,None),
    'h_snow':(0,1,11,1,0),'snow_gsp':(0,1,56,1,0),'snow_con':(0,1,55,1,0),'grau_gsp':(0,1,75,1,0),'snowlmt':(0,1,204,4,0),
}
def cells(model):
    """Staggered native-like cell centres, deliberately off the display grid."""
    lats,lons,_,_=source.GRIDS[model];step=lats[1]-lats[0]
    lat=np.arange(lats[0]-step,lats[-1]+2*step,step*.9);lon=np.arange(lons[0]-step,lons[-1]+2*step,step*.9)
    y,x=np.meshgrid(lat,lon,indexing='ij');return y.ravel()+step*.17,x.ravel()+step*.11
def grib(field,values,hour=0,level=None,uuid=UUID,missing=None):
    handle=codes_grib_new_from_samples('GRIB2')
    try:
        discipline,category,number,surface,value=PARAMETERS[field]
        statistic={'tot_prec':1,'snow_gsp':1,'snow_con':1,'grau_gsp':1,'vmax_10m':2,'echotop':3}.get(field)
        codes_set(handle,'centre',78);codes_set(handle,'discipline',discipline)
        codes_set(handle,'dataDate',20261223);codes_set(handle,'dataTime',1200)
        codes_set(handle,'productDefinitionTemplateNumber',8 if statistic else 0)
        codes_set(handle,'parameterCategory',category);codes_set(handle,'parameterNumber',number)
        if surface==150:codes_set(handle,'genVertHeightCoords',1) # model layers carry the longer section 4 of the originals
        codes_set(handle,'typeOfFirstFixedSurface',surface);codes_set(handle,'scaleFactorOfFirstFixedSurface',0)
        codes_set(handle,'scaledValueOfFirstFixedSurface',(level if surface in (25,150) else level*100) if level else value)
        if number>=192:codes_set(handle,'localTablesVersion',1);codes_set(handle,'typeOfSecondFixedSurface',101) # DWD-local, as in the originals
        if statistic:
            codes_set(handle,'typeOfStatisticalProcessing',statistic);codes_set(handle,'stepUnits','m' if field=='echotop' else 'h');codes_set(handle,'stepRange',f'{hour*60-15}-{hour*60}' if field=='echotop' else f'0-{hour}' if statistic==1 or not hour else f'{hour-1}-{hour}')
        else:codes_set(handle,'forecastTime',hour)
        codes_set(handle,'gridDefinitionTemplateNumber',101);codes_set(handle,'numberOfDataPoints',len(values));codes_set(handle,'uuidOfHGrid',uuid)
        if missing is not None:codes_set(handle,'bitmapPresent',1);codes_set(handle,'missingValue',9999.);values=np.where(missing,9999.,values)
        codes_set(handle,'bitsPerValue',24);codes_set_values(handle,values);return codes_get_message(handle)
    finally:codes_release(handle)

class SourceTests(unittest.TestCase):
    def setUp(self):source._grids.clear()
    def test_paths_match_the_published_directory_layout(self):
        self.assertEqual(source.directory('icon-eu','clct',STAMP),'https://opendata.dwd.de/weather/nwp/v1/m/icon-eu/p/CLCT/r/2026-12-23T12%3A00/s/')
        self.assertEqual(source.directory('icon','relhum',STAMP,850),'https://opendata.dwd.de/weather/nwp/v1/m/icon/p/RELHUM/lvt1/100/lv1/85000/r/2026-12-23T12%3A00/s/')
        for model,field in (('icon-xx','t'),('icon','../t')):
            with self.assertRaises(ValueError):source.directory(model,field,STAMP)
    def test_only_full_hours_are_listed(self):
        page='<a href="../">../</a><a href="PT000H00M.grib2">a</a><a href="/x/PT012H00M.grib2">b</a><a href="PT012H15M.grib2">c</a>'
        with patch.object(source.requests.Session,'get',return_value=SimpleNamespace(text=page,raise_for_status=lambda:None)):self.assertEqual(source.available_hours('icon-d2','tot_prec',STAMP),{0,12})
    def test_one_bounded_retry_and_no_foreign_payload(self):
        answers=[requests.ConnectionError('reset'),SimpleNamespace(content=b'GRIBxx',raise_for_status=lambda:None)]
        with patch.object(source.requests.Session,'get',side_effect=answers),patch.object(source.time,'sleep'):self.assertEqual(source.fetch('icon','ww',STAMP,3)[0],b'GRIBxx')
        with patch.object(source.requests.Session,'get',side_effect=requests.ConnectionError('down')) as get,patch.object(source.time,'sleep'):
            with self.assertRaises(requests.ConnectionError):source.fetch('icon','ww',STAMP,3)
            self.assertEqual(get.call_count,2)
        with patch.object(source.requests.Session,'get',return_value=SimpleNamespace(content=b'<html>',raise_for_status=lambda:None)):
            with self.assertRaises(ValueError):source.fetch('icon','ww',STAMP,3)
    def test_nearest_cell_reference_and_domain_limits(self):
        for model in source.GRIDS:
            lat,lon=cells(model);mapping=source.native_mapping(model,lat,lon,UUID);rng=np.random.default_rng(7)
            for row,col in zip(rng.integers(0,len(mapping['lats']),25),rng.integers(0,len(mapping['lons']),25)):
                y,x=np.radians(mapping['lats'][row]),np.radians(mapping['lons'][col]);a,b=np.radians(lat),np.radians(lon)
                distance=2*6371*np.arcsin(np.sqrt(np.sin((a-y)/2)**2+np.cos(y)*np.cos(a)*np.sin((b-x)/2)**2)) # independent haversine search
                self.assertAlmostEqual(distance[mapping['indices'][row*len(mapping['lons'])+col]],distance.min(),places=6)
            with self.assertRaises(ValueError):source.native_mapping(model,lat[lat<lat.mean()-4],lon[lat<lat.mean()-4],UUID)
        lat,lon=cells('icon-d2');near=(abs(lat-46)<1)&(abs(lon+2)<1) # a hole in the domain stays missing
        mapping=source.native_mapping('icon-d2',lat[~near],lon[~near],UUID);valid=mapping['valid'].reshape(len(mapping['lats']),-1)
        self.assertFalse(valid[np.argmin(abs(mapping['lats']-46)),np.argmin(abs(mapping['lons']+2))]);self.assertTrue(valid[np.argmin(abs(mapping['lats']-51)),np.argmin(abs(mapping['lons']-7))])
    def test_foreign_grid_or_length_is_rejected(self):
        from build_synoptic_fields import decode
        lat,lon=cells('icon-eu');mapping=source.native_mapping('icon-eu',lat,lon,UUID);values=np.full(len(lat),280.)
        self.assertEqual(decode(grib('t',values,3,850),'2026122312',3,'t',850,mapping)[2].shape,(329,689))
        for payload in (grib('t',values,3,850,uuid='0'*32),grib('t',values[:-1],3,850)):
            with self.assertRaises(ValueError):decode(payload,'2026122312',3,'t',850,mapping)

class BuilderTests(unittest.TestCase):
    """Real GRIB2 messages on a native-like grid through every converted builder."""
    def setUp(self):
        source._grids.clear();self.requests=[]
        self.coords={model:cells(model) for model in source.GRIDS}
    def values(self,model,field,hour,level):
        lat,lon=self.coords[model]
        return {'t_2m':283+.2*(lat-51),'pmsl':101300+200*(lat-51),'u_10m':np.full(len(lat),3.),'v_10m':np.full(len(lat),4.),'vmax_10m':np.full(len(lat),20.),
            'clct':np.clip(50+5*(lon-10),0,100),'ww':np.where(lat>51,61.,0.),'t':288-.5*(lat-50),'relhum':np.clip(60+2*(lon-10),0,100),
            'fi':((5500-10*(lat-50)) if level==500 else np.full(len(lat),100.))*9.80665,'u':np.full(len(lat),30.),'v':np.full(len(lat),5.),'tot_prec':np.where(lon>9,.5*hour,0.),
            # 0.5 mm/h in the east: snow in the north, a mixture in the middle, rain in the south.
            'snow_gsp':np.where(lon>9,np.where(lat>55,.4,np.where(lat>52,.2,0.)),0.)*hour,'snow_con':np.where((lon>9)&(lat>55),.1*hour,0.),'grau_gsp':np.zeros(len(lat)),
            'h_snow':np.where(lat>50,.123,0.),'snowlmt':np.full(len(lat),1234.4)}[field]
    def load(self,model,field,stamp,hour,level=None,surface=100):
        self.assertEqual(stamp,STAMP);self.requests.append((model,field,hour,level))
        # DWD leaves the snowfall limit empty where the model gives none.
        with source.LOCK:message=grib(field+'_layer' if surface==150 and field in ('u','v') else field,self.values(model,field,hour,level),hour,level,missing=self.coords[model][0]>52 if field=='snowlmt' else None)
        return message,{'url':source.directory(model,field,stamp,level),'sha256':'0'*64}
    def patched(self,module):
        grid=lambda model,stamp:(source.native_mapping(model,*self.coords[model],UUID),[])
        cache={};cached=lambda model,stamp:cache.setdefault(model,grid(model,stamp))
        def hours(model,field,stamp,level=None,surface=100):
            if stamp!=STAMP:raise requests.HTTPError('404')
            return set(range(0,181))
        return patch.multiple(module,available_hours=hours,fetch=self.load,load_grid=cached)
    def test_totals_and_model_maps(self):
        import build_precipitation_totals as totals,build_model_map_fields as maps
        with tempfile.TemporaryDirectory() as td,self.patched(totals),self.patched(maps),patch.object(maps,'HOURS',(1,6)):
            data=totals.build(Path(td)/'totals.json',datetime(2026,12,23,13,tzinfo=timezone.utc))
            self.assertEqual([frame['hours'] for frame in data['frames']],[6,12,24,48]);self.assertEqual(data['frames'][-1]['maximum'],24)
            lats,lons=np.array(data['lats']),np.array(data['lons']);self.assertEqual((len(lats),len(lons)),(411,506));self.assertEqual((lats[0],lats[-1],lons[0],lons[-1]),(47,55.2,5.5,15.6))
            grid=np.array(data['frames'][0]['values']).reshape(411,506);self.assertEqual(grid[0,0],0);self.assertEqual(grid[0,-1],30)
            index=maps.build(Path(td)/'maps',data)
            self.assertEqual({k:len(v['frames']) for k,v in index['products'].items()},dict.fromkeys(('temperature','pressure','wind','gust','cloud','thetae','sigwx','precipitation'),2))
            read=lambda name:json.loads(gzip.decompress((Path(td)/'maps'/name).read_bytes()))
            self.assertEqual(set(read('wind-006.bin')['values']),{180});self.assertEqual(set(read('gust-006.bin')['values']),{720})
            self.assertEqual(set(read('sigwx-006.bin')['values']),{0,610});self.assertEqual(set(read('precipitation-006.bin')['values']),{0,5})
            self.assertTrue(read('pressure-006.bin')['isobars'])
    def test_all_three_models_with_cloud_weather(self):
        import build_synoptic_fields as synoptic,build_cloud_weather_fields as clouds
        for model,shape in (('icon-d2',(746,1215)),('icon-eu',(329,689)),('icon',(165,345))):
            with self.subTest(model),tempfile.TemporaryDirectory() as td,self.patched(synoptic),self.patched(clouds),patch.object(clouds,'cloud_hours',return_value=(0,3)):
                product=synoptic.model_product(model,Path(td),now=datetime(2026,12,23,16,tzinfo=timezone.utc),hours=(3,))
                self.assertEqual(product['run'],STAMP.isoformat());field=json.loads(gzip.decompress((Path(td)/f'{model}-003.bin').read_bytes()))
                self.assertEqual((len(field['lats']),len(field['lons'])),shape);self.assertTrue(field['height']['features'] and field['pressure']['features'])
                clouds.build({model:product},Path(td));self.assertEqual([frame['hour'] for frame in product['cloudWeatherFrames']],[0,3])
                before=json.dumps(product)
                with patch.multiple(clouds,available_hours=self.fail,load_grid=self.fail):clouds.build({model:product},Path(td)) # complete cycle: neither listings nor grid
                self.assertEqual(json.dumps(product),before)
                (Path(td)/f'{model}-cw-003.bin').unlink();clouds.build({model:product},Path(td));self.assertEqual(json.dumps(product),before) # a gap is rebuilt identically
                pair=json.loads(gzip.decompress((Path(td)/f'{model}-cw-003.bin').read_bytes()));self.assertEqual(set(pair['weather']),{0,61});self.assertGreaterEqual(min(pair['cloud']),0)
    def test_flight_area_maps(self):
        import build_flight_area_fields as flight
        from synoptic_inventory import FILENAME_RE,frame_references
        lat,_=self.coords['icon-d2'];original=self.values;layers=(64,65);pressure=(1000,850,700)
        def values(model,field,hour,level):
            own={'hsurf':np.full(len(lat),100.),'hzerocl':np.full(len(lat),500.),
                # 1234 m above ground, none (terrain + 16,000 m) in the south
                'ceiling':np.where(lat>48,1334.,16100.),'hhl':np.full(len(lat),{64:3000.,65:1500.,66:100.}.get(level,0)),
                'qc':np.where(lat>50,{64:2e-4,65:1e-4}.get(level,0),0.),
                'tke':np.where(lat>50,6.,.01),'echotop':np.where(lat>50,30_090.,-999.)}
            if field in own:return own[field]
            if field=='t':return np.full(len(lat),{1000:280.,850:271.,700:263.}[level])
            if field=='fi':return np.full(len(lat),{1000:100.,850:1500.,700:3100.,500:5500.,400:7200.,300:9200.,250:10400.,200:11800.}[level]*9.80665)
            return original(model,field,hour,level)
        self.values=values
        with tempfile.TemporaryDirectory() as td,self.patched(flight),patch.multiple(flight,HOURS=(1,3),ICING_HOURS=(3,),LAYERS=layers,PRESSURE=pressure,TURBULENT=(65,),SHEAR_LAYERS=layers):
            product={'run':STAMP.isoformat()};out=Path(td);flight.build({'icon-d2':product,'icon-eu':{}},out)
            references=dict((prefix,[f['hour'] for p,f in frame_references(product) if p==prefix]) for prefix in ('fa-','fi-','ft-'));self.assertEqual(references,{'fa-':[1,3],'fi-':[3],'ft-':[3]})
            for prefix,frame in frame_references(product):self.assertTrue(FILENAME_RE.fullmatch(frame['file']))
            read=lambda name:json.loads(gzip.decompress((out/name).read_bytes()));field=read('icon-d2-fa-003.bin');rows=np.array(field['lats']);shape=(len(rows),len(field['lons']))
            grid=lambda f,key:np.array([np.nan if v is None else v for v in f[key]]).reshape(shape)
            self.assertEqual(set(grid(field,'ceiling')[rows>48.2].ravel()),{40});self.assertEqual(set(grid(field,'ceiling')[rows<47.8].ravel()),{101});self.assertEqual(set(field['gust']),{39})
            ice=read('icon-d2-fi-003.bin');water=grid(ice,'water')
            # Upper layer 2250 m: -5.8 °C, 0.2 g/kg. The lower one (800 m) is above freezing and must not count.
            self.assertEqual(set(water[rows<49.8].ravel()),{0});self.assertEqual(set(water[rows>50.2].ravel()),{20});self.assertEqual(set(grid(ice,'base')[rows>50.2].ravel()),{49});self.assertEqual(set(grid(ice,'top')[rows>50.2].ravel()),{99});self.assertTrue(np.isnan(grid(ice,'base')[rows<49.8]).all())
            # An echo up to 300.9 hPa is FL300; no echo is 0, never missing.
            self.assertEqual((set(grid(field,'echoTop')[rows>50.2].ravel()),set(grid(field,'echoTop')[rows<49.8].ravel())),({300},{0}))
            # 6 J/kg at 1400 m above ground: q = 3.46 m/s, length 264 m, EDR 0.21; the layer reaches half way to its neighbours.
            rough=read('icon-d2-ft-003.bin');self.assertEqual([set(grid(rough,key)[rows>50.2].ravel()) for key in ('turbulence','turbulenceBase','turbulenceTop')],[{21},{26},{74}])
            self.assertTrue(np.isnan(grid(rough,'turbulenceBase')[rows<49.8]).all());self.assertEqual((set(rough['cat'])-{None},set(rough['shear'])-{None}),({0},{0}))
            count=len(self.requests);flight.build({'icon-d2':product},out);self.assertEqual(len(self.requests),count) # complete cycle
            product['flightAlgorithm']='earlier';flight.build({'icon-d2':product},out);asked={field for _,field,*_ in self.requests[count:]} # maps of an earlier calculation are built again
            self.assertTrue({'qc','tke'}<=asked);self.assertNotIn('ceiling',asked);self.assertEqual(product['flightAlgorithm'],flight.ALGORITHM)
            self.values=lambda model,field,hour,level:values(model,field,hour,level)*(1000 if field=='qc' else 1) # one broken field: only its map is missing
            broken={'run':STAMP.isoformat()};flight.build({'icon-d2':broken},out);self.assertEqual((len(broken['flightFrames']),broken['flightIcingFrames']),(2,[]))
            self.values=lambda model,field,hour,level:values(model,field,hour,level)*(1e4 if field in ('tke','echotop') else 1)
            broken={'run':STAMP.isoformat()};flight.build({'icon-d2':broken},out);self.assertEqual([len(broken[key]) for key in ('flightFrames','flightIcingFrames','flightTurbulenceFrames')],[2,1,0]);self.assertNotIn('echoTop',read('icon-d2-fa-003.bin'))
    def test_turbulence_and_shear_against_hand_calculation(self):
        import build_flight_area_fields as flight
        cell=lambda v:np.array([[float(v)]]);nan=np.nan;ground=cell(100)
        # 10 kt more over 500 ft = 2 kt per 100 ft; turning wind counts like a stronger one; above 2,000 ft it is no longer low level.
        kt=1.852/3.6;centres=[cell(100+v*.3048) for v in (3000,700,200)]
        shear=lambda *u:flight.wind_shear([cell(v*kt) for v in u],[cell(0)]*3,centres,ground)[0,0]
        self.assertEqual((shear(90,20,10),shear(90,-10,20)),(20,60));self.assertTrue(np.isnan(shear(0,nan,10)))
        # The base and top belong to the strongest class only, and a missing layer is never calm air.
        rates=np.array([cell(.12),cell(.25),cell(.3)]);self.assertEqual([v[0,0] for v in flight.strongest(rates,[cell(3000),cell(2000),cell(1000)],[cell(4000),cell(3000),cell(2000)])],[30,1000,3000])
        self.assertTrue(np.isnan(flight.strongest(np.array([cell(.5),cell(nan)]),[cell(0)]*2,[cell(1)]*2)[0][0,0]))
        # A jet edge: u grows with height by 0.01/s and northwards by 5e-5/s, plus the metric term of the sphere.
        lats,lons=np.arange(48,54,.04),np.arange(5,14,.04);north=np.radians(lats-51)[:,None]*6_371_000*np.ones(len(lons))
        u=[5e-5*north,5e-5*north+20];level=[np.full(north.shape,v) for v in (8000.,10000.)];still=[north*0]*2
        index=flight.ellrod(u,still,level,lats,lons)[0];row=75;expected=.01*(5e-5+10*np.tan(np.radians(lats[row]))/6_371_000)
        self.assertAlmostEqual(index[row,100]/expected,1,2);self.assertTrue(np.isfinite(index).all())
        hole=[v.copy() for v in u];hole[0][:,:60]=nan;self.assertTrue(np.isnan(flight.ellrod(hole,still,level,lats,lons)[0][:,:60]).all())
        # The index of 1.36e-6 per s² marks MOD (EDR 0.20), one of 3.66e-7 LGT (0.10).
        self.assertEqual([round(float(np.exp(flight.CAT_A+flight.CAT_B*np.log(v))),2) for v in (3.66e-7,1.36e-6)],[.1,.2])
        self.assertEqual([round(float(v)) for v in flight.echo_flight_level(np.array([-999.,50_000,30_090,20_000,nan]))[:4]],[0,183,300,387])
    def test_missing_or_inverted_heights_are_never_calm_or_ice_free(self):
        import build_flight_area_fields as flight
        nan=np.nan;cell=lambda v:np.array([[float(v)]]);kt=1.852/3.6
        def shear(speeds,heights):
            return flight.wind_shear([cell(v*kt) for v in speeds],[cell(0)]*len(speeds),[cell(100+v*.3048) for v in heights],cell(100))[0,0]
        self.assertEqual(shear((20,20,20),(1500,700,200)),0) # a genuine zero stays zero
        for heights in ((nan,700,200),(nan,nan,200),(1500,nan,200),(1500,700,nan),(1500,200,700),(200,700,200),(700,700,200)):
            self.assertTrue(np.isnan(shear((90,20,10),heights)),heights)
        self.assertEqual(shear((500,90,20,10),(nan,3000,700,200)),20) # above the limit a gap no longer matters
        self.assertEqual(shear((500,90,20,10),(2500,3000,700,200)),20)
        self.assertTrue(np.isnan(shear((20,20,20,20),(1500,3000,700,200)))) # a later height back below the limit contradicts it
        middles=lambda *edges:[v[0,0] for v in flight.layer_centres([cell(v) for v in edges],cell(710))]
        self.assertEqual(middles(400,300,200),[350,250]);self.assertEqual(middles(2000,2100,400,200)[1:],[1250,300]);self.assertTrue(np.isnan(middles(400,300,350,150)[1])) # the mean alone would look ordered
        centres=flight.layer_centres([cell(100+v*.3048) for v in (1000,2500,2400,700,200)],cell(710)) # the upper boundary of the top layer is back below the limit
        self.assertTrue(np.isnan(flight.wind_shear([cell(5)]*4,[cell(0)]*4,centres,cell(100))[0,0]))
        def ice(edges,water=(0,0,0)):
            heights=[cell(v) for v in (0,500,1000,2000,3000,4000,5000,6500,9000)]
            return flight.icing([cell(v) for v in water],[cell(260)]*9,heights,[cell(v) for v in edges])[0][0,0]
        self.assertEqual(ice((3000,2000,1000,100)),0)
        for edges in ((nan,2000,1000,100),(3000,nan,1000,100),(3000,2000,nan,100),(3000,2000,1000,nan),(3000,1000,2000,100)):
            self.assertTrue(np.isnan(ice(edges)),edges)
        self.assertTrue(np.isnan(ice((7000,6000,8000,1000,100),(1e-3,0,0,0))))
        self.assertEqual(ice((nan,8000,1000,100)),0) # everything above 24,500 ft is out of scope

    def test_missing_cells_are_never_free_of_icing(self):
        import build_flight_area_fields as flight
        cell=lambda *v:np.array([v],dtype=float);nan=np.nan
        with patch.object(flight,'PRESSURE',(1000,700)):
            most,base,_=flight.icing([cell(1e-4,nan,1e-4,0)],[cell(260,260,nan,260),cell(250,250,250,250)],[cell(0,0,0,0),cell(3000,3000,3000,3000)],[cell(2000,2000,2000,nan),cell(1000,1000,1000,nan)])
        self.assertGreater(most[0,0],.05);self.assertEqual(base[0,0],1000);self.assertTrue(np.isnan(most[0,1:]).all())
        self.assertEqual(flight.ceiling_hundreds_ft(cell(100+3047,100+3049,16100,nan,90),100)[0].tolist()[:3],[99,100,101])
    def test_surface_maps_of_the_icon_models(self):
        import build_icon_surface_fields as surface
        from synoptic_inventory import FILENAME_RE,frame_references
        for model,expected in (('icon-eu',{'wind':180,'gust':720,'snowdepth':123,'snowlimit':12340,'rainsum':None}),('icon',{'gust':720,'precipitation':5,'snowdepth':123,'rainsum':None}),('icon-d2',{'snowdepth':123,'snowlimit':12340})):
            with self.subTest(model),tempfile.TemporaryDirectory() as td,self.patched(surface),patch.object(surface,'cloud_hours',return_value=(0,1,3)):
                product={'run':STAMP.isoformat()};out=Path(td);surface.build({model:product,'gfs':{}},out)
                self.assertEqual({k:[f['hour'] for f in v['frames']] for k,v in product['surface'].items()},dict.fromkeys(expected,[1,3]))
                for kind,value in expected.items():
                    ref=product['surface'][kind]['frames'][1];field=json.loads(gzip.decompress((out/ref['file']).read_bytes()))
                    self.assertEqual(ref['intervalHours'],1 if kind in ('gust','precipitation') else 3 if kind=='rainsum' else 0);known=[v for v in field['values'] if v is not None]
                    if kind=='rainsum': # the sum since the start of the run, in steps of 0.05 mm
                        value=round(self.values(model,'tot_prec',3,None).max()/.05);self.assertEqual((field['scale'],field['unit']),(.05,'mm'))
                    self.assertEqual(max(known),value)
                for prefix,frame in frame_references(product):self.assertRegex(frame['file'],FILENAME_RE);self.assertEqual(frame['file'],f"{model}-{prefix}{frame['hour']:03d}.bin") # publication refuses any other name
                count=len(self.requests);surface.build({model:product},out);self.assertEqual(len(self.requests),count) # same run: reuse, no download
                before=json.dumps(product)
                with patch.multiple(surface,available_hours=self.fail,load_grid=self.fail):surface.build({model:product},out) # nor listings or grid
                self.assertEqual(json.dumps(product),before)
                (out/f'{model}-snowdepth-003.bin').unlink();surface.build({model:product},out);self.assertEqual(json.dumps(product),before) # a gap is rebuilt identically
    def test_snow_fields_keep_missing_limits_and_reject_foreign_parameters(self):
        import build_icon_surface_fields as surface
        from build_model_map_fields import read_field
        with tempfile.TemporaryDirectory() as td,self.patched(surface),patch.object(surface,'cloud_hours',return_value=(1,)):
            product={'run':STAMP.isoformat()};surface.build({'icon-eu':product},Path(td));field=json.loads(gzip.decompress((Path(td)/'icon-eu-snowlimit-001.bin').read_bytes()))
            grid=np.array(field['values'],dtype=object).reshape(len(field['lats']),len(field['lons']));south=np.array(field['lats'])<51.8;north=np.array(field['lats'])>52.2
            self.assertEqual((field['unit'],set(grid[south].ravel()),set(grid[north].ravel())),('m',{12340},{None})) # never 0 m
            depth=json.loads(gzip.decompress((Path(td)/'icon-eu-snowdepth-001.bin').read_bytes()));self.assertEqual((depth['unit'],set(depth['values'])),('cm',{0,123}))
        mapping=source.native_mapping('icon',*self.coords['icon'],UUID);size=len(self.coords['icon'][0])
        for field,sent,value in (('h_snow','snowlmt',1.),('snowlmt','h_snow',1.),('h_snow','h_snow',60.),('h_snow','h_snow',-1.),('snowlmt','snowlmt',9500.)):
            with self.subTest(field=field,sent=sent),self.assertRaises(ValueError):read_field(grib(sent,np.full(size,value),1),'2026122312',1,field,mapping,source.remap)
    def test_overview_splits_the_dwd_amounts_by_phase(self):
        import build_cloud_weather_fields as clouds,build_icon_overview_fields as overview,build_icon_surface_fields as surface
        from synoptic_inventory import FILENAME_RE,frame_references
        for model in ('icon-eu','icon','icon-d2'):
            hours=dict(return_value=(1,3))
            with self.subTest(model),tempfile.TemporaryDirectory() as td,self.patched(surface),self.patched(clouds),self.patched(overview),patch.object(clouds,'cloud_hours',**hours),patch.object(surface,'cloud_hours',**hours),patch.object(overview,'cloud_hours',**hours):
                product={'run':STAMP.isoformat()};out=Path(td);clouds.build({model:product},out);surface.build({model:product},out);self.requests.clear();overview.build({model:product},out)
                self.assertEqual([(f['hour'],f['intervalHours']) for f in product['overviewFrames']],[(1,1),(3,1)])
                for prefix,frame in frame_references(product):self.assertRegex(frame['file'],FILENAME_RE)
                self.assertFalse({'ww','clct','h_snow'}&{field for _,field,_,_ in self.requests}) # taken from the files of this run
                field=json.loads(gzip.decompress((out/product['overviewFrames'][1]['file']).read_bytes()));lat,lon=np.array(field['lats']),np.array(field['lons'])
                at=lambda key,y,x:np.array(field[key],dtype=object).reshape(len(lat),len(lon))[abs(lat-y).argmin(),abs(lon-x).argmin()]
                self.assertEqual([(at('rate',y,14),at('phase',y,14)) for y in (56.5,53.5,49.)],[(5,3),(5,2),(5,1)]);self.assertEqual((at('rate',49.,7),at('phase',49.,7)),(0,0))
                self.assertEqual((at('snowDepth',53.5,14),at('gust',49.,14)),(123,72));self.assertEqual({f['properties']['level']%6 for f in field['thickness']['features']},{0});self.assertTrue(field['pressure']['features'])
                count=len(self.requests);overview.build({model:product},out);self.assertEqual(len(self.requests),count)
                # The same amounts mark the mixture beside the untouched weather code.
                ref=product['cloudWeatherFrames'][1];raw=(out/ref['file']).read_bytes();self.assertEqual((ref['bytes'],ref['sha256']),(len(raw),hashlib.sha256(raw).hexdigest()))
                pair=json.loads(gzip.decompress(raw));cells=set(pair['sleet']);phase=np.array(field['phase']);self.assertEqual(set(pair['weather']),{0,61});self.assertEqual(ref['sleet'],len(cells))
                self.assertTrue(cells);self.assertEqual(cells,{i for i in np.flatnonzero(phase==2).tolist() if pair['weather'][i]==61})
                # A rebuilt cloud/weather file never stays without it.
                clouds.build({model:{**product,'cloudWeatherFrames':[]}},out);fresh={**product,'cloudWeatherFrames':[]};clouds.build({model:fresh},out);overview.build({model:fresh},out);self.assertTrue(all('sleet' in f for f in fresh['cloudWeatherFrames']))
    def test_mixture_beside_the_weather_code(self):
        from precipitation_sleet import sleet_cells
        #  mixture, pure rain, pure snow, trace, freezing, thunder, dry code, missing, rimed snow, graupel shower, unknown temperature, supercooled
        weather=[61,61,71,61,66,95,3,61,73,80,80,71];rain=[.5,1,.05,.02,.5,.5,.5,np.nan,.5,1,1,.5];snow=[.5,.05,1,.02,.5,.5,.5,.5,0,0,0,.5];graupel=[0,0,0,0,0,0,0,0,.5,1,1,0];temperature=[1,1,1,1,1,1,1,1,1,6,np.nan,-4]
        self.assertEqual(sleet_cells(weather,rain,snow,graupel,temperature,1),[0,8]);self.assertEqual(sleet_cells([61],[.05],[.05],[0],[1],3),[])
    def test_phase_classes_missing_cells_and_impossible_parts(self):
        from build_icon_overview_fields import classify
        n=np.nan;total=np.array([1.,1.,1.,1.,0.,n,3.]);frozen=np.array([0.,.5,.95,0.,0.,0.,3.]);weather=np.array([61,61,71,66,95,61,n])
        rate,phase=classify(total,frozen,weather,1);np.testing.assert_array_equal(rate,[1,1,1,1,0,n,3]);np.testing.assert_array_equal(phase,[1,2,3,4,8,n,3])
        self.assertEqual(classify(np.array([3.]),np.array([0.]),np.array([95.]),3),(np.array([1.]),np.array([9.]))) # three-hour mean rate, rain with thunderstorm
        with self.assertRaises(ValueError):classify(np.array([1.]),np.array([1.5]),np.array([71.]),1)
        with self.assertRaises(ValueError):classify(np.array([-1.]),np.array([0.]),np.array([0.]),1)
    def test_hourly_sum_keeps_missing_cells_and_rejects_resets(self):
        from build_icon_surface_fields import hourly_sum
        result=hourly_sum(np.array([1.,np.nan,2.]),np.array([1.5,np.nan,1.99]));self.assertEqual(result[0],.5);self.assertTrue(np.isnan(result[1]));self.assertEqual(result[2],0)
        for start,end in (([3.],[2.]),([np.nan],[1.])):
            with self.assertRaises(ValueError):hourly_sum(np.array(start),np.array(end))
if __name__=='__main__':unittest.main()
