import sys
import unittest
from datetime import date
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from metrics import merge


class DailyTraffic(unittest.TestCase):
    def test_overlap_and_partial_day(self):
        previous = {"2026-01-01": 4, "2026-01-02": 2}
        rows = [{"timestamp": "2026-01-02T00:00:00Z", "count": 7},
                {"timestamp": "2026-01-03T00:00:00Z", "count": 6}]
        def refresh(days):
            return merge(days, rows, date(2025, 1, 1), date(2026, 1, 3))
        self.assertEqual(refresh(previous), {"2026-01-01": 4, "2026-01-02": 7})
        self.assertEqual(refresh(refresh(previous)), refresh(previous))

    def test_before_creation_and_zero(self):
        rows = [{"timestamp": "2026-01-01", "count": 0},
                {"timestamp": "2026-01-02", "count": 0}]
        self.assertEqual(merge({}, rows, date(2026, 1, 2), date(2026, 1, 3)),
                         {"2026-01-02": 0})

    def test_bad_count(self):
        with self.assertRaises(ValueError):
            merge({}, [{"timestamp": "2026-01-02", "count": -1}],
                  date(2026, 1, 1), date(2026, 1, 3))


if __name__ == "__main__":
    unittest.main()
