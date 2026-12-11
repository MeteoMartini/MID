"""Offline regression of documented metadata only; no original GRIB claim."""
import unittest
from aviation_surface_dwd_identity import require_documented_identity

# Independent expected values from DWD Database Reference v2.5.3.
EXPECTED = {
    'VIS': ([0, 19, 0], 1, 255),
    'CEILING': ([0, 6, 13], 2, 101),
    'WW': ([0, 19, 25], 1, 255),
    'HSURF': ([0, 3, 6], 1, 101),
}


def policy(field):
    param, first, second = EXPECTED[field]
    return {'parameter': param.copy(), 'firstSurface': [first, None],
            'secondSurface': [second, None]}


class DocumentedIdentityTests(unittest.TestCase):
    def test_all_documented_identities(self):
        for field in EXPECTED:
            with self.subTest(field=field):
                require_documented_identity(field, policy(field))

    def test_all_other_field_substitutions(self):
        for field in EXPECTED:
            for foreign in EXPECTED:
                if foreign != field:
                    with self.subTest(field=field, foreign=foreign), self.assertRaises(ValueError):
                        require_documented_identity(field, policy(foreign))

    def test_every_parameter_component(self):
        for field in EXPECTED:
            for i in range(3):
                p = policy(field); p['parameter'][i] += 1
                with self.subTest(field=field, component=i), self.assertRaises(ValueError):
                    require_documented_identity(field, p)

    def test_first_and_second_surface_codes(self):
        for field in EXPECTED:
            for key in ('firstSurface', 'secondSurface'):
                p = policy(field); p[key][0] = 103
                with self.subTest(field=field, surface=key), self.assertRaises(ValueError):
                    require_documented_identity(field, p)

    def test_ceiling_msl_cannot_be_substituted_by_surface_level(self):
        p = policy('CEILING'); p['secondSurface'][0] = 255
        with self.assertRaises(ValueError):
            require_documented_identity('CEILING', p)

    def test_unknown_field(self):
        with self.assertRaises(ValueError):
            require_documented_identity('TEMPERATURE', policy('VIS'))

    def test_scaled_values_remain_calibration_responsibility(self):
        p = policy('CEILING'); p['firstSurface'][1] = '0'; p['secondSurface'][1] = None
        require_documented_identity('CEILING', p)


if __name__ == '__main__':
    unittest.main()
