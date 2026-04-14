#!/usr/bin/env python3
"""
generate_csv.py — Generate unique Matter credentials for N Electromation devices.

Usage:
    python3 generate_csv.py                        # 1 light + 1 fan (demo default)
    python3 generate_csv.py --lights 10 --fans 10  # 10 of each
    python3 generate_csv.py --lights 0 --fans 5    # fans only

Output: factory_data/devices.csv  (same dir as this script)
"""
import csv, random, argparse, os

# ── Matter spec: these passcodes are forbidden ────────────────────────────────
FORBIDDEN_PASSCODES = {
    0, 11111111, 22222222, 33333333, 44444444,
    55555555, 66666666, 77777777, 88888888,
    99999999, 12345678, 87654321,
}

VENDOR_ID   = "0xFFF1"   # Test VID (Espressif test / prototype)
HW_VER      = 1
HW_VER_STR  = "v1.0"


def random_passcode():
    while True:
        p = random.randint(1, 99999998)
        if p not in FORBIDDEN_PASSCODES:
            return p


def generate_rows(n_lights: int, n_fans: int) -> list[dict]:
    total = n_lights + n_fans
    if total > 4096:
        raise ValueError(f"Total devices ({total}) exceeds 4096 available discriminators.")

    # Pull unique discriminators from the full 0–4095 space
    discriminators = random.sample(range(0, 4096), total)

    rows = []
    for i in range(n_lights):
        rows.append({
            "discriminator": discriminators[i],
            "passcode":      random_passcode(),
            "serial_num":    f"ELMT-LIGHT-{i + 1:04d}",
            "product_label": "Electromation Light",
            "product_id":    "0x8000",
            "vendor_id":     VENDOR_ID,
            "hw_ver":        HW_VER,
            "hw_ver_str":    HW_VER_STR,
        })
    for i in range(n_fans):
        rows.append({
            "discriminator": discriminators[n_lights + i],
            "passcode":      random_passcode(),
            "serial_num":    f"ELMT-FAN-{i + 1:04d}",
            "product_label": "Electromation Fan",
            "product_id":    "0x8001",
            "vendor_id":     VENDOR_ID,
            "hw_ver":        HW_VER,
            "hw_ver_str":    HW_VER_STR,
        })
    return rows


def main():
    parser = argparse.ArgumentParser(description="Generate Matter factory CSV.")
    parser.add_argument("--lights", type=int, default=1, help="Number of light units (default: 1)")
    parser.add_argument("--fans",   type=int, default=1, help="Number of fan units   (default: 1)")
    args = parser.parse_args()

    rows = generate_rows(args.lights, args.fans)

    out_path = os.path.join(os.path.dirname(__file__), "devices.csv")
    fieldnames = ["discriminator", "passcode", "serial_num", "product_label",
                  "product_id", "vendor_id", "hw_ver", "hw_ver_str"]

    with open(out_path, "w", newline="") as f:
        w = csv.DictWriter(f, fieldnames=fieldnames)
        w.writeheader()
        w.writerows(rows)

    print(f"✅  Generated {len(rows)} device records → {out_path}")
    print(f"    Lights: {args.lights}   Fans: {args.fans}")
    print(f"\nNext step:")
    print(f"    bash esp-firmware/flash_factory.sh")


if __name__ == "__main__":
    main()
