"""Local operator utility. No participant data is sent or stored by the app."""
import argparse
import csv
import json
from decimal import Decimal, InvalidOperation
from pathlib import Path
from random import Random

TASKS = ('typo', 'repeated', 'spacing', 'mobile', 'pricing', 'plans', 'order')
ROUTES = ('chat', 'live')
FIELDS = ('participant experience task variant order route setup_s first_useful_preview_s '
          'total_s target_words clarifications backtracks correct wrong_sibling findings '
          'located supported missed input_tokens output_tokens billed_cost currency notes').split()
NUMERIC = FIELDS[6:-2]


def schedule(participant, experience, index):
    tasks = list(TASKS)
    Random(index).shuffle(tasks)
    for task in tasks:
        start = (index + TASKS.index(task)) % 4
        for turn in range(2):
            yield dict(participant=participant, experience=experience, task=task,
                       variant='AB'[(start // 2 + turn) % 2], order=str(turn + 1),
                       route=ROUTES[(start + turn) % 2])


def number(name, raw):
    if not raw:
        return None
    n = Decimal(raw)
    if not n.is_finite() or n < 0 or n > 10**12:
        raise ValueError(name)
    if name == 'billed_cost':
        return n
    if name.endswith('_s'):
        return float(n)
    if n != int(n) or (name in ('correct', 'wrong_sibling') and n > 1):
        raise ValueError(name)
    return int(n)


def score(rows):
    pairs, experiences = {}, {}
    for line, row in enumerate(rows, 2):
        try:
            if set(row) != set(FIELDS) or None in row.values():
                raise ValueError('column count')
            key = row['participant'], row['task']
            p, task = key
            if not p.strip() or task not in TASKS or row['route'] not in ROUTES:
                raise ValueError('participant, task or route')
            if row['experience'] or row['correct']:
                if row['experience'] not in ('new','returning') or experiences.setdefault(p,row['experience']) != row['experience']:
                    raise ValueError('experience')
            if row['order'] not in ('1','2') or row['variant'] not in ('A','B'):
                raise ValueError('order or variant')
            pair = pairs.setdefault(key, {})
            if row['route'] in pair or any(prev['variant'] == row['variant'] or prev['order'] == row['order']
                                           for prev in pair.values()):
                raise ValueError('repeat route, order or variant')
            item = {k:number(k,row[k]) for k in NUMERIC}
            if item['correct'] is None and any(v is not None for v in item.values()):
                raise ValueError('mark completion 0 or 1 for every attempted task')
            item.update(variant=row['variant'],order=row['order'])
            if item['correct'] and item['wrong_sibling']:
                raise ValueError('wrong final sibling cannot pass')
            for k in ('first_useful_preview_s','setup_s'):
                if item[k] is not None and item['total_s'] is not None and item[k] > item['total_s']:
                    raise ValueError(k)
            for k in ('located','supported'):
                if item[k] is not None and (item['findings'] is None or item[k] > item['findings']):
                    raise ValueError(k)
            item['currency'] = row['currency'].strip().upper()
            pair[row['route']] = item
        except (ValueError, InvalidOperation) as exc:
            raise ValueError(f'row {line}: {exc}') from exc

    report = {'pairs': [], 'routes': {}}
    for (p, task), pair in pairs.items():
        outcomes = {r:pair.get(r,{}).get('correct') for r in ROUTES}
        diff = {}
        if all(outcomes.values()):
            for k in ('total_s','first_useful_preview_s','target_words','clarifications','backtracks'):
                a,b = (pair[r][k] for r in ROUTES)
                if a is not None and b is not None:
                    diff[k] = round(b-a, 4)
        report['pairs'].append(dict(participant=p, experience=experiences.get(p), task=task,
                                    correct=outcomes, live_minus_chat=diff))
    for route in ROUTES:
        attempts = [pair[route] for pair in pairs.values() if pair.get(route,{}).get('correct') is not None]
        totals = {k:sum(a[k] for a in attempts if a[k] is not None) for k in NUMERIC}
        missing = {k:sum(a[k] is None for a in attempts) for k in NUMERIC}
        currencies = {a['currency'] for a in attempts}
        cost = None
        if totals['correct'] and not missing['billed_cost'] and len(currencies)==1 and '' not in currencies:
            cost = str(totals['billed_cost']/totals['correct']) + ' ' + next(iter(currencies))
        observed = len(attempts)-missing['wrong_sibling']
        report['routes'][route] = dict(attempts=len(attempts), unobserved=len(pairs)-len(attempts),
            correct=totals['correct'], wrong_sibling=totals['wrong_sibling'],
            completion_rate=totals['correct']/len(attempts) if attempts else None,
            wrong_sibling_observed=observed,
            wrong_sibling_rate=totals['wrong_sibling']/observed if observed else None,
            observed_totals={k:totals[k] for k in ('findings','located','supported','missed','input_tokens','output_tokens')
                             if missing[k]<len(attempts)}, missing=missing, cost_per_success=cost)
    return report


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('file',type=Path)
    parser.add_argument('--prepare',type=int,metavar='COUNT')
    args = parser.parse_args()
    if args.prepare is not None:
        if args.prepare < 1:
            parser.error('COUNT must be positive')
        with args.file.open('x',encoding='utf-8',newline='') as f:
            writer = csv.DictWriter(f,fieldnames=FIELDS)
            writer.writeheader()
            for i in range(args.prepare):
                writer.writerows(schedule(f'P{i+1:03}', '', i))
    else:
        with args.file.open(encoding='utf-8-sig',newline='') as f:
            reader = csv.DictReader(f,strict=True)
            if reader.fieldnames != FIELDS:
                parser.error('use the generated CSV header')
            print(json.dumps(score(reader),indent=2))
