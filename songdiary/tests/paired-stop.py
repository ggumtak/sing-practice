"""Summarize BLOCKS=... recorder-perf.cjs JSONL. Times and differences are ms."""
import json
from itertools import permutations
import math
import random
import statistics
import sys
from pathlib import Path


def percentile(values, q):
    return sorted(values)[math.ceil(q * len(values)) - 1]


def batches(path):
    """Keep each eight-take session intact. Verify all six orders are balanced."""
    pages = [json.loads(line) for line in Path(path).read_text().splitlines()]
    if not pages or len(pages) % 18:
        raise ValueError("Expected multiples of six complete three-version blocks")
    blocks = []
    for i in range(len(pages) // 3):
        block = pages[3*i:3*i+3]
        if any(row['round'] != i+1 or len(row['timings']) != 8 for row in block):
            raise ValueError(f"Incomplete block {i+1}")
        blocks.append({row['version']: row['timings'] for row in block})
    orders = list(map(tuple, blocks))
    if any(orders.count(order) != len(blocks)//6
           for order in permutations(('release', 'c288bcc', 'candidate'))):
        raise ValueError('Unbalanced orders')
    return blocks


def report(blocks, baseline, field):
    pairs = [(block[baseline], block['candidate']) for block in blocks]
    groups = [[[row[field] for row in pair[version]] for pair in pairs] for version in (0, 1)]
    # Never infer paint latency from a sample selected for fast delivery of timing entries.
    counts = [sum(v is not None for page in version for v in page) for version in groups]
    if min(counts) != 8 * len(pairs):
        return dict(valid=counts, expected=8 * len(pairs), estimate=None)

    def quantiles(version):
        data = [x for block in version for x in block]
        return [statistics.median(data), percentile(data, 0.95), max(data)]

    reference, candidate = map(quantiles, groups)

    def delta(indices):
        def p95(version):
            return percentile([x for i in indices for x in version[i]], .95)
        return round(p95(groups[1]) - p95(groups[0]), 3)

    # Resample complete matched pairs, retaining both session order strata.
    # The eight observations inside each session are not independent draws.
    strata = [[], []]
    for i, block in enumerate(blocks):
        order = list(block)
        strata[int(order.index(baseline) > order.index('candidate'))].append(i)
    rng = random.Random(421)
    draws = [delta([rng.choice(s) for s in strata for _ in s]) for _ in range(10000)]
    return dict(baseline=reference, candidate=candidate, deltaP95=round(candidate[1]-reference[1], 3),
                ci95=[percentile(draws, .025), percentile(draws, .975)],
                baselineFirst=delta(strata[0]), candidateFirst=delta(strata[1]))


if __name__ == '__main__':
    blocks = batches(sys.argv[1])
    print(json.dumps(dict(blocks=len(blocks), samplesPerVersion=8*len(blocks),
                          columns=['median', 'p95', 'max'], difference='candidate - baseline')))
    for baseline in ['release', 'c288bcc']:
        for key in ['stop', 'stopDOM', 'paint', 'review', 'stopHandler', 'resume']:
            print(json.dumps({'vs': baseline, key: report(blocks, baseline, key)}))
