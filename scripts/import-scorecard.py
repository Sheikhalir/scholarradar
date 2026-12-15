"""Build the US institution directory from an official Scorecard ZIP snapshot."""
import argparse
import collections
import csv
import io
import pathlib
import re
import urllib.parse
import zipfile

STATES = dict(line.split(" ", 1) for line in """AL Alabama
AK Alaska
AZ Arizona
AR Arkansas
CA California
CO Colorado
CT Connecticut
DE Delaware
FL Florida
GA Georgia
HI Hawaii
ID Idaho
IL Illinois
IN Indiana
IA Iowa
KS Kansas
KY Kentucky
LA Louisiana
ME Maine
MD Maryland
MA Massachusetts
MI Michigan
MN Minnesota
MS Mississippi
MO Missouri
MT Montana
NE Nebraska
NV Nevada
NH New Hampshire
NJ New Jersey
NM New Mexico
NY New York
NC North Carolina
ND North Dakota
OH Ohio
OK Oklahoma
OR Oregon
PA Pennsylvania
RI Rhode Island
SC South Carolina
SD South Dakota
TN Tennessee
TX Texas
UT Utah
VT Vermont
VA Virginia
WA Washington
WV West Virginia
WI Wisconsin
WY Wyoming""".splitlines())
OWNERSHIP = {"1": "Public", "2": "Private nonprofit", "3": "Private for-profit"}
LEVELS = {"3": "Bachelor’s", "4": "Graduate degree"}

def safe_url(value):
    val = value.strip()
    if not val or val in ("NULL", "NA"):
        return ""
    if "://" not in val:
        val = "https://" + val
    try:
        u = urllib.parse.urlsplit(val)
        if u.scheme not in ("http", "https") or not u.hostname or "." not in u.hostname or u.username or u.password or re.search(r"[\s\\]", val):
            return ""
        return urllib.parse.urlunsplit(("https", u.netloc, u.path, u.query, ""))
    except ValueError:
        return ""

def spreadsheet_safe(value):
    return "'" + value if value.lstrip().startswith(("=", "+", "-", "@")) else value

def records(archive):
    with zipfile.ZipFile(archive) as z:
        files = [n for n in z.namelist() if pathlib.PurePosixPath(n).name.startswith("Most-Recent-Cohorts-Institution") and n.endswith(".csv")]
        if len(files) != 1 or z.getinfo(files[0]).file_size > 220_000_000:
            raise ValueError("Expected one bounded institution-level CSV")
        with io.TextIOWrapper(z.open(files[0]), encoding="utf-8-sig", newline="") as inp:
            for r in csv.DictReader(inp):
                state = r["STABBR"]
                if state in STATES and r["CURROPER"] == "1" and r["HIGHDEG"] in LEVELS:
                    if not r["UNITID"].isdigit() or not r["INSTNM"].strip():
                        raise ValueError("Invalid institution ID or name")
                    yield [r["UNITID"], r["INSTNM"].strip(), r["CITY"].strip(), state, STATES[state], OWNERSHIP[r["CONTROL"]], LEVELS[r["HIGHDEG"]], safe_url(r["INSTURL"])]

if __name__ == "__main__":
    p = argparse.ArgumentParser()
    p.add_argument("archive")
    p.add_argument("destination", default="public/us-universities.csv", nargs="?")
    opts = p.parse_args()
    all_rows = sorted(records(opts.archive), key=lambda r: (r[4], r[1].casefold(), r[0]))
    states = collections.Counter(r[3] for r in all_rows)
    if set(STATES) != set(states) or len({r[0] for r in all_rows}) != len(all_rows):
        raise ValueError("State coverage or UNITID uniqueness failed")
    with open(opts.destination, "w", encoding="utf-8-sig", newline="") as out:
        w = csv.writer(out, lineterminator="\n")
        w.writerow(["unitid", "institution", "city", "state_code", "state", "control", "highest_award", "website"])
        w.writerows([spreadsheet_safe(v) for v in row] for row in all_rows)
    print(f"{len(all_rows)} institutions across {len(states)} states; {sum(r[6]=='Graduate degree' for r in all_rows)} graduate-degree institutions")
