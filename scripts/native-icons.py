"""Generate platform launcher icons from the shared brand artwork."""
import json
import sys
from pathlib import Path
from PIL import Image

platform, source, project = sys.argv[1:]
image = Image.open(source).convert("RGBA")
root = Path(project)
if platform == "android":
    for density, size in {"mdpi": 48, "hdpi": 72, "xhdpi": 96, "xxhdpi": 144, "xxxhdpi": 192}.items():
        folder = root / "app/src/main/res" / f"mipmap-{density}"
        folder.mkdir(parents=True, exist_ok=True)
        for name in ("ic_launcher.png", "ic_launcher_round.png", "ic_launcher_foreground.png"):
            image.resize((size, size), Image.Resampling.LANCZOS).save(folder / name)
else:
    folder = root / "App/App/Assets.xcassets/AppIcon.appiconset"
    contents = json.loads((folder / "Contents.json").read_text())
    for index, item in enumerate(contents["images"]):
        size = round(float(item["size"].split("x")[0]) * float(item.get("scale", "1x")[:-1]))
        filename = f"writewell-{index}-{size}.png"
        image.resize((size, size), Image.Resampling.LANCZOS).convert("RGB").save(folder / filename)
        item["filename"] = filename
    (folder / "Contents.json").write_text(json.dumps(contents, indent=2))