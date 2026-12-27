#!/usr/bin/env python3
"""Генератор GDScript-данных из веб-источников правды.

shared/ItemCatalog.js и shared/CraftingRecipes.js остаются единственным
источником данных (веб-версия и сервер работают на них же); здесь они
выгружаются через node и превращаются в константные словари Godot —
без ручной перепечатки 64 предметов и 56 рецептов.

Запуск из корня репозитория:  python3 godot/tools/gen_data.py
"""
import json
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
WEB = ROOT / "vault-overflow-3d"
OUT_ITEMS = ROOT / "godot" / "scripts" / "data" / "item_catalog.gd"
OUT_RECIPES = ROOT / "godot" / "scripts" / "data" / "crafting_recipes.gd"


def dump_js():
    code = (
        f"import {{ ItemCatalog }} from '{WEB}/shared/ItemCatalog.js';\n"
        f"import {{ CraftingRecipes }} from '{WEB}/shared/CraftingRecipes.js';\n"
        "console.log(JSON.stringify({ items: ItemCatalog, recipes: CraftingRecipes }));\n"
    )
    tmp = OUT_ITEMS.parent.parent / "_gen_dump.mjs"
    tmp.write_text(code, encoding="utf-8")
    try:
        out = subprocess.run(
            ["node", str(tmp)], capture_output=True, text=True, timeout=60, check=True
        )
        return json.loads(out.stdout)
    finally:
        tmp.unlink(missing_ok=True)


def gd(v):
    """Python value -> GDScript literal (single line)."""
    if v is None:
        return "null"
    if v is True:
        return "true"
    if v is False:
        return "false"
    if isinstance(v, int):
        return str(v)
    if isinstance(v, float):
        r = repr(v)
        return r if ("." in r or "e" in r) else r + ".0"
    if isinstance(v, str):
        return json.dumps(v, ensure_ascii=False)
    if isinstance(v, list):
        return "[" + ", ".join(gd(x) for x in v) + "]"
    if isinstance(v, dict):
        return "{" + ", ".join(f"{gd(k)}: {gd(val)}" for k, val in v.items()) + "}"
    raise TypeError(f"unsupported value: {v!r}")


ITEM_HELPERS = '''

static func get_item(id: String) -> Dictionary:
\treturn ITEMS.get(id, {})


static func ads_fov_for(weapon_id: String) -> float:
\tvar item: Dictionary = ITEMS.get(weapon_id, {})
\tif item.is_empty() or String(item.get("category", "")) != "weapon":
\t\treturn PI / 3.0
\tif item.get("adsFov"):
\t\treturn float(item["adsFov"])
\tmatch String(item.get("kind", "")):
\t\t"rifle":
\t\t\treturn PI / 5.0
\t\t"pistol":
\t\t\treturn PI / 4.2
\t\t"shotgun":
\t\t\treturn PI / 4.0
\t\t"heavy":
\t\t\treturn PI / 4.5
\t\t"launcher":
\t\t\treturn PI / 4.5
\t\t"flamer":
\t\t\treturn PI / 4.0
\treturn PI / 3.0


static func armor_rating_for(armor_ids: Array = []) -> int:
\tvar total := 0
\tfor id in armor_ids:
\t\tvar item: Dictionary = ITEMS.get(String(id), {})
\t\tif String(item.get("category", "")) == "armor":
\t\t\ttotal += int(item.get("armor", 0))
\treturn total


static func weapon_damage_for(weapon_id: String, mods: Array = []) -> int:
\tvar item: Dictionary = ITEMS.get(weapon_id, {})
\tif item.is_empty():
\t\treturn 0
\tvar damage := int(item.get("damage", 0))
\tvar energy := bool(item.get("energy", false))
\tif energy and mods.has("plasma_overcharge"):
\t\tdamage += 15
\tif not energy and mods.has("long_barrel"):
\t\tdamage += 8
\treturn damage
'''


def emit_items(items):
    lines = [
        "class_name ItemCatalog",
        "extends RefCounted",
        "## СГЕНЕРИРОВАНО из vault-overflow-3d/shared/ItemCatalog.js — не править руками.",
        "## Перегенерация: python3 godot/tools/gen_data.py",
        "",
        "const ITEMS := {",
    ]
    for item_id, item in items.items():
        lines.append(f"\t{gd(item_id)}: {gd(item)},")
    lines.append("}")
    return "\n".join(lines) + "\n" + ITEM_HELPERS


def emit_recipes(recipes):
    lines = [
        "class_name CraftingRecipes",
        "extends RefCounted",
        "## СГЕНЕРИРОВАНО из vault-overflow-3d/shared/CraftingRecipes.js — не править руками.",
        "## Перегенерация: python3 godot/tools/gen_data.py",
        "",
        "const RECIPES := {",
    ]
    for recipe_id, recipe in recipes.items():
        lines.append(f"\t{gd(recipe_id)}: {gd(recipe)},")
    lines.append("}")
    lines.append("")
    lines.append("")
    lines.append("static func get_recipe(id: String) -> Dictionary:")
    lines.append("\treturn RECIPES.get(id, {})")
    return "\n".join(lines) + "\n"


def main():
    data = dump_js()
    items, recipes = data["items"], data["recipes"]
    OUT_ITEMS.parent.mkdir(parents=True, exist_ok=True)
    OUT_ITEMS.write_text(emit_items(items), encoding="utf-8")
    OUT_RECIPES.write_text(emit_recipes(recipes), encoding="utf-8")
    print(f"items: {len(items)} -> {OUT_ITEMS}")
    print(f"recipes: {len(recipes)} -> {OUT_RECIPES}")


if __name__ == "__main__":
    sys.exit(main())
