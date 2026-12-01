"""Remove baked-in hero copy from the About Us composite; keep the photo layer."""

from pathlib import Path

import cv2
import numpy as np

ROOT = Path(__file__).resolve().parents[1]
SRC = ROOT / "public" / "brand" / "about-us-hero-bg.png"
OUT_JPG = ROOT / "public" / "brand" / "about-us-hero-bg.jpg"


def main() -> None:
    image = cv2.imread(str(SRC))
    if image is None:
        raise SystemExit(f"Could not read {SRC}")

    h, w = image.shape[:2]
    mask = np.zeros((h, w), dtype=np.uint8)

    # Baked copy only — keep truck, mountains, and natural sky (1024×367 comp).
    # Left copy only; right-side lines are covered by the live hero aside.
    regions = [(0, 0, int(w * 0.54), int(h * 0.96))]
    for x1, y1, x2, y2 in regions:
        mask[y1:y2, x1:x2] = 255

    cleaned = cv2.inpaint(image, mask, inpaintRadius=7, flags=cv2.INPAINT_TELEA)

    cv2.imwrite(
        str(OUT_JPG),
        cleaned,
        [int(cv2.IMWRITE_JPEG_QUALITY), 90],
    )
    print(f"Wrote {OUT_JPG} ({w}x{h})")


if __name__ == "__main__":
    main()
