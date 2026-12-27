#!/usr/bin/env python3
"""Build TV movie discovery hints from Wikidata CC0 JSON and the packaged catalog.

Pass a scratch directory with the four query responses. Use --download to
refresh them. Review changes in app/collection-index.js before committing.
"""

import argparse
import collections
import datetime
import json
import re
import subprocess
import unicodedata
from pathlib import Path

src = Path(__file__).resolve().parents[1]
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("cache", type=Path)
parser.add_argument("--download", action="store_true")
args = parser.parse_args()
year_limit = datetime.date.today().year
args.cache.mkdir(parents=True, exist_ok=True)
queries = {
    "verified-main": """SELECT ?series ?name ?film ?title (MIN(YEAR(?date)) AS ?year) WHERE {
 { ?series wdt:P11805 ?tmdb . } UNION { VALUES ?kind {wd:Q24856 wd:Q67655225 wd:Q13593818 wd:Q127402430} ?series wdt:P31 ?kind . }
 { ?film wdt:P179 ?series . } UNION { ?series wdt:P527 ?film . }
 ?film wdt:P4947 ?movie ; wdt:P577 ?date .
 ?series rdfs:label ?name . FILTER(lang(?name) = "en")
 ?film rdfs:label ?title . FILTER(lang(?title) = "en")
 ?film wikibase:sitelinks ?count . FILTER(?count>=3)
} GROUP BY ?series ?name ?film ?title
""",
    "pairs-main": """SELECT ?film ?title (MIN(YEAR(?date)) AS ?year) ?next ?sequel (MIN(YEAR(?date2)) AS ?year2) WHERE {
 ?film wdt:P156 ?next ; wdt:P31 wd:Q11424 ; wdt:P577 ?date .
 ?next wdt:P31 wd:Q11424 ; wdt:P577 ?date2 .
 ?film rdfs:label ?title . FILTER(lang(?title) = "en")
 ?next rdfs:label ?sequel . FILTER(lang(?sequel) = "en")
 ?film wikibase:sitelinks ?count . FILTER(?count>=3)
 ?next wikibase:sitelinks ?count2 . FILTER(?count2>=3)
} GROUP BY ?film ?title ?next ?sequel
""",
    "reverse-main": """SELECT ?film ?title (MIN(YEAR(?date)) AS ?year) ?next ?sequel (MIN(YEAR(?date2)) AS ?year2) WHERE {
 ?next wdt:P155 ?film . ?film wdt:P345 ?imdb ; wdt:P31 wd:Q11424 ; wdt:P577 ?date .
 ?next wdt:P31 wd:Q11424 ; wdt:P577 ?date2 .
 ?film rdfs:label ?title . FILTER(lang(?title) = "en")
 ?next rdfs:label ?sequel . FILTER(lang(?sequel) = "en")
 ?film wikibase:sitelinks ?count . FILTER(?count>=3)
 ?next wikibase:sitelinks ?count2 . FILTER(?count2>=3)
} GROUP BY ?film ?title ?next ?sequel
""",
    "extra": """SELECT ?film ?title (MIN(YEAR(?date)) AS ?year) ?next ?sequel (MIN(YEAR(?date2)) AS ?year2) WHERE {
 ?film (wdt:P156|^wdt:P155) ?next ; wdt:P4947 ?tmdb ; wdt:P577 ?date .
 ?next wdt:P4947 ?tmdb2 ; wdt:P577 ?date2 .
 ?film rdfs:label ?title . FILTER(lang(?title) = "en")
 ?next rdfs:label ?sequel . FILTER(lang(?sequel) = "en")
 ?film wikibase:sitelinks ?count . FILTER(?count>=3)
 ?next wikibase:sitelinks ?count2 . FILTER(?count2>=3)
} GROUP BY ?film ?title ?next ?sequel
""",
}
if args.download:
    for key, query in queries.items():
        data = subprocess.check_output(
            [
                "curl",
                "-fsSL",
                "--compressed",
                "--max-time",
                "110",
                "-G",
                "-A",
                "FilmNightCatalog/1.0 (https://github.com/mhndev/film-night)",
                "https://query.wikidata.org/sparql",
                "--data-urlencode",
                "query=" + query,
                "--data-urlencode",
                "format=json",
            ]
        )
        if not json.loads(data)["results"]["bindings"]:
            raise ValueError("Empty response for " + key)
        (args.cache / (key + ".json")).write_bytes(data)


def clean(s):
    return re.sub(
        r"[^a-z0-9]",
        "",
        re.sub(
            r"^(the |an |a )",
            "",
            unicodedata.normalize("NFKD", s.lower()).replace("&", "and"),
        ),
    )


def read(file):
    for d in json.loads((args.cache / file).read_text())["results"]["bindings"]:
        yield {
            k: v["value"].split("/")[-1] if v["type"] == "uri" else v["value"]
            for k, v in d.items()
        }


nodes = {}
groups = collections.defaultdict(set)
names = {}
adj = collections.defaultdict(set)
for d in [*read("pairs-main.json"), *read("reverse-main.json"), *read("extra.json")]:
    if not all(
        d.get(y, "").isdigit() and 1888 <= int(d[y]) <= year_limit for y in ["year", "year2"]
    ):
        continue
    for f, t, y in [("film", "title", "year"), ("next", "sequel", "year2")]:
        nodes[d[f]] = d[t], int(d[y])
    a, b = d["film"], d["next"]
    adj[a].add(b)
    adj[b].add(a)
