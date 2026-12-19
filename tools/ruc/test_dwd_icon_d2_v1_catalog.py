import unittest
from dwd_icon_d2_v1_catalog import v1_entry, v1_directory, v1_listed_entry, validate_v1_entry

class D2V1Tests(unittest.TestCase):
    def test_exact_live_path(self):
        self.assertEqual(v1_entry('2026120415','t_2m',6)['sourceUrl'],
                         'https://opendata.dwd.de/weather/nwp/v1/m/icon-d2/p/T_2M/r/2026-12-04T15%3A00/s/PT006H00M.grib2')
    def test_pressure_pa(self):
        for p in ('t','relhum'):
            self.assertIn(f'/{p.upper()}/lvt1/100/lv1/85000/r/', v1_directory('2026120415',p))
    def test_coordinates_zero(self):
        for p in ('clat','clon'):
            self.assertTrue(v1_entry('2026120415',p,0)['sourceUrl'].endswith('/PT000H00M.grib2'))
            with self.assertRaises(ValueError): v1_entry('2026120415',p,1)
    def test_local_names_unique(self):
        entries = [v1_entry(t,p,h) for t in ('2026120409','2026120412','2026120415')
                   for p in ('t_2m','pmsl','t','relhum','tot_prec') for h in (1,6,12,24,48)]
        self.assertEqual(len({e['file'] for e in entries}),75)
        self.assertEqual(len({e['sourceUrl'] for e in entries}),75)
    def test_invalid_times(self):
        for t in ('2026120414','2026120424','2026023000','202612041500','20261204T15','2026120415Z'):
            with self.subTest(t=t), self.assertRaises(ValueError): v1_entry(t,'t_2m',6)
    def test_invalid_field_or_lead(self):
        for p in ('../T_2M','T_2M','t_2m?x','unknown','icon-d2-ruc'):
            with self.subTest(p=p), self.assertRaises(ValueError): v1_entry('2026120415',p,6)
        for h in (-1,49,6.0,True,'6'):
            with self.subTest(h=h), self.assertRaises(ValueError): v1_entry('2026120415','t_2m',h)
    def test_exact_listing_variants(self):
        e=v1_entry('2026120415','t_2m',6)
        for link in (e['sourceFile'],e['sourceUrl'],e['sourceUrl'].replace('%3A',':')):
            self.assertEqual(v1_listed_entry('2026120415','t_2m',6,['../',link]),e)
    def test_wrong_listing_origin_cycle_and_field(self):
        e=v1_entry('2026120415','t_2m',6)
        wrong=(e['sourceUrl'].replace('opendata.dwd.de','evil.invalid'),e['sourceUrl'].replace('T15','T12'),
               e['sourceUrl'].replace('/T_2M/','/PMSL/'),e['sourceFile']+'.bz2',e['sourceFile']+'?x=1',
               e['sourceUrl'].replace('PT006','PT007'),'../'+e['sourceFile'])
        for link in wrong:
            with self.subTest(link=link), self.assertRaises(ValueError): v1_listed_entry('2026120415','t_2m',6,[link])
    def test_duplicate_and_missing(self):
        e=v1_entry('2026120415','t_2m',6)
        for links in ([],[e['sourceFile'],e['sourceUrl']]):
            with self.assertRaises(ValueError): v1_listed_entry('2026120415','t_2m',6,links)
    def test_reconstruct_identity(self):
        e=v1_entry('2026120415','t',6)
        self.assertEqual(validate_v1_entry(e),e)
        for key in ('model','run','parameter','leadHours','sourceUrl','sourceFile','file','sourceLayout','grid'):
            with self.subTest(key=key), self.assertRaises(ValueError): validate_v1_entry(dict(e,**{key:'invalid'}))
    def test_unqualified_grid_not_claimed(self):
        self.assertEqual(v1_entry('2026120415','t_2m',6)['grid'],'unverified-native-required')

if __name__ == '__main__': unittest.main()
