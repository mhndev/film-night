"""Generate the private Samsung search index from local IMDb non-commercial TSV files."""
import argparse
from collections import defaultdict
import gzip
import json
from pathlib import Path
import re
import subprocess
import unicodedata

ROOT = Path(__file__).resolve().parents[1]
GENRES = 'x Action Adventure Animation x Comedy Crime Documentary Drama Family Fantasy History Horror x x Mystery Romance Sci-Fi x Thriller War Western'.split()


def key(text):
    return ''.join(c for c in unicodedata.normalize('NFKD', text.lower()) if c.isalnum())


def records(path):
    with gzip.open(path, 'rt', encoding='utf-8') as stream:
        next(stream)
        for line in stream:
            yield line.rstrip('\r\n').split('\t')


def build(basics, ratings):
    # The cutoff keeps the join small. Require full groups before replacing an index.
    scores = {tt: (float(score), int(votes)) for tt, score, votes in records(ratings)
              if int(votes) > 6000}
    groups = {'film': [], 'series': []}
    kinds = {'movie': 'film', 'tvSeries': 'series', 'tvMiniSeries': 'series'}
    for tt, kind, title, original, adult, year, _, _, genres in records(basics):
        if tt not in scores or kind not in kinds or adult != '0' or not year.isdigit():
            continue
        score, votes = scores[tt]
        groups[kinds[kind]].append((votes, tt, title, original, int(year), score, genres))
    catalog = json.loads(subprocess.check_output(['node', ROOT/'scripts/catalog.cjs']))
    by_title = defaultdict(set)
    known = {}
    for entry in catalog['entries'] + catalog['actorEntries']:
        known[entry['id']] = entry
        for name in [entry['title'], *entry['aliases']]:
            by_title[entry['kind'], entry['year'], key(name)].add(entry['id'])
    links = ROOT/'search-links.local.json'
    reviewed = json.loads(links.read_text()) if links.exists() else {}
    output = {}
    for kind, entries in groups.items():
        if len(entries) < 2000:
            raise ValueError(f'Incomplete {kind} input')
        rows = []
        for _, tt, name, original, year, score, genres in sorted(entries, key=lambda e: -e[0])[:2000]:
            codes = [n for n, label in enumerate(GENRES) if label in genres.split(',')]
            row = [tt, name, year, score, codes, original if key(name) != key(original) else '']
            ids = by_title[kind, str(year), key(name)] | by_title[kind, str(year), key(original)]
            if tt in reviewed:
                link = reviewed[tt]
                if (len(link) not in (1, 2) or not re.fullmatch('[0-9]+', link[0])
                        or len(link) == 2 and not re.fullmatch('[a-zA-Z0-9._~%!-]+', link[1])
                        or len(link) == 1 and known.get(link[0], {}).get('kind') != kind):
                    raise ValueError(f'Invalid local mapping for {tt}')
                row.extend(link)
            elif len(ids) == 1:
                row.extend(ids)
            rows.append(row)
        output[kind] = rows
    return output


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('basics', type=Path)
    parser.add_argument('ratings', type=Path)
    args = parser.parse_args()
    result = build(args.basics, args.ratings)
    dest = ROOT/'search-index.local.js'
    dest.write_text("'use strict';\n// Personal use only. Keep out of Git.\nconst popularTitles=" +
                    json.dumps(result, ensure_ascii=False, separators=(',', ':')) + ';\n')
    print(f'Wrote {sum(map(len, result.values()))} titles to {dest.name}')
