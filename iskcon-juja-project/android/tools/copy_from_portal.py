"""Copies the calendar engine and the names from the member portal into the app. Run it in iskcon-juja-project/android
after any change to gcal-engine.js or gcal.js, then raise versionCode and versionName in app/build.gradle and build again."""
import pathlib
import re

here = pathlib.Path(__file__).resolve().parents[1]
site = here.parents[1]
assets = here / "app/src/main/assets"
(assets / "gcal-engine.js").write_bytes((site / "gcal-engine.js").read_bytes())
text = (site / "gcal.js").read_text(encoding="utf-8").replace("\r", "")
names = re.search(r"  // -+ names as they are.*?// -+ end of names -+\n", text, re.S).group(0)
(assets / "say.js").write_text("// Copied from gcal.js of the portal by tools/copy_from_portal.py. Do not change it here.\n(function () {\n" + names + "})();\n", encoding="utf-8", newline="\n")
print("Copied. Now raise versionCode and versionName in app/build.gradle and build.")
