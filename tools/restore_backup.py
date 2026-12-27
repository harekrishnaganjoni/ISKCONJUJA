"""Turns a backup made on the admin page into SQL that puts lost rows back.

    python tools/restore_backup.py iskcon-juja-backup-2026-12-27.json songbook quotes

Name the tables you want back. It writes one .sql file per table next to the backup, to run in the Supabase SQL Editor,
in the order they are listed. A row that still exists in the database is left as it is, so the files are safe to run twice.
Rows about members (profiles and so on) can only go back if the member's sign-in account still exists.
The files can hold members' details: keep them private and never put them in the site folder.
"""
import json, os, sys

if len(sys.argv) < 3:
    sys.exit(__doc__)
path, wanted = sys.argv[1], sys.argv[2:]
with open(path, encoding="utf-8") as f:
    backup = json.load(f)
if not backup["complete"]:
    print("Warning: this backup is not complete. Missing: " + "; ".join(backup["missing"]))
unknown = [t for t in wanted if t not in backup["tables"]]
if unknown:
    sys.exit("Not in this backup: " + ", ".join(unknown) + "\nIt has: " + ", ".join(backup["tables"]))
for n, table in enumerate([t for t in backup["tables"] if t in wanted], 1):
    rows = backup["tables"][table]
    if not rows:
        print(table + ": no rows, nothing to put back")
        continue
    columns = ", ".join('"%s"' % c for c in rows[0])
    text = json.dumps(rows, ensure_ascii=False).replace("'", "''")
    out = os.path.join(os.path.dirname(os.path.abspath(path)), "restore-%d-%s.sql" % (n, table))
    with open(out, "w", encoding="utf-8", newline="\n") as f:
        f.write("-- Puts back rows missing from %s, from the backup made %s. Safe to run twice.\n" % (table, backup["made"]))
        f.write("insert into public.%s (%s) overriding system value\nselect %s from jsonb_populate_recordset(null::public.%s, '%s'::jsonb)\non conflict do nothing;\n" % (table, columns, columns, table, text))
    print("%s: %d rows -> %s" % (table, len(rows), out))
