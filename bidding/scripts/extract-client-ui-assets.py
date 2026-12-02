#!/usr/bin/env python3
"""Crop the Shipper UI asset sheet into Bidding/bidding/public/client/."""

from __future__ import annotations

from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
DEFAULT_SRC = (
    Path.home()
    / ".cursor/projects/Users-arpitrameshsatpute-Code-Work-Shunlink/assets/image-1d0ee42a-8283-4fd8-b838-5d54bedf1be2.jpg"
)
OUT = ROOT / "public" / "client"


def main() -> None:
    import sys

    src = Path(sys.argv[1]) if len(sys.argv) > 1 else DEFAULT_SRC
    if not src.is_file():
        raise SystemExit(f"Asset sheet not found: {src}")

    OUT.mkdir(parents=True, exist_ok=True)
    img = Image.open(src).convert("RGB")

    regions = {
        "hero-highway-truck.jpg": (662, 8, 1020, 276),
        "kpi-cubes.jpg": (186, 32, 336, 182),
        "kpi-check.jpg": (336, 32, 486, 182),
        "icon-invoice-total.jpg": (50, 22, 162, 134),
        "icon-invoice-paid.jpg": (50, 128, 162, 238),
        "icon-invoice-outstanding.jpg": (50, 238, 162, 348),
        "icon-invoice-amount.jpg": (50, 348, 162, 458),
        "icon-invoice-doc.jpg": (50, 458, 162, 562),
    }

    for name, box in regions.items():
        crop = img.crop(box)
        if name.startswith("hero"):
            crop = crop.resize((1280, 720), Image.Resampling.LANCZOS)
        crop.save(OUT / name, "JPEG", quality=92, optimize=True)

    # 3D coin + wallet tiles (from the same design pack when present alongside the sheet).
    pack = src.parent
    for name in ("kpi-coins.jpg", "kpi-lock.jpg"):
        sidecar = pack / name
        if sidecar.is_file():
            Image.open(sidecar).save(OUT / name, "JPEG", quality=92, optimize=True)

    print(f"Wrote assets to {OUT}")


if __name__ == "__main__":
    main()