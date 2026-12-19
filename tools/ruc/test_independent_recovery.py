import copy
import unittest
from independent_recovery import admit, REPO, ACTIVE

PIN = 'a' * 40
AUTH = {'repository': REPO, 'publisherSha': PIN, 'activationQualified': True}


class RecoveryTests(unittest.TestCase):
    def api(self, active=False, drift=False, incomplete=False,branch='main'):
        fences = 0
        def get(path):
            nonlocal fences
            if path == 'branches/main':
                fences += 1
                return {'protected': True, 'commit': {'sha': 'b'*40 if drift and fences > 1 else PIN}}
            if path == 'actions/workflows/publish.yml':
                return {'path': '.github/workflows/publish.yml', 'state': 'active'}
            row = {'path': '.github/workflows/publish.yml', 'head_branch': branch,
                   'repository': {'full_name': REPO}, 'head_repository': {'full_name': REPO},
                   'status': active or 'in_progress'}
            rows = [row] if active and ('status='+active+'&') in path else []
            return {'total_count': 100 if incomplete else len(rows), 'workflow_runs': rows}
        return get

    def test_idle_qualified_data_authority_needs_no_application_main_lock(self):
        self.assertTrue(admit(self.api(), AUTH, PIN)['recover'])

    def test_existing_data_publication_suppresses_duplicate_work(self):
        for status in ACTIVE:
            with self.subTest(status=status):self.assertFalse(admit(self.api(active=status), AUTH, PIN)['recover'])
        self.assertTrue(admit(self.api(active='in_progress',branch='chatgpt/test'),AUTH,PIN)['recover'])

    def test_unqualified_authority_or_pin_fails_closed(self):
        for key, value in [('activationQualified', False), ('repository', 'foreign'), ('publisherSha', 'b'*40)]:
            authority = copy.deepcopy(AUTH); authority[key] = value
            with self.assertRaises(ValueError): admit(self.api(), authority, PIN)

    def test_publisher_readback_drift_fails_closed(self):
        with self.assertRaises(ValueError): admit(self.api(drift=True), AUTH, PIN)

    def test_incomplete_active_inventory_fails_closed(self):
        with self.assertRaises(ValueError): admit(self.api(incomplete=True), AUTH, PIN)


if __name__ == '__main__': unittest.main()
