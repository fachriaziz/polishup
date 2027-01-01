import unittest
from trial_score import FIELDS, schedule, score


def sample():
    return [dict(dict.fromkeys(FIELDS, ''), **row, correct='1', total_s=str(40-10*int(row['order'])),
                 wrong_sibling='0', billed_cost='0.25', currency='USD')
            for row in schedule('P001','new',0) if row['task']=='typo']


class Trial(unittest.TestCase):
    def test_balance(self):
        starts = {}
        for i in range(4):
            rows = list(schedule('P001','new',i))
            self.assertEqual(len(rows),14)
            for a,b in zip(rows[::2],rows[1::2]):
                starts.setdefault(a['task'],set()).add((a['route'],a['variant']))
                self.assertEqual(a['task'],b['task'])
                self.assertNotEqual(a['route'],b['route'])
                self.assertNotEqual(a['variant'],b['variant'])
        self.assertEqual([len(v) for v in starts.values()],[4]*7)

    def test_paired(self):
        a,b = sample()
        self.assertEqual(score([b,a])['pairs'][0]['live_minus_chat'],{'total_s':-10})
        self.assertEqual(score([a])['pairs'][0]['live_minus_chat'],{})
        self.assertIsNone(score([a])['routes']['live']['completion_rate'])

    def test_failure(self):
        a,b = sample()
        c = dict(b,participant='P002',correct='0',wrong_sibling='1')
        report = score([a,dict(b,correct='0'),dict(c,correct='1',wrong_sibling='0')])
        self.assertEqual(report['pairs'][0]['live_minus_chat'],{})
        live = score([b,c])['routes']['live']
        self.assertEqual(live['wrong_sibling_rate'],0.5)
        self.assertEqual(live['cost_per_success'],'0.50 USD')
        for change in [dict(currency='EUR'),dict(currency=''),dict(billed_cost='')]:
            self.assertIsNone(score([b,dict(c,**change)])['routes']['live']['cost_per_success'])
        self.assertIsNone(score([c])['routes']['live']['cost_per_success'])

    def test_invalid(self):
        a,b = sample()
        for change in [dict(variant=a['variant']),dict(route=a['route']),dict(order=a['order']),
                       dict(total_s='NaN'),dict(correct=''),dict(correct='2'),dict(clarifications='-1'),
                       dict(first_useful_preview_s='21'),dict(findings='1',supported='2')]:
            with self.assertRaises(ValueError):
                score([a,dict(b,**change)])


if __name__ == '__main__':
    unittest.main()
