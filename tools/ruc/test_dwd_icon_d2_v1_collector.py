"""Offline v1 collector/manifest regression; no GRIB production admission."""
import unittest
from unittest.mock import Mock
from pathlib import Path
from tempfile import TemporaryDirectory
from pilot_icon_d2_native_catalog import catalogue_v1, pin_original_inventory, download_native, read_listing
from dwd_icon_d2_v1_catalog import v1_entry, v1_directory

def listing(url):
    return "".join(f'<a href="PT{h:03d}H00M.grib2">file</a>' for h in range(49))

class V1CollectorTest(unittest.TestCase):
    def test_complete_plan_and_manifest(self):
        plan=catalogue_v1("2026120415",listing)
        self.assertEqual(len(plan["files"]),288)
        self.assertEqual(len({x["file"] for x in plan["files"]}),288)
        self.assertEqual(len({x["sourceUrl"] for x in plan["files"]}),288)
        self.assertFalse(plan["productionApproved"])
        for x in plan["files"]:
            x.update(sha256="a"*64,bytes=100,status="downloaded-unqualified")
        manifest=pin_original_inventory(plan)
        self.assertEqual(len(manifest["records"]),282)
        self.assertFalse(manifest["productionApproved"])
        self.assertTrue(all(x["sourceLayout"]=="dwd-nwp-v1" for x in manifest["records"]))
        self.assertTrue(all("CLAT" in x["coordinateSourceUrls"]["latitude"] for x in manifest["records"]))
        plan["files"][0]["sourceUrl"]="https://example.com/file"
        with self.assertRaises(ValueError):pin_original_inventory(plan)
    def test_missing_and_duplicate(self):
        for html in ("",listing("")+listing("")):
            with self.assertRaises(ValueError):catalogue_v1("2026120415",lambda url:html)
    def test_reject_non_grib_without_leaving_file(self):
        item=catalogue_v1("2026120415",listing)["files"][0]
        session=Mock()
        response=session.get.return_value
        response.status_code=200
        response.iter_content.return_value=[b"HTML"]
        with TemporaryDirectory() as tmp:
            with self.assertRaises(ValueError):download_native(item,Path(tmp),session)
            self.assertEqual(list(Path(tmp).iterdir()),[])
        response.close.assert_called_once()

    def test_removed_v1_layout_cannot_enter_legacy_inventory(self):
        plan=catalogue_v1("2026120415",listing)
        plan.pop("sourceLayout")
        for item in plan["files"]:
            item.pop("sourceLayout")
            item.update(sha256="a"*64,bytes=100,status="downloaded-unqualified")
        with self.assertRaisesRegex(ValueError,"layout marker missing"):
            pin_original_inventory(plan)
    def test_existing_original_or_partial_never_requests_network(self):
        item=v1_entry("2026120415","t_2m",6)
        for filename in (item["file"],"."+item["file"]+".part"):
            with TemporaryDirectory() as tmp:
                existing=Path(tmp)/filename
                existing.write_bytes(b"GRIB unchanged")
                session=Mock()
                with self.assertRaisesRegex(ValueError,"already exists"):
                    download_native(item,Path(tmp),session)
                session.get.assert_not_called()
                self.assertEqual(existing.read_bytes(),b"GRIB unchanged")
    def test_real_v1_hourly_and_subhourly_links_are_not_interchangeable(self):
        def mixed(url):
            result=listing(url)
            if "/TOT_PREC/" in url:
                result += "".join(f'<a href="PT{h:03d}H{m:02d}M.grib2">file</a>' for h in range(48) for m in (15,30,45))
            return result
        plan=catalogue_v1("2026120415",mixed)
        self.assertEqual(len(plan["files"]),288)
        self.assertTrue(all(x["sourceFile"].endswith("H00M.grib2") for x in plan["files"]))
        def missing_hour(url):
            result=mixed(url)
            return result.replace('href="PT047H00M.grib2"','href="PT047H15M.grib2"') if "/TOT_PREC/" in url else result
        with self.assertRaises(ValueError):
            catalogue_v1("2026120415",missing_hour)
    def test_v1_listing_url_and_http_refusal(self):
        url=v1_directory("2026120415","t")
        session=Mock()
        session.get.return_value.status_code=404
        with self.assertRaisesRegex(ValueError,"HTTP 404"):
            read_listing(url,session)
        session.get.assert_called_once_with(url,timeout=30,allow_redirects=False)
        session.get.return_value.close.assert_called_once()
        for bad in (url.replace("85000","70000"),url.replace("%3A",":"),url+"../",url.replace("opendata.dwd.de","example.invalid")):
            rejected=Mock()
            with self.assertRaises(ValueError):read_listing(bad,rejected)
            rejected.get.assert_not_called()

if __name__=="__main__":unittest.main()
