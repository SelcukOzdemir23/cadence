"""Offline contract checks for synthetic fixtures. Never opens an Android database."""

import json
from copy import deepcopy
from datetime import date, datetime
from decimal import Decimal
from pathlib import Path

from jsonschema import Draft202012Validator

ROOT = Path(__file__).parent


def require(condition, reason):
    if not condition:
        raise ValueError(reason)


def unique_keys(pairs):
    result = dict(pairs)
    require(len(result) == len(pairs), "duplicate")
    return result


def invalid_number(_):
    raise ValueError("number")


def load(name):
    return json.loads((ROOT / name).read_text(encoding="utf-8"),
                      object_pairs_hook=unique_keys, parse_constant=invalid_number)


schema = load("schema.json")
Draft202012Validator.check_schema(schema)
validator = Draft202012Validator(schema)


def check_date(value):
    try:
        if "T" in value:
            datetime.fromisoformat(value)
        else:
            date.fromisoformat(value)
    except ValueError:
        raise ValueError("date") from None


def indexed(rows):
    result = {row["id"]: row for row in rows}
    require(len(rows) == len(result), "duplicate")
    return result


def preview(data):
    require(data.get("schemaVersion") == 1, "version")
    require(validator.is_valid(data), "schema")
    check_date(data["exportedAt"])
    today = data["exportedAt"][:10]
    chains = indexed(data["chains"])
    records = indexed(data["dailyRecords"])
    indexed([q for chain in chains.values() for q in chain["quantityConfigs"]])
    periods = {}
    for chain_id, chain in chains.items():
        check_date(chain["startDate"])
        require(chain["name"] == chain["name"].strip(), "schema")
        history = {}
        for config in chain["quantityConfigs"]:
            start = config["effectiveFrom"]
            check_date(start)
            require(config["chainId"] == chain_id, "reference")
            require(start not in history, "duplicate")
            require(start >= chain["startDate"], "before-start")
            history[start] = config
        periods[chain_id] = history
        current = effective(history, today)
        require(chain["currentQuantityConfigId"] == current.get("id"), "current")

    seen = set()
    for record in records.values():
        chain_id, day = record["chainId"], record["localDate"]
        check_date(day)
        require(chain_id in chains, "reference")
        require(day >= chains[chain_id]["startDate"], "before-start")
        require(day <= today, "future")
        require((chain_id, day) not in seen, "duplicate")
        seen.add((chain_id, day))
        config = effective(periods[chain_id], day)
        for field in ("unitLabel", "target"):
            require(record[field + "Snapshot"] == config.get(field), "snapshot")

    for row in [*chains.values(), *records.values()]:
        check_date(row["createdAt"])
        check_date(row["updatedAt"])
    settings = data["settings"]
    require(settings["accents"].keys() <= chains.keys(), "reference")
    focus = settings["focusChainId"]
    if chains.get(focus, {}).get("state") != "active":
        focus = None
    return [len(chains), len(records), focus]


def effective(history, day):
    start = max((key for key in history if key <= day), default=None)
    return history.get(start, {})


def example(baseline, changes):
    data = deepcopy(baseline)
    for path, value in changes.items():
        *parents, field = path.split(".")
        target = data
        for key in parents:
            target = target[int(key)] if isinstance(target, list) else target[key]
        target[field] = value
    return data


def main():
    baseline = load("v1.json")
    original = json.loads((ROOT / "v1.json").read_text(encoding="utf-8"), parse_float=Decimal)
    require(json.loads(json.dumps(baseline), parse_float=Decimal) == original, "precision")
    accepted, rejected = load("accepted.json"), load("rejected.json")
    for case in accepted:
        data = example(baseline, case["set"])
        restored = json.loads(json.dumps(data, allow_nan=False))
        require(restored == data and preview(restored) == case["preview"], "roundtrip")
    for i, case in enumerate(rejected):
        data = example(baseline, case["set"])
        try:
            preview(data)
        except ValueError as error:
            require(str(error) == case["error"], f"case {i} unexpected reason {error}")
        else:
            raise ValueError(f"case {i} unexpectedly accepted")
    print(f"{len(accepted)} accepted, {len(rejected)} rejected as expected")


if __name__ == "__main__":
    main()
