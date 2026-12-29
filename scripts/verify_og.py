#!/usr/bin/env python3
"""Independent offline verifier for Clay Loot's reference catalog and coverage."""
import argparse
import hashlib
import json
from math import lcm
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "data"
EXPECTED_LENGTHS = {
    "WEAPON": 18, "CHEST": 15, "HEAD": 15, "WAIST": 15,
    "FOOT": 15, "HAND": 15, "NECK": 3, "RING": 5,
}


def load(name):
    return json.loads((DATA / name).read_text(encoding="utf-8"))


def keccak(data):
    try:
        return hashlib.new("keccak-256", data).digest()
    except ValueError:
        try:
            from Crypto.Hash import keccak as crypto_keccak
        except ImportError as exc:
            raise SystemExit(
                "Ethereum Keccak-256 is unavailable. Install pycryptodome "
                "in an isolated Python environment; do not use SHA3-256."
            ) from exc
        return crypto_keccak.new(digest_bits=256, data=data).digest()


def hash_int(slot, token_id):
    if slot not in EXPECTED_LENGTHS or not isinstance(token_id, int) or token_id < 0:
        raise ValueError("Expected uppercase Loot slot and a nonnegative integer ID")
    return int.from_bytes(keccak(f"{slot}{token_id}".encode("utf-8")), "big")


def descriptor(r, n, printed=False):
    g = r % 21
    values = [r % n]
    if not printed:
        values.append(g)
    if g >= 15:
        values.append(r % 16)
    if g >= 19:
        values.extend([r % 69, r % 18, g == 20])
    return tuple(values)


def decode(slot, token_id, catalog):
    r = hash_int(slot, token_id)
    entries = catalog["baseItems"][slot]
    base_index, g = r % len(entries), r % 21
    order_index = r % 16 if g >= 15 else None
    prefix_index = r % 69 if g >= 19 else None
    suffix_index = r % 18 if g >= 19 else None
    base = entries[base_index]
    display = base
    if order_index is not None:
        display += " " + catalog["orders"][order_index]
    if prefix_index is not None:
        display = (
            '"' + catalog["namePrefixes"][prefix_index] + ' '
            + catalog["nameSuffixes"][suffix_index] + '" ' + display
        )
    if g == 20:
        display += " +1"
    return {
        "slot": slot,
        "hash": "0x" + format(r, "064x"),
        "baseIndex": base_index,
        "baseName": base,
        "greatness": g,
        "orderIndex": order_index,
        "namePrefixIndex": prefix_index,
        "nameSuffixIndex": suffix_index,
        "plusOne": g == 20,
        "displayName": display,
    }


def calculate_coverage():
    result = {}
    for slot, n in EXPECTED_LENGTHS.items():
        period = lcm(n, 21, 16, 69, 18)
        # All modular trait combinations are covered by a complete residue period.
        vals = [hash_int(slot, token_id) for token_id in range(1, 8001)]
        result[slot] = {
            "baseCount": n,
            "residuePeriod": period,
            "structurallyValidDescriptors": len({descriptor(r, n) for r in range(period)}),
            "structurallyValidPrintedStrings": len({descriptor(r, n, True) for r in range(period)}),
            "ogNominalDistinctDescriptors": len({descriptor(r, n) for r in vals}),
            "ogNominalDistinctPrintedStrings": len({descriptor(r, n, True) for r in vals}),
        }
    return result


def verify():
    assert keccak(b"").hex() == "c5d2460186f7233c927e7db2dcc703c0e500b653ca82273b7bfad8045d85a470"
    assert keccak(b"abc").hex() == "4e03657aea45a94fc7d47ba826c8d667c0d1e6e33a64a036ec44f58fa12d6c45"
    catalog = load("og-loot-catalog.json")
    assert {k: len(v) for k, v in catalog["baseItems"].items()} == EXPECTED_LENGTHS
    assert sum(EXPECTED_LENGTHS.values()) == 101
    for key, length in [("orders", 16), ("namePrefixes", 69), ("nameSuffixes", 18)]:
        assert len(catalog[key]) == length
        assert len(set(catalog[key])) == length
    assert all(len(set(v)) == len(v) for v in catalog["baseItems"].values())

    # A separately published example from Loot.js, not just our generated fixtures.
    bag_1000 = {
        "WEAPON": '"Gloom Grasp" Katana of the Twins +1',
        "CHEST": "Holy Chestplate",
        "HEAD": "Ancient Helm",
        "WAIST": "Demonhide Belt of the Twins",
        "FOOT": "Leather Boots",
        "HAND": "Leather Gloves",
        "NECK": "Amulet of Giants",
        "RING": "Platinum Ring",
    }
    for slot, expected in bag_1000.items():
        assert decode(slot, 1000, catalog)["displayName"] == expected, slot

    fixtures = load("og-validation-fixtures.json")
    greatness_seen = set()
    for bag in fixtures["bags"]:
        for expected in bag["items"]:
            actual = decode(expected["slot"], int(bag["tokenId"]), catalog)
            assert actual == expected, (bag["tokenId"], expected["slot"])
            greatness_seen.add(actual["greatness"])
            assert (actual["orderIndex"] is not None) == (actual["greatness"] >= 15)
            assert (actual["namePrefixIndex"] is not None) == (actual["greatness"] >= 19)
            assert (actual["nameSuffixIndex"] is not None) == (actual["greatness"] >= 19)
            assert actual["plusOne"] == (actual["greatness"] == 20)
    assert {14, 15, 18, 19, 20}.issubset(greatness_seen)

    observed = calculate_coverage()
    reference = load("coverage-reference.json")
    assert observed == reference["slots"]
    totals = {
        k: sum(v[k] for v in observed.values())
        for k in (
            "baseCount", "structurallyValidDescriptors", "structurallyValidPrintedStrings",
            "ogNominalDistinctDescriptors", "ogNominalDistinctPrintedStrings",
        )
    }
    assert totals == reference["totals"]
    assert totals == {
        "baseCount": 101,
        "structurallyValidDescriptors": 73387,
        "structurallyValidPrintedStrings": 72229,
        "ogNominalDistinctDescriptors": 8408,
        "ogNominalDistinctPrintedStrings": 7259,
    }
    print(f"PASS: {len(fixtures['bags'])} bag fixtures, including documented bag #1000.")
    print("PASS: 101 base items, 16 Orders, 69 name prefixes, 18 name suffixes.")
    print("PASS: all 64,000 nominal OG item positions and complete residue-space counts.")
    for slot, row in observed.items():
        print(f"{slot:6} {row['structurallyValidDescriptors']:6,} valid descriptor recipes; "
              f"{row['ogNominalDistinctDescriptors']:5,} observed in OG nominal range")
    print(json.dumps(totals, indent=2))
    print("Data-layer verification only; no live RPC or 3D model validation performed.")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--bag", type=int, help="Decode an OG bag ID in the nominal 1–8000 range")
    args = parser.parse_args()
    if args.bag is not None:
        if not 1 <= args.bag <= 8000:
            parser.error("OG token ID must be 1–8000")
        catalog = load("og-loot-catalog.json")
        print(json.dumps([decode(s, args.bag, catalog) for s in EXPECTED_LENGTHS], indent=2))
    else:
        verify()


if __name__ == "__main__":
    main()
