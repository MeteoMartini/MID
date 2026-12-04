"""Offline v1 collector/manifest regression; no GRIB production admission."""
import unittest
from unittest.mock import Mock
from pathlib import Path
from tempfile import TemporaryDirectory
from pilot_icon_d2_native_catalog import catalogue_v1, pin_original_inventory, download_native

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

if __name__=="__main__":unittest.main()
