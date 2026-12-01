"""Photo strip for Why ShunLink — crop the reference comp; remove only baked tagline copy."""

from pathlib import Path

import cv2
import numpy as np

ROOT = Path(__file__).resolve().parents[1]
SRC = ROOT / "public" / "brand" / "about-us-why-reference.png"
OUT = ROOT / "public" / "brand" / "about-us-why-bg.jpg"


def main() -> None:
    image = cv2.imread(str(SRC))
    if image is None:
        raise SystemExit(f"Missing {SRC}")

    h, w = image.shape[:2]
    crop = image[:, int(w * 0.68) :]
    ch, cw = crop.shape[:2]

    mask = np.zeros((ch, cw), dtype=np.uint8)
    mask[int(ch * 0.62) :, int(cw * 0.2) :] = 255

    cleaned = cv2.inpaint(crop, mask, inpaintRadius=6, flags=cv2.INPAINT_TELEA)
    cv2.imwrite(str(OUT), cleaned, [int(cv2.IMWRITE_JPEG_QUALITY), 92])
    print(f"Wrote {OUT} ({cw}x{ch}) from source {w}x{h}")


if __name__ == "__main__":
    main()
