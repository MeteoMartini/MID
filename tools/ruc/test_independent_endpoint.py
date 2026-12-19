import copy
import datetime as dt
import hashlib
import json
from pathlib import Path
import unittest
from unittest.mock import patch

import independent_endpoint as endpoint
from check_ruc_health import SnapshotContractError


class EndpointTests(unittest.TestCase):
    def setUp(self):
        run=dt.datetime.now(dt.timezone.utc).replace(minute=0,second=0,microsecond=0)
        self.meta=self.manifest(run)

    def manifest(self,run):
        axis=[(run+dt.timedelta(hours=h)).strftime('%Y-%m-%dT%H:%M') for h in range(28)]
        return {'schema':'mid.dwd.ruc.grid.v2','storageProfile':'pages-lossless-v1',
                'run':axis[0],'times':axis,'deterministic':{'times':axis},
                'epsSummary':{'times':axis},'eps':{'times':axis,'memberCount':20},
                'pointCount':2,'grid':{'nativePointCount':2},
                'migration':{'schema':'mid.ruc.migration-active.v1','productionEnabled':True},
                'pages':{'profile':'pages-lossless-v1','losslessTransport':{
                    'profile':'mid.ruc.compressed-pages.v1','mode':'replacement','rawRetained':False}}}

    def fetcher(self,meta=None,header='independent-v1',corrupt=False,redirect=False):
        raw=json.dumps(meta or self.meta).encode()
        sha=hashlib.sha256(raw).hexdigest()
        pointer={'dataContract':'ruc-schema-v1','snapshot':{'key':f'snapshots/{sha}.json','sha256':sha,'bytes':len(raw)}}
        class Response:
            headers={'x-mid-ruc-data-plane':header}
            def __init__(self,data,url):self.data=data;self.url=url
            def geturl(self):return self.url
            def __enter__(self):return self
            def __exit__(self,*args):pass
            def read(self,limit):return self.data[:limit]
        def fetch(req,**_):return Response(json.dumps(pointer).encode() if req.full_url.endswith('latest.json') else raw+(b'x' if corrupt else b''), 'https://foreign.example/latest.json' if redirect else req.full_url)
        return fetch

    def test_release_omission_requires_verified_same_origin_route(self):
        self.assertEqual(endpoint.verify(self.fetcher())['appDataBytes'],0)
        with self.assertRaisesRegex(ValueError,'proxy not active'):
            endpoint.verify(self.fetcher(header='legacy'))

    def test_api_client_identifies_mid_without_browser_impersonation(self):
        original = self.fetcher()
        observed = []
        def identified(request, **options):
            observed.append(request.get_header('User-agent'))
            return original(request, **options)
        self.assertEqual(endpoint.verify(identified)['appDataBytes'], 0)
        self.assertEqual(observed, ['MID-RUC-Data/1.0 (+https://github.com/MeteoMartini/MID)'] * 2)

    def test_redirect_never_qualifies_same_origin_even_with_valid_headers(self):
        with self.assertRaisesRegex(ValueError,'origin changed'):
            endpoint.verify(self.fetcher(redirect=True))
        handler=endpoint.NoRedirect()
        for code in (301,302,303,307,308):
            with self.assertRaisesRegex(ValueError,'redirect rejected'):
                handler.redirect_request(None,None,code,'',{},'https://foreign.example/')

    def test_bad_immutable_bytes_never_allow_omission(self):
        with self.assertRaisesRegex(ValueError,'integrity'):
            endpoint.verify(self.fetcher(corrupt=True))

    def test_stale_data_does_not_block_unrelated_app_but_cannot_qualify_cutover(self):
        old=self.manifest(dt.datetime.now(dt.timezone.utc)-dt.timedelta(hours=6))
        self.assertEqual(endpoint.verify(self.fetcher(old))['appDataBytes'],0)
        with self.assertRaisesRegex(ValueError,'freshness'):
            endpoint.verify(self.fetcher(old),require_fresh=True)

    def test_unknown_profile_and_partial_axis_are_never_release_safe(self):
        for edit in [lambda m:m.update(storageProfile='unknown'),lambda m:m['epsSummary'].update(times=[]),lambda m:m['eps'].update(memberCount=19)]:
            meta=copy.deepcopy(self.meta);edit(meta)
            with self.assertRaises((ValueError,SnapshotContractError)):endpoint.verify(self.fetcher(meta))

    def test_delivery_contract_budgets_match_actual_admission(self):
        import importlib.util,sys
        root=Path(__file__).resolve().parents[2]
        spec=importlib.util.spec_from_file_location('data_plane_contract',root/'tools/ruc/independent-data-repository/tools/data_plane.py')
        plane=importlib.util.module_from_spec(spec);spec.loader.exec_module(plane)
        contract=json.loads((root/'contracts/ruc-schema-v1.json').read_bytes())
        from check_ruc_schedule_guard import DEFAULT_MAX_AGE_MINUTES
        self.assertEqual(contract['maxSiteBytesExclusive'],plane.LIMIT)
        self.assertEqual(contract['maxModelAgeMinutes'],DEFAULT_MAX_AGE_MINUTES)
        row={'key':'runs/test/data.bin','bytes':contract['maxDataBytesExclusive'],'sha256':'a'*64}
        meta={'schema':'mid.dwd.ruc.grid.v2','storageProfile':'pages-lossless-v1','pages':{'objects':[row],'publishedBytes':row['bytes']}}
        with self.assertRaises(ValueError):plane.inventory(meta)
        row['bytes']-=1;meta['pages']['publishedBytes']=row['bytes'];self.assertEqual(plane.inventory(meta),[row])
        self.assertEqual(contract['maxFutureSkewMinutes'],5)
        meta=self.manifest(dt.datetime.now(dt.timezone.utc)+dt.timedelta(minutes=6))
        with self.assertRaises(ValueError):endpoint.verify(self.fetcher(meta),require_fresh=True)

    def test_both_publisher_and_all_installer_mirrors_are_gated(self):
        root=Path(__file__).resolve().parents[2]
        source=(root/'ci/github/workflows/install-mid.yml').read_bytes()
        blob=hashlib.sha1(b'blob '+str(len(source)).encode()+b'\0'+source).hexdigest()
        import subprocess
        subprocess.run(['node','--input-type=module','-e',"import {isRegisteredNativeInstallerWorkflowBlob} from './tools/ci/mid-installer-dispatch.mjs';if(!isRegisteredNativeInstallerWorkflowBlob(process.argv[1]))process.exit(1)",blob],cwd=root,check=True)
        for file in ['.github/workflows/install-mid.yml','workflow-patches/install-mid.yml','ci/github/staged/native-install-mid.yml']:
            self.assertEqual((root/file).read_bytes(),source)
        workflow=(root/'ci/github/workflows/mid-ruc-preprocess.yml').read_text()
        dispatch=workflow.split('  dispatch_independent_data:')[1]
        self.assertNotIn('mid-pages',dispatch)
        self.assertNotIn('main ==',dispatch)
        self.assertIn('repositories: MID-Data',dispatch)
        self.assertIn('permission-actions: write',dispatch)
        self.assertNotIn('permission-contents: write',dispatch)
        self.assertEqual(workflow,(root/'.github/workflows/mid-ruc-preprocess.yml').read_text())


if __name__=='__main__':unittest.main()
