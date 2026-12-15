"""Build ScholarRadar's mainland China city index from the official 2026 MOE .xls.
Usage: python scripts/import-china-moe.py official.xls [output]; requires xlrd 2.
"""
import csv, hashlib, re, sys
from pathlib import Path
import xlrd
src = Path(sys.argv[1])
assert hashlib.sha256(src.read_bytes()).hexdigest() == "29c40f083b639888e429cf40b68f9a75782d1ce81131c99aabca65b65b36eaea"
sheet = xlrd.open_workbook(str(src)).sheet_by_index(0)
assert "2026年6月17日" in sheet.cell_value(1,0)
province = ""
rows = []
def safe(v):
    v = " ".join(str(v).split())
    if v.startswith(("=", "+", "-", "@")):
        return "'" + v
    return v
for seq,name,code,authority,city,level,note in (sheet.row_values(i) for i in range(3,sheet.nrows)):
    group = re.fullmatch(r"(.+?)[（(]\s*\d+\s*所[）)]", str(seq).strip())
    if group:
        province = group[1].strip()
        continue
    assert isinstance(seq,float) and int(seq) == len(rows)+1
    code = str(int(code)) if isinstance(code,float) else str(code).strip()
    assert re.fullmatch(r"\d{10}",code) and all([province,name,authority,city]) and level in {"本科","专科"}
    rows.append(list(map(safe,[code,name,province,city,level,authority,note])))
assert len(rows)==2952 and len({r[0] for r in rows})==2952 and len({r[2] for r in rows})==31
assert sum(r[4]=="本科" for r in rows)==1412 and len({r[3] for r in rows})==346
with open(sys.argv[2] if len(sys.argv)>2 else "public/china-universities.csv","w",encoding="utf-8-sig",newline="") as f:
    w=csv.writer(f,lineterminator="\n")
    w.writerow(["institution_id","name_zh","province_zh","city_zh","level_zh","authority_zh","notes_zh"])
    w.writerows(rows)