seen = set()
chains = []
for k in sorted(adj):
    if k in seen:
        continue
    stack = [k]
    g = set()
    while stack:
        i = stack.pop()
        if i in seen:
            continue
        seen.add(i)
        g.add(i)
        stack.extend(adj[i] - seen)
    chains.append(g)
for d in read("verified-main.json"):
    if not d.get("year", "").isdigit() or not 1888 <= int(d["year"]) <= year_limit:
        continue
    groups[d["series"]].add(d["film"])
    names[d["series"]] = d["name"]
    nodes[d["film"]] = d["title"], int(d["year"])


def order(g):
    return sorted(g, key=lambda i: (nodes[i][1], nodes[i][0], i))


catalog = json.loads(
    subprocess.check_output(["node", str(src / "scripts/catalog.cjs")])
)
byid = {f["id"]: (f["title"], int(f["year"] or 0)) for f in catalog["entries"]}
fixed = {
    (clean(byid[i][0]), byid[i][1]): f["name"]
    for f in catalog["families"]
    for i in f["ids"]
}
covered = {clean(f["name"]) for f in catalog["families"]} | {
    "zorro",
    "paranormalactivity",
}
index = []
seen = set()


def accept(name, parts, chain=False):
    name = re.sub(r" (?:film series|films|film trilogy)$", "", name, flags=re.IGNORECASE)
    if (
        not 2 <= len(name) <= 85
        or clean(name) in covered
        or name.lower().startswith(
            (
                "list of ",
                "marvel cinematic universe",
                "dc extended universe",
                "disney channel",
                "batman in film",
                "superman in film",
            )
        )
    ):
        return
    if re.search(
        r"\b(porn|xxx|erotica|sex|porno|anal|nude|orgasm|lust|erotic)\b", name, re.IGNORECASE
    ):
        return
    if len(parts) < 2 or len(parts) > 48 or name == "Paranormal Investigations":
        return
    if any((clean(t), y) in fixed or "zorro" in clean(t) for t, y in parts):
        return
    keys = {(clean(t), y) for t, y in parts}
    if (
        len(keys) != len(parts)
        or keys & seen
        or any(len(k) < 2 or len(k) > 95 for k, y in keys)
    ):
        return
    if len({k for k, y in keys}) < 2:
        return
    if chain:
        # 'follows' alone can be a remake, award, shared director or anthology
        first = clean(parts[0][0].split(":")[0])
        if len(first) < 3 or not all(first in clean(t) for t, y in parts[1:]):
            return
    if len({y for t, y in parts}) == 1 and len(parts) > 4:
        return
    seen.update(keys)
    covered.add(clean(name))
    index.append([name, parts])


# Fill gaps where a series or sequel link is missing in Wikidata. These
# hints have the same provider title/year checks as generated records.
additional = {
    "American Pie": [
        ("American Pie", 1999),
        ("American Pie 2", 2001),
        ("American Wedding", 2003),
        ("American Reunion", 2012),
    ],
    "Scary Movie": [
        ("Scary Movie", 2000),
        ("Scary Movie 2", 2001),
        ("Scary Movie 3", 2003),
        ("Scary Movie 4", 2006),
        ("Scary Movie 5", 2013),
        ("Scary Movie", 2026),
    ],
    "Gremlins": [("Gremlins", 1984), ("Gremlins 2: The New Batch", 1990)],
    "Sister Act": [("Sister Act", 1992), ("Sister Act 2: Back in the Habit", 1993)],
    "Hannibal Lecter": [
        ("Manhunter", 1986),
        ("The Silence of the Lambs", 1991),
        ("Hannibal", 2001),
        ("Red Dragon", 2002),
        ("Hannibal Rising", 2007),
    ],
    "Poltergeist": [
        ("Poltergeist", 1982),
        ("Poltergeist II: The Other Side", 1986),
        ("Poltergeist III", 1988),
        ("Poltergeist", 2015),
    ],
    "Hellraiser": [
        ("Hellraiser", 1987),
        ("Hellbound: Hellraiser II", 1988),
        ("Hellraiser III: Hell on Earth", 1992),
        ("Hellraiser: Bloodline", 1996),
        ("Hellraiser: Inferno", 2000),
        ("Hellraiser: Hellseeker", 2002),
        ("Hellraiser: Deader", 2005),
        ("Hellraiser: Hellworld", 2005),
        ("Hellraiser: Revelations", 2011),
        ("Hellraiser: Judgment", 2018),
        ("Hellraiser", 2022),
    ],
}
for name, parts in additional.items():
    accept(name, parts)
for k in sorted(groups, key=lambda k: (-len(groups[k]), k)):
    accept(names[k], [nodes[i] for i in order(groups[k])])
for g in sorted(chains, key=min):
    parts = [nodes[i] for i in order(g)]
    if parts:
        accept(parts[0][0].split(":")[0], parts, True)
index.sort()
print(len(index), sum(len(s) for n, s in index))
header = "// Generated by scripts/collection-index.py from Wikidata (CC0). No site IDs or playback URLs.\n"
rows = [json.dumps(group, ensure_ascii=False, separators=(",", ":")) for group in index]
(src / "app/collection-index.js").write_text(
    header + "const collectionIndex=[\n " + ",\n ".join(rows) + "\n];\n"
)
