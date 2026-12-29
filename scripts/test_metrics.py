import sys
import unittest
from datetime import date
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from metrics import lifetime, merge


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

    def test_fixed_base_and_correction(self):
        record = {"created":"2026-01-01", "days":{f"2026-01-{d:02}":2 for d in range(11,25)}}
        lifetime(record)
        self.assertEqual(record["views"], 48)
        record["days"]["2026-01-25"] = 500
        lifetime(record)
        self.assertEqual(record["views"], 548)
        record["days"]["2026-01-20"] = 1
        lifetime(record)
        lifetime(record)
        self.assertEqual(record["views"], 547)
        self.assertEqual(record["inferredDays"], 10)

    def test_launch_coverage(self):
        record = {"created":"2026-01-01", "days":{"2026-01-01":19}}
        lifetime(record)
        self.assertEqual((record["views"], record["inferredDays"]), (19, 0))

    def test_bad_count(self):
        with self.assertRaises(ValueError):
            merge({}, [{"timestamp": "2026-01-02", "count": -1}],
                  date(2026, 1, 1), date(2026, 1, 3))


if __name__ == "__main__":
    unittest.main()
