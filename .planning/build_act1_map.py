#!/usr/bin/env python3
"""
Builds a self-contained interactive digital map & infographic of Act 1
from the real game data in D:/ROM 2 clone/game.

Output: D:/ROM 2 clone/game/.planning/act1-digital-map.html
"""

from __future__ import annotations

import json
import os
from pathlib import Path
from typing import Any

GAME_DIR = Path(r"D:\ROM 2 clone\game")
OUT_HTML = GAME_DIR / ".planning" / "act1-digital-map.html"

# Base unit definitions mirrored from src/sim/combat.ts (DEFS)
KIND_DEFS: dict[int, dict[str, Any]] = {
    0: {"kind": 0, "name": "Warrior", "hp": 60, "min": 6, "max": 10, "speed": 100, "ranged": False, "caster": False, "elem": "Physical"},
    1: {"kind": 1, "name": "Archer", "hp": 40, "min": 5, "max": 8, "speed": 100, "ranged": True, "caster": False, "elem": "Physical"},
    2: {"kind": 2, "name": "Hero", "hp": 140, "min": 9, "max": 14, "speed": 105, "ranged": False, "caster": True, "elem": "Physical"},
    3: {"kind": 3, "name": "Mage", "hp": 35, "min": 7, "max": 11, "speed": 100, "ranged": True, "caster": True, "elem": "Water"},
    4: {"kind": 4, "name": "Gnoll", "hp": 45, "min": 4, "max": 8, "speed": 100, "ranged": False, "caster": False, "elem": "Physical"},
    5: {"kind": 5, "name": "Golem", "hp": 130, "min": 10, "max": 16, "speed": 70, "ranged": False, "caster": False, "elem": "Physical"},
    6: {"kind": 6, "name": "Imp", "hp": 30, "min": 6, "max": 9, "speed": 110, "ranged": True, "caster": True, "elem": "Fire"},
}

ELEM_NAMES = {0: "Physical", 1: "Fire", 2: "Water", 3: "Air", 4: "Earth", 5: "Astral"}

BOSS_MOD_LABELS = {
    "fire_enchanted": "Fire Enchanted",
    "cold_enchanted": "Cold Enchanted",
    "extra_fast": "Extra Fast",
    "stone_skin": "Stone Skin",
    "magic_resistant": "Magic Resistant",
    "spectral_hit": "Spectral Hit",
    "blessed_aura": "Blessed Aura",
    "lightning_enchanted": "Lightning Enchanted",
    "extra_strong": "Extra Strong",
    "cursed": "Cursed",
    "mana_burn": "Mana Burn",
    "teleporting": "Teleporting",
}

# Map key -> relative path in game/src/missions or worlds (mirrored from src/mission.ts)
MAP_KEY_TO_FILE = {
    "ford": "src/missions/blood-at-the-ford.map.json",
    "market": "src/missions/thornwick-market.map.json",
    "fen": "src/missions/whispers-in-the-fen.map.json",
    "ravenwatch": "src/missions/nightfall-at-ravenwatch.map.json",
    "sanctum": "src/missions/the-sunken-sanctum.map.json",
    "m05": "src/missions/m05-lantern-passage.map.json",
    "m06": "src/missions/m06-greywood-supply.map.json",
    "m07": "src/missions/m07-split-vanguard.map.json",
    "m08": "src/missions/m08-alder-bridge.map.json",
    "m09": "src/missions/m09-ironhide-hunt.map.json",
    "m10": "src/missions/m10-undervault-links.map.json",
    "m11": "src/missions/m11-ashbrook-retreat.map.json",
    "act1-world": "src/worlds/act1-world.map.json",
}

# Named VIP/Boss overrides per mission based on campaign.json, bosses.json, and map triggers
MISSION_BOSS_NAMES: dict[str, dict[str, str]] = {
    "m01-blood-at-the-ford": {"vip_enemy": "Chieftain Grok'tar"},
    "m02-whispers-in-the-fen": {"vip_ally": "Scout Bren", "elite_enemy": "Fen Stone-Brute"},
    "m03-nightfall-at-ravenwatch": {"elite_enemy": "Ravenwatch Bone-Titan"},
    "m04-the-sunken-sanctum": {"vip_enemy": "Mordred the Ashen"},
    "m05-lantern-passage": {"vip_neutral": "Courier Corin", "vip_enemy": "Ravine Warden"},
    "m06-greywood-supply": {"vip_enemy": "Quartermaster Tarn"},
    "m07-split-vanguard": {"elite_enemy": "Highland Stone Sentinel"},
    "m08-alder-bridge": {"vip_enemy": "Alder Bridge Warlord"},
    "m09-ironhide-hunt": {"vip_enemy": "Krag Ironhide"},
    "m10-undervault-links": {"vip_enemy": "Undervault Warden"},
    "m11-ashbrook-retreat": {"vip_enemy": "Siege Commander Velen", "morvessa": "Morvessa, the Silk Widow"},
}

# Field NPC -> Mission mapping (from field-npcs.json roles/names & side-quests)
FIELD_NPC_MISSION: dict[str, str] = {
    "field-ford-tollkeeper": "m01-blood-at-the-ford",
    "field-ford-herbalist": "m01-blood-at-the-ford",
    "field-fen-peatcutter": "m02-whispers-in-the-fen",
    "field-willow-deserter": "m02-whispers-in-the-fen",
    "field-ravenwatch-runner": "m03-nightfall-at-ravenwatch",
    "field-border-peddler": "m06-greywood-supply",
    "field-greywood-sawyer": "m06-greywood-supply",
    "field-surveyor-hal": "m07-split-vanguard",
    "field-cairn-pilgrim": "m07-split-vanguard",
    "field-alder-ferryman": "m08-alder-bridge",
    "field-bridge-tinker": "m08-alder-bridge",
    "field-foreman-durn": "m10-undervault-links",
    "field-ashbrook-watchman": "m11-ashbrook-retreat",
}

# Side quest -> primary mission zone mapping
QUEST_MISSION_HINT: dict[str, str] = {
    "sq01-tollhouse-audit": "m01-blood-at-the-ford",
    "sq02-bile-of-the-fen": "m02-whispers-in-the-fen",
    "sq03-broken-picket": "m03-nightfall-at-ravenwatch",
    "sq04-night-cargo": "m05-lantern-passage",
    "sq05-the-quartermasters-ledger": "m06-greywood-supply",
    "sq06-glass-in-the-thicket": "m09-ironhide-hunt",
    "sq25-weir-eel-traps": "m02-whispers-in-the-fen",
    "sq26-cold-hearth-coal": "m03-nightfall-at-ravenwatch",
    "sq27-rue-for-the-grey-itch": "m04-the-sunken-sanctum",
    "sq28-broken-axle-on-alder-road": "m06-greywood-supply",
    "sq49-rusted-toll-chain": "m01-blood-at-the-ford",
    "sq50-peat-spade-salvage": "m02-whispers-in-the-fen",
    "sq51-cellar-tally-books": "m03-nightfall-at-ravenwatch",
    "sq52-tallow-for-lantern-pass": "m05-lantern-passage",
    "sq53-crosscut-blades": "m06-greywood-supply",
    "sq54-sleet-cairn-oil": "m07-split-vanguard",
    "sq55-chalk-bluff-stakes": "m08-alder-bridge",
    "sq56-green-slag-cullets": "m09-ironhide-hunt",
    "sq57-turnip-ditch-relics": "m11-ashbrook-retreat",
    "sq58-weir-pike-heads": "m01-blood-at-the-ford",
    "sq-m07-frozen-survey": "m07-split-vanguard",
    "sq-m10-dwarven-paychest": "m10-undervault-links",
}


def load_json(rel_path: str) -> Any:
    with open(GAME_DIR / rel_path, encoding="utf-8") as f:
        return json.load(f)


def resolve_unit(
    u: dict[str, Any],
    node_id: str,
    families_by_id: dict[str, dict[str, Any]],
    palettes_by_tier: dict[int, dict[str, Any]],
) -> dict[str, Any]:
    kind_id = int(u.get("kind", 0))
    team = int(u.get("team", 0))
    tier = int(u.get("tier", 1))
    fam_id = u.get("family")
    vip = bool(u.get("vip", False))
    mods = list(u.get("bossMods", []) or [])
    dormant = bool(u.get("dormant", False))

    base_kind = KIND_DEFS.get(kind_id, KIND_DEFS[0])
    pal = palettes_by_tier.get(tier, {"tier": 1, "label": "Verdant", "hpMult": 1.0, "dmgMult": 1.0})
    fam = families_by_id.get(fam_id) if fam_id else None

    if fam:
        raw_name = fam["name"]
        hp = round(fam["baseHp"] * pal["hpMult"])
        dmg_min = round(fam["baseMin"] * pal["dmgMult"])
        dmg_max = round(fam["baseMax"] * pal["dmgMult"])
        speed = fam.get("speed", base_kind["speed"])
        ranged = bool(fam.get("ranged", base_kind["ranged"]))
        caster = bool(fam.get("caster", base_kind["caster"]))
        elem = ELEM_NAMES.get(int(fam.get("elem", 0)), "Physical")
        role = fam.get("role", base_kind["name"])
    else:
        raw_name = base_kind["name"]
        hp = round(base_kind["hp"] * pal["hpMult"])
        dmg_min = round(base_kind["min"] * pal["dmgMult"])
        dmg_max = round(base_kind["max"] * pal["dmgMult"])
        speed = base_kind["speed"]
        ranged = base_kind["ranged"]
        caster = base_kind["caster"]
        elem = base_kind["elem"]
        role = base_kind["name"]

    # Boss / VIP naming
    boss_map = MISSION_BOSS_NAMES.get(node_id, {})
    display_name = raw_name
    is_boss = False
    is_elite = bool(mods)

    if fam_id == "morvessa" and "morvessa" in boss_map:
        display_name = boss_map["morvessa"]
        is_boss = True
    elif team == 1 and vip and "vip_enemy" in boss_map:
        display_name = boss_map["vip_enemy"]
        is_boss = True
    elif team == 1 and mods and not vip and "elite_enemy" in boss_map:
        display_name = boss_map["elite_enemy"]
        is_boss = True
    elif team == 0 and vip and "vip_ally" in boss_map:
        display_name = boss_map["vip_ally"]
    elif team == 2 and vip and "vip_neutral" in boss_map:
        display_name = boss_map["vip_neutral"]
    elif team == 0 and kind_id == 2:
        display_name = "Hero (Player Start)"

    if is_boss:
        hp = round(hp * 2.2)

    tier_prefix = ""
    if team == 1 and tier > 1 and not is_boss and fam_id != "morvessa":
        tier_prefix = f"{pal['label']} "

    return {
        "x": u["x"],
        "y": u["y"],
        "team": team,
        "kind": kind_id,
        "kindName": base_kind["name"],
        "family": fam_id or base_kind["name"].lower(),
        "name": f"{tier_prefix}{display_name}",
        "baseName": raw_name,
        "tier": tier,
        "tierLabel": pal["label"],
        "hp": hp,
        "dmgMin": dmg_min,
        "dmgMax": dmg_max,
        "speed": speed,
        "ranged": ranged,
        "caster": caster,
        "elem": elem,
        "role": role,
        "vip": vip,
        "isBoss": is_boss,
        "isElite": is_elite,
        "bossMods": [BOSS_MOD_LABELS.get(m, m) for m in mods],
        "group": u.get("group"),
        "pack": u.get("pack"),
        "dormant": dormant,
    }


def extract_in_map_routes(
    node_id: str,
    map_doc: dict[str, Any],
    resolved_units: list[dict[str, Any]],
) -> list[dict[str, Any]]:
    """Build directional quest/objective paths inside a zone from hero start, triggers, houses, and bosses."""
    routes: list[dict[str, Any]] = []
    heroes = [u for u in resolved_units if u["team"] == 0 and u["kind"] == 2]
    if not heroes:
        return routes
    hx, hy = heroes[0]["x"], heroes[0]["y"]

    # Collect trigger boxes & action points
    waypoints_pts: list[dict[str, Any]] = [{"x": hx, "y": hy, "label": "Start", "kind": "start"}]
    seen_pts: set[tuple[int, int]] = {(hx, hy)}

    for trig in map_doc.get("triggers", []):
        tid = trig.get("id", "")
        for cond in trig.get("conds", []):
            ck = cond.get("a", {}).get("k")
            ca = cond.get("a", {}).get("a", [])
            if ck == "unitInBox" and len(ca) >= 5:
                cx = round((ca[1] + ca[3]) / 2)
                cy = round((ca[2] + ca[4]) / 2)
                if (cx, cy) not in seen_pts:
                    seen_pts.add((cx, cy))
                    waypoints_pts.append({"x": cx, "y": cy, "label": tid.replace("-", " ").title(), "kind": "trigger"})
            elif ck == "nearestOfPlayer" and len(ca) >= 3:
                cx, cy = int(ca[1]), int(ca[2])
                if (cx, cy) not in seen_pts:
                    seen_pts.add((cx, cy))
                    waypoints_pts.append({"x": cx, "y": cy, "label": tid.replace("-", " ").title(), "kind": "trigger"})

    # Add neutral/ally VIPs (like Courier Corin)
    for u in resolved_units:
        if u["team"] in (0, 2) and u["vip"] and (u["x"], u["y"]) not in seen_pts:
            seen_pts.add((u["x"], u["y"]))
            waypoints_pts.append({"x": u["x"], "y": u["y"], "label": u["name"], "kind": "npc"})

    # Add enemy houses (e.g. Greywood depots)
    for obj in map_doc.get("objects", []):
        if obj.get("kind") == 1 and obj.get("owner") == 1:
            ox, oy = int(obj["x"]), int(obj["y"])
            if (ox, oy) not in seen_pts:
                seen_pts.add((ox, oy))
                waypoints_pts.append({"x": ox, "y": oy, "label": "Enemy Structure", "kind": "objective"})

    # Add Bosses / Elites at the end
    bosses = [u for u in resolved_units if u["team"] == 1 and (u["isBoss"] or u["vip"])]
    for b in bosses:
        if (b["x"], b["y"]) not in seen_pts:
            seen_pts.add((b["x"], b["y"]))
            waypoints_pts.append({"x": b["x"], "y": b["y"], "label": b["name"], "kind": "boss"})

    # Sort intermediate points by distance from hero start (nearest-neighbor greedy path)
    if len(waypoints_pts) > 1:
        ordered = [waypoints_pts[0]]
        remaining = waypoints_pts[1:]
        # Keep bosses toward the end
        non_boss = [p for p in remaining if p["kind"] != "boss"]
        boss_pts = [p for p in remaining if p["kind"] == "boss"]
        curr = ordered[0]
        while non_boss:
            nxt = min(non_boss, key=lambda p: (p["x"] - curr["x"]) ** 2 + (p["y"] - curr["y"]) ** 2)
            ordered.append(nxt)
            non_boss.remove(nxt)
            curr = nxt
        ordered.extend(boss_pts)
        routes.append({
            "id": f"route-main-{node_id}",
            "label": "Main Mission Objective Path",
            "kind": "main",
            "points": ordered,
        })

    return routes


def build_dataset() -> dict[str, Any]:
    campaign = load_json("public/data/campaign.json")
    monsters = load_json("public/data/monsters.json")
    npcs_all = load_json("public/data/content/npcs.json")
    field_npcs_all = load_json("public/data/content/field-npcs.json")
    bosses_content = load_json("public/data/content/bosses.json")
    quest_specs_raw = load_json("public/data/content/quest-specs.json").get("quest_specs", [])
    map_locs = load_json("public/data/content/map-locations.json")
    map_locs_2 = load_json("public/data/content/map-locations-2.json")
    map_locs_3 = load_json("public/data/content/map-locations-3.json")

    side_quests_all: list[dict[str, Any]] = []
    for sq_file in ["side-quests.json", "side-quests-2.json", "side-quests-3.json", "side-quests-4.json"]:
        side_quests_all.extend(load_json(f"public/data/content/{sq_file}"))

    families_by_id = {f["id"]: f for f in monsters.get("families", [])}
    for b in monsters.get("bosses", []):
        families_by_id[b["id"]] = b
    palettes_by_tier = {int(p["tier"]): p for p in monsters.get("palettes", [])}

    locs_by_id = {x["id"]: x for x in map_locs if isinstance(x, dict) and "id" in x}
    act1_landmarks = [x for x in (map_locs_2 + map_locs_3) if isinstance(x, dict) and x.get("act") == 1]

    act1_nodes = [n for n in campaign["nodes"] if n.get("act") == 1]
    act2_gateway = [
        {"id": n["id"], "title": n["title"], "kind": n["kind"], "pos": n["pos"], "act": n["act"]}
        for n in campaign["nodes"]
        if n["id"] in ("town-redmarsh", "m12-redmarsh-border")
    ]

    thornwick_npcs = [n for n in npcs_all if n.get("town") == "town-thornwick"]
    act1_field_npcs = [n for n in field_npcs_all if n.get("act") == 1]
    act1_side_quests = [q for q in side_quests_all if q.get("act") == 1]

    act1_mission_codes = {f"m{i:02d}" for i in range(1, 12)}
    act1_quest_specs = [s for s in quest_specs_raw if s.get("mission") in act1_mission_codes]

    zones_data: dict[str, Any] = {}
    total_enemies = 0
    total_bosses = 0
    total_npcs = len(thornwick_npcs) + len(act1_field_npcs)

    for node in act1_nodes:
        nid = node["id"]
        map_key = node["map"]
        rel_path = MAP_KEY_TO_FILE[map_key]
        mdoc = load_json(rel_path)

        resolved_units = [resolve_unit(u, nid, families_by_id, palettes_by_tier) for u in mdoc.get("units", [])]
        enemies = [u for u in resolved_units if u["team"] == 1]
        allies = [u for u in resolved_units if u["team"] in (0, 2)]
        total_enemies += len(enemies)
        total_bosses += sum(1 for e in enemies if e["isBoss"] or e["isElite"])

        houses = [
            {"x": o["x"], "y": o["y"], "owner": o.get("owner", 0), "hp": o.get("hp")}
            for o in mdoc.get("objects", [])
            if o.get("kind") == 1
        ]
        props = [
            {"x": o["x"], "y": o["y"], "kind": o.get("kind")}
            for o in mdoc.get("objects", [])
            if o.get("kind") in (2, 3, 4)
        ]

        town_npcs = []
        for t in mdoc.get("towns", []):
            for tnpc in t.get("npcs", []):
                town_npcs.append({
                    "name": tnpc["name"],
                    "x": tnpc["x"],
                    "y": tnpc["y"],
                    "textKey": tnpc.get("text", ""),
                    "line": mdoc.get("text", {}).get(tnpc.get("text", ""), ""),
                })

        # Field NPCs stationed in this mission
        zone_field_npcs = [fn for fn in act1_field_npcs if FIELD_NPC_MISSION.get(fn["id"]) == nid]

        # Objectives & flavor
        text_dict = mdoc.get("text", {})
        objectives = [
            {"key": k, "text": v}
            for k, v in sorted(text_dict.items())
            if k.startswith("obj.")
        ]

        # Side quests linked to this zone
        mission_code = nid.split("-")[0] if nid.startswith("m") else nid
        linked_quests = [
            q["id"] for q in act1_side_quests
            if QUEST_MISSION_HINT.get(q["id"]) == nid or q.get("unlocks_after") == nid
        ]
        linked_specs = [s for s in act1_quest_specs if s.get("mission") == mission_code]

        # Enemy summary by family
        enemy_summary: dict[str, dict[str, Any]] = {}
        for e in enemies:
            key = e["name"]
            if key not in enemy_summary:
                enemy_summary[key] = {
                    "name": key,
                    "count": 0,
                    "hp": e["hp"],
                    "dmg": f"{e['dmgMin']}-{e['dmgMax']}",
                    "role": e["role"],
                    "isBoss": e["isBoss"],
                    "isElite": e["isElite"],
                }
            enemy_summary[key]["count"] += 1

        loc_info = locs_by_id.get(nid, {})

        zones_data[nid] = {
            "id": nid,
            "kind": node["kind"],
            "mapKey": map_key,
            "title": node["title"],
            "pos": node["pos"],
            "unlocksOnVictory": node.get("unlocksOnVictory", []),
            "briefing": node.get("briefing", ""),
            "result": node.get("result", {}),
            "lore": loc_info.get("lore", ""),
            "mood": loc_info.get("mood", ""),
            "w": mdoc["w"],
            "h": mdoc["h"],
            "terrainRle": mdoc["terrain"],
            "players": mdoc.get("players", []),
            "regions": mdoc.get("regions", []),
            "shrines": mdoc.get("shrines", []),
            "waypoints": mdoc.get("waypoints", []),
            "houses": houses,
            "propsCount": len(props),
            "enemies": enemies,
            "allies": allies,
            "townNpcs": town_npcs,
            "fieldNpcs": zone_field_npcs,
            "objectives": objectives,
            "questRoutes": extract_in_map_routes(nid, mdoc, resolved_units),
            "linkedQuestIds": linked_quests,
            "questSpecs": linked_specs,
            "enemySummary": sorted(enemy_summary.values(), key=lambda x: (-int(x["isBoss"]), -x["count"], x["name"])),
        }

    # Stitched Act 1 World Map
    world_doc = load_json(MAP_KEY_TO_FILE["act1-world"])
    world_enemies = [resolve_unit(u, "act1-world", families_by_id, palettes_by_tier) for u in world_doc.get("units", []) if u.get("team") == 1]
    world_allies = [resolve_unit(u, "act1-world", families_by_id, palettes_by_tier) for u in world_doc.get("units", []) if u.get("team") in (0, 2)]

    act1_world = {
        "id": "act1-world",
        "title": world_doc["name"],
        "w": world_doc["w"],
        "h": world_doc["h"],
        "terrainRle": world_doc["terrain"],
        "zones": world_doc.get("zones", []),
        "regions": world_doc.get("regions", []),
        "shrines": world_doc.get("shrines", []),
        "waypoints": world_doc.get("waypoints", []),
        "houses": [{"x": o["x"], "y": o["y"], "owner": o.get("owner", 0)} for o in world_doc.get("objects", []) if o.get("kind") == 1],
        "enemies": world_enemies,
        "allies": world_allies,
    }

    # Campaign-level quest lines
    campaign_routes: list[dict[str, Any]] = []
    # 1. Main Storyline
    for node in act1_nodes:
        for target_id in node.get("unlocksOnVictory", []):
            is_town_branch = target_id == "town-thornwick"
            campaign_routes.append({
                "id": f"main-{node['id']}-{target_id}",
                "kind": "return" if is_town_branch else "main",
                "from": node["id"],
                "to": target_id,
                "label": f"{node['title']} -> {target_id}",
            })

    # 2. Side quest lines (Town / Field Giver -> Mission -> Return)
    for sq in act1_side_quests:
        target_zone = QUEST_MISSION_HINT.get(sq["id"], "m01-blood-at-the-ford")
        giver = sq.get("giver", "npc-garrick-captain")
        giver_zone = "town-thornwick" if giver.startswith("npc-") else FIELD_NPC_MISSION.get(giver, target_zone)
        campaign_routes.append({
            "id": f"sq-{sq['id']}",
            "kind": "sidequest",
            "questId": sq["id"],
            "title": sq["title"],
            "from": giver_zone,
            "to": target_zone,
            "giver": giver,
            "returnsToTown": giver_zone == "town-thornwick" and target_zone != "town-thornwick",
        })

    return {
        "meta": {
            "actTitle": campaign["acts"][0],
            "zoneCount": len(act1_nodes),
            "missionCount": sum(1 for n in act1_nodes if n["kind"] == "mission"),
            "townCount": sum(1 for n in act1_nodes if n["kind"] == "town"),
            "totalEnemies": total_enemies,
            "totalBosses": total_bosses,
            "totalNpcs": total_npcs,
            "totalSideQuests": len(act1_side_quests),
            "totalQuestSpecs": len(act1_quest_specs),
            "worldEnemies": len(world_enemies),
        },
        "act2Gateway": act2_gateway,
        "zones": zones_data,
        "zoneOrder": [n["id"] for n in act1_nodes],
        "act1World": act1_world,
        "thornwickNpcs": thornwick_npcs,
        "fieldNpcs": act1_field_npcs,
        "sideQuests": act1_side_quests,
        "questSpecs": act1_quest_specs,
        "landmarks": act1_landmarks,
        "campaignRoutes": campaign_routes,
        "morvessaContent": bosses_content.get("morvessa", {}),
    }


HTML_TEMPLATE = r"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>Thornvael — Act I: The Border Fords | Interactive Digital Map &amp; Infographic</title>
<style>
  :root {
    --bg: #0b0d12;
    --panel: #131722;
    --panel-2: #191f2e;
    --border: #2a3247;
    --text: #e6e9f0;
    --muted: #9aa3b8;
    --gold: #e0b354;
    --gold-dim: #9e7b32;
    --cyan: #22d3ee;
    --emerald: #10b981;
    --crimson: #ef4444;
    --violet: #a855f7;
    --amber: #f59e0b;
  }
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body {
    width: 100%; height: 100%; overflow: hidden;
    background: var(--bg); color: var(--text);
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Inter, sans-serif;
    font-size: 13px;
  }
  .app {
    display: grid;
    grid-template-columns: 330px 1fr 340px;
    grid-template-rows: 54px 1fr;
    width: 100vw; height: 100vh;
  }
  /* Header */
  header {
    grid-column: 1 / -1;
    display: flex; align-items: center; justify-content: space-between;
    padding: 0 16px;
    background: linear-gradient(180deg, #161b28 0%, #10141e 100%);
    border-bottom: 1px solid var(--border);
    gap: 12px;
  }
  .brand { display: flex; align-items: center; gap: 10px; }
  .brand-badge {
    width: 28px; height: 28px; border-radius: 6px;
    background: radial-gradient(circle at 30% 30%, #f5cc70, #9c6e1e);
    display: grid; place-items: center; color: #120e07; font-weight: 900; font-size: 14px;
    box-shadow: 0 0 12px rgba(224,179,84,0.35);
  }
  .brand h1 { font-size: 15px; font-weight: 700; letter-spacing: 0.3px; color: var(--gold); }
  .brand small { display: block; font-size: 11px; color: var(--muted); }
  .mode-tabs { display: flex; gap: 6px; background: #0c0f17; padding: 4px; border-radius: 8px; border: 1px solid var(--border); }
  .tab-btn {
    background: transparent; border: none; color: var(--muted);
    padding: 6px 12px; border-radius: 6px; cursor: pointer; font-weight: 600; font-size: 12px;
    transition: all 0.15s;
  }
  .tab-btn:hover { color: var(--text); }
  .tab-btn.active { background: var(--panel-2); color: var(--gold); box-shadow: inset 0 0 0 1px var(--gold-dim); }
  .header-actions { display: flex; align-items: center; gap: 8px; }
  .kpi-strip { display: flex; gap: 10px; margin-right: 8px; }
  .kpi { background: #0e121b; border: 1px solid var(--border); padding: 4px 9px; border-radius: 6px; font-size: 11px; color: var(--muted); }
  .kpi b { color: var(--text); font-size: 12px; }
  .btn {
    background: var(--panel-2); color: var(--text); border: 1px solid var(--border);
    padding: 6px 11px; border-radius: 6px; cursor: pointer; font-size: 12px; font-weight: 600;
    display: inline-flex; align-items: center; gap: 5px;
  }
  .btn:hover { border-color: var(--gold-dim); color: var(--gold); }
  .btn-primary { background: linear-gradient(180deg, #b8872c, #8c6318); border-color: #d4a853; color: #fff; }
  .btn-primary:hover { filter: brightness(1.1); color: #fff; }

  /* Sidebars */
  aside {
    background: var(--panel); border-right: 1px solid var(--border);
    display: flex; flex-direction: column; overflow: hidden;
  }
  aside.right { border-right: none; border-left: 1px solid var(--border); }
  .side-section { padding: 12px; border-bottom: 1px solid var(--border); }
  .side-title {
    font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.8px;
    color: var(--gold); margin-bottom: 8px; display: flex; justify-content: space-between; align-items: center;
  }
  .search-box {
    width: 100%; background: #0b0e16; border: 1px solid var(--border); border-radius: 6px;
    padding: 7px 10px; color: var(--text); font-size: 12px; outline: none;
  }
  .search-box:focus { border-color: var(--gold); }
  .layer-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; }
  .layer-chk {
    display: flex; align-items: center; gap: 6px; font-size: 11.5px; color: var(--text);
    background: #0e121b; padding: 5px 7px; border-radius: 5px; border: 1px solid #1f2638; cursor: pointer;
    user-select: none;
  }
  .layer-chk input { accent-color: var(--gold); }
  .swatch { width: 9px; height: 9px; border-radius: 50%; flex-shrink: 0; }
  .scroll-list { flex: 1; overflow-y: auto; padding: 8px; }
  .scroll-list::-webkit-scrollbar { width: 6px; }
  .scroll-list::-webkit-scrollbar-thumb { background: #2c354d; border-radius: 3px; }

  .zone-item {
    padding: 8px 10px; border-radius: 7px; border: 1px solid transparent;
    cursor: pointer; margin-bottom: 5px; background: #0e121b; transition: all 0.12s;
  }
  .zone-item:hover { border-color: var(--border); background: var(--panel-2); }
  .zone-item.active { border-color: var(--gold); background: #1e2436; }
  .zone-item-head { display: flex; justify-content: space-between; align-items: center; font-weight: 600; }
  .zone-item-sub { font-size: 11px; color: var(--muted); margin-top: 3px; display: flex; gap: 8px; }
  .badge {
    font-size: 10px; padding: 1px 6px; border-radius: 4px; font-weight: 700; text-transform: uppercase;
  }
  .badge-town { background: rgba(34,211,238,0.15); color: var(--cyan); border: 1px solid rgba(34,211,238,0.35); }
  .badge-mission { background: rgba(224,179,84,0.15); color: var(--gold); border: 1px solid rgba(224,179,84,0.35); }
  .badge-boss { background: rgba(239,68,68,0.18); color: #fca5a5; border: 1px solid rgba(239,68,68,0.4); }

  /* Viewport */
  .viewport {
    position: relative; overflow: hidden; background: #07090d;
    user-select: none;
  }
  canvas#mapCanvas { display: block; width: 100%; height: 100%; cursor: grab; }
  canvas#mapCanvas:active { cursor: grabbing; }
  .hud-controls {
    position: absolute; bottom: 14px; right: 14px; display: flex; flex-direction: column; gap: 6px;
    background: rgba(15, 19, 29, 0.9); border: 1px solid var(--border); padding: 6px; border-radius: 8px;
    backdrop-filter: blur(6px);
  }
  .hud-btn {
    width: 32px; height: 32px; background: var(--panel-2); border: 1px solid var(--border);
    color: var(--text); border-radius: 6px; cursor: pointer; font-weight: 700; font-size: 14px;
    display: grid; place-items: center;
  }
  .hud-btn:hover { border-color: var(--gold); color: var(--gold); }
  .hud-top-left {
    position: absolute; top: 12px; left: 12px; display: flex; align-items: center; gap: 8px;
    background: rgba(15, 19, 29, 0.9); border: 1px solid var(--border); padding: 6px 12px; border-radius: 8px;
    backdrop-filter: blur(6px); pointer-events: auto;
  }
  .hud-legend {
    position: absolute; bottom: 14px; left: 14px;
    background: rgba(15, 19, 29, 0.9); border: 1px solid var(--border); padding: 8px 12px; border-radius: 8px;
    font-size: 11px; color: var(--muted); display: flex; flex-wrap: wrap; gap: 10px; max-width: 560px;
    backdrop-filter: blur(6px);
  }
  .legend-item { display: flex; align-items: center; gap: 5px; }
  .tooltip {
    position: absolute; pointer-events: none; z-index: 20;
    background: rgba(11, 14, 22, 0.96); border: 1px solid var(--gold-dim);
    border-radius: 7px; padding: 8px 10px; max-width: 280px;
    box-shadow: 0 8px 24px rgba(0,0,0,0.6); display: none;
  }
  .tooltip h4 { color: var(--gold); font-size: 12.5px; margin-bottom: 3px; }
  .tooltip p { font-size: 11px; color: var(--muted); line-height: 1.35; }

  /* Right Inspector */
  .inspector-body { flex: 1; overflow-y: auto; padding: 12px; }
  .inspector-body::-webkit-scrollbar { width: 6px; }
  .inspector-body::-webkit-scrollbar-thumb { background: #2c354d; border-radius: 3px; }
  .card {
    background: #0e121b; border: 1px solid var(--border); border-radius: 8px;
    padding: 10px; margin-bottom: 10px;
  }
  .card h3 { font-size: 13px; color: var(--gold); margin-bottom: 6px; }
  .card p { font-size: 11.5px; color: #cbd2e0; line-height: 1.45; }
  .stat-row { display: flex; justify-content: space-between; padding: 3px 0; border-bottom: 1px dashed #1f2638; font-size: 11.5px; }
  .stat-row:last-child { border-bottom: none; }
  .pill { display: inline-block; padding: 2px 6px; border-radius: 4px; font-size: 10.5px; margin: 2px 3px 2px 0; background: #1c2334; border: 1px solid #2e3852; color: #dbe2f0; }
  .quest-card { border-left: 3px solid var(--violet); padding-left: 8px; margin-bottom: 8px; }
  .quest-card h4 { font-size: 12px; color: #e9d5ff; }
  .quest-card small { color: var(--muted); font-size: 11px; display: block; margin-top: 2px; }
  .clickable-row { cursor: pointer; padding: 4px 6px; border-radius: 4px; }
  .clickable-row:hover { background: #1a2133; }
</style>
</head>
<body>
<div class="app">
  <header>
    <div class="brand">
      <div class="brand-badge">I</div>
      <div>
        <h1>ACT I: THE BORDER FORDS — DIGITAL MAP &amp; INFOGRAPHIC</h1>
        <small>Thornvael (RoM2 Web) • Generated from live campaign, map, monster, NPC &amp; quest data</small>
      </div>
    </div>
    <div class="mode-tabs">
      <button class="tab-btn active" id="tabCampaign" onclick="setMode('campaign')">Campaign Story Map</button>
      <button class="tab-btn" id="tabWorld" onclick="setMode('world')">Stitched World (844×650)</button>
      <button class="tab-btn" id="tabZone" onclick="setMode('zone')">Zone Detail</button>
    </div>
    <div class="header-actions">
      <div class="kpi-strip" id="kpiStrip"></div>
      <button class="btn btn-primary" onclick="exportPng()">Export PNG</button>
    </div>
  </header>

  <aside>
    <div class="side-section">
      <div class="side-title">Search Act I <span id="searchCount" style="color:var(--muted)"></span></div>
      <input id="searchInput" class="search-box" placeholder="Search zone, enemy, boss, NPC, quest... (/)" />
    </div>
    <div class="side-section">
      <div class="side-title">Map Layers</div>
      <div class="layer-grid">
        <label class="layer-chk"><input type="checkbox" checked data-layer="enemies" /><span class="swatch" style="background:#ef4444"></span>Enemies</label>
        <label class="layer-chk"><input type="checkbox" checked data-layer="bosses" /><span class="swatch" style="background:#f97316"></span>Bosses/VIP</label>
        <label class="layer-chk"><input type="checkbox" checked data-layer="npcs" /><span class="swatch" style="background:#22d3ee"></span>NPCs/Allies</label>
        <label class="layer-chk"><input type="checkbox" checked data-layer="buildings" /><span class="swatch" style="background:#cbd5e1"></span>Buildings</label>
        <label class="layer-chk"><input type="checkbox" checked data-layer="shrines" /><span class="swatch" style="background:#38bdf8"></span>Shrines/WP</label>
        <label class="layer-chk"><input type="checkbox" checked data-layer="regions" /><span class="swatch" style="background:#64748b"></span>Regions</label>
        <label class="layer-chk"><input type="checkbox" checked data-layer="mainQuest" /><span class="swatch" style="background:#e0b354"></span>Main Quest</label>
        <label class="layer-chk"><input type="checkbox" checked data-layer="returnRoutes" /><span class="swatch" style="background:#22d3ee"></span>Town Return</label>
        <label class="layer-chk"><input type="checkbox" checked data-layer="sideQuests" /><span class="swatch" style="background:#a855f7"></span>Side Quests</label>
        <label class="layer-chk"><input type="checkbox" checked data-layer="labels" /><span class="swatch" style="background:#fef08a"></span>Labels</label>
      </div>
    </div>
    <div class="side-title" style="padding:10px 12px 2px 12px; margin:0;">
      <span id="leftListTitle">Act I Zones (12)</span>
    </div>
    <div class="scroll-list" id="leftList"></div>
  </aside>

  <main class="viewport" id="viewport">
    <canvas id="mapCanvas"></canvas>
    <div class="hud-top-left" id="hudBreadcrumb">
      <span style="color:var(--gold); font-weight:700;" id="viewLabel">Act I Campaign Story Map</span>
      <button class="btn" id="backOverviewBtn" style="display:none; padding:3px 8px; font-size:11px;" onclick="setMode('campaign')">← Overview</button>
    </div>
    <div class="hud-controls">
      <button class="hud-btn" title="Zoom In (+)" onclick="zoomBy(1.28)">+</button>
      <button class="hud-btn" title="Zoom Out (-)" onclick="zoomBy(0.78)">−</button>
      <button class="hud-btn" title="Fit to Screen (0)" onclick="fitView()">Fit</button>
    </div>
    <div class="hud-legend" id="hudLegend">
      <div class="legend-item"><span class="swatch" style="background:#e0b354"></span>Main Storyline</div>
      <div class="legend-item"><span class="swatch" style="background:#22d3ee"></span>Town Return / NPC</div>
      <div class="legend-item"><span class="swatch" style="background:#a855f7"></span>Side Quest Route</div>
      <div class="legend-item"><span class="swatch" style="background:#ef4444"></span>Enemy Spawn</div>
      <div class="legend-item"><span class="swatch" style="background:#f97316"></span>Boss / Elite</div>
      <div class="legend-item"><span class="swatch" style="background:#10b981"></span>Hero Start</div>
      <div class="legend-item"><span class="swatch" style="background:#38bdf8"></span>Shrine / Waypoint</div>
    </div>
    <div class="tooltip" id="tooltip"></div>
  </main>

  <aside class="right">
    <div class="side-section" style="padding:10px 12px;">
      <div class="side-title" style="margin:0;">Inspector &amp; Quest Guide</div>
    </div>
    <div class="inspector-body" id="inspector"></div>
  </aside>
</div>

<script>
const DATA = __ACT1_DATA_JSON__;

const TERRAIN_COLORS = {
  0: [42, 74, 44],   // Grass
  1: [112, 88, 60],  // Dirt / Road
  2: [28, 68, 108],  // Water
  3: [74, 78, 86],   // Rock
  4: [48, 64, 52],   // Marsh
};

const state = {
  mode: 'campaign', // 'campaign' | 'world' | 'zone'
  activeZoneId: 'm01-blood-at-the-ford',
  selectedEntity: null,
  camX: 0,
  camY: 0,
  zoom: 1,
  dragging: false,
  dragMoved: false,
  lastMx: 0,
  lastMy: 0,
  hoverItem: null,
  search: '',
  layers: {
    enemies: true,
    bosses: true,
    npcs: true,
    buildings: true,
    shrines: true,
    regions: true,
    mainQuest: true,
    returnRoutes: true,
    sideQuests: true,
    labels: true,
  },
  terrainCache: {},
  hitTargets: [],
};

const canvas = document.getElementById('mapCanvas');
const ctx = canvas.getContext('2d');
const viewport = document.getElementById('viewport');
const tooltip = document.getElementById('tooltip');

function decodeTerrainCanvas(id, w, h, rle) {
  if (state.terrainCache[id]) return state.terrainCache[id];
  const off = document.createElement('canvas');
  off.width = w;
  off.height = h;
  const octx = off.getContext('2d');
  const img = octx.createImageData(w, h);
  const d = img.data;
  let idx = 0;
  for (let i = 0; i < rle.length; i += 2) {
    const val = rle[i];
    const count = rle[i + 1];
    const rgb = TERRAIN_COLORS[val] || [30, 30, 30];
    for (let c = 0; c < count && idx < w * h; c++) {
      const p = idx * 4;
      d[p] = rgb[0];
      d[p + 1] = rgb[1];
      d[p + 2] = rgb[2];
      d[p + 3] = 255;
      idx++;
    }
  }
  octx.putImageData(img, 0, 0);
  state.terrainCache[id] = off;
  return off;
}

function resizeCanvas() {
  const rect = viewport.getBoundingClientRect();
  const dpr = window.devicePixelRatio || 1;
  canvas.width = Math.max(1, Math.floor(rect.width * dpr));
  canvas.height = Math.max(1, Math.floor(rect.height * dpr));
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  render();
}

function fitView() {
  const rect = viewport.getBoundingClientRect();
  const vw = rect.width;
  const vh = rect.height;
  if (state.mode === 'campaign') {
    const worldW = 1050, worldH = 760;
    state.zoom = Math.min(vw / worldW, vh / worldH) * 0.9;
    state.camX = worldW / 2;
    state.camY = worldH / 2;
  } else if (state.mode === 'world') {
    const w = DATA.act1World.w, h = DATA.act1World.h;
    state.zoom = Math.min(vw / w, vh / h) * 0.92;
    state.camX = w / 2;
    state.camY = h / 2;
  } else {
    const z = DATA.zones[state.activeZoneId];
    state.zoom = Math.min(vw / z.w, vh / z.h) * 0.9;
    state.camX = z.w / 2;
    state.camY = z.h / 2;
  }
  render();
}

function zoomBy(factor, screenX, screenY) {
  const rect = viewport.getBoundingClientRect();
  const sx = screenX ?? rect.width / 2;
  const sy = screenY ?? rect.height / 2;
  const wx = (sx - rect.width / 2) / state.zoom + state.camX;
  const wy = (sy - rect.height / 2) / state.zoom + state.camY;
  const newZoom = Math.max(0.2, Math.min(36, state.zoom * factor));
  state.zoom = newZoom;
  state.camX = wx - (sx - rect.width / 2) / state.zoom;
  state.camY = wy - (sy - rect.height / 2) / state.zoom;
  render();
}

function panToWorld(wx, wy, targetZoom) {
  state.camX = wx;
  state.camY = wy;
  if (targetZoom) state.zoom = targetZoom;
  render();
}

function setMode(mode, zoneId) {
  state.mode = mode;
  if (zoneId) state.activeZoneId = zoneId;
  document.getElementById('tabCampaign').classList.toggle('active', mode === 'campaign');
  document.getElementById('tabWorld').classList.toggle('active', mode === 'world');
  document.getElementById('tabZone').classList.toggle('active', mode === 'zone');
  document.getElementById('backOverviewBtn').style.display = mode === 'zone' ? 'inline-flex' : 'none';
  if (mode === 'campaign') {
    document.getElementById('viewLabel').textContent = 'Act I Campaign Story Map';
  } else if (mode === 'world') {
    document.getElementById('viewLabel').textContent = `Stitched Act I World (${DATA.act1World.w}×${DATA.act1World.h})`;
  } else {
    const z = DATA.zones[state.activeZoneId];
    document.getElementById('viewLabel').textContent = `${z.title} (${z.w}×${z.h})`;
  }
  fitView();
  renderLeftList();
  renderInspector();
}

function w2s(wx, wy) {
  const rect = viewport.getBoundingClientRect();
  return [
    (wx - state.camX) * state.zoom + rect.width / 2,
    (wy - state.camY) * state.zoom + rect.height / 2,
  ];
}

function s2w(sx, sy) {
  const rect = viewport.getBoundingClientRect();
  return [
    (sx - rect.width / 2) / state.zoom + state.camX,
    (sy - rect.height / 2) / state.zoom + state.camY,
  ];
}

function drawArrow(x1, y1, x2, y2, color, width = 2, dashed = false, curve = 0) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = width;
  if (dashed) ctx.setLineDash([6, 5]);
  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2;
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len;
  const ny = dx / len;
  const cx = mx + nx * curve;
  const cy = my + ny * curve;

  ctx.beginPath();
  ctx.moveTo(x1, y1);
  if (curve !== 0) ctx.quadraticCurveTo(cx, cy, x2, y2);
  else ctx.lineTo(x2, y2);
  ctx.stroke();

  // Arrowhead
  ctx.setLineDash([]);
  const angle = curve !== 0 ? Math.atan2(y2 - cy, x2 - cx) : Math.atan2(y2 - y1, x2 - x1);
  const head = Math.max(7, width * 3.2);
  ctx.beginPath();
  ctx.moveTo(x2, y2);
  ctx.lineTo(x2 - head * Math.cos(angle - 0.42), y2 - head * Math.sin(angle - 0.42));
  ctx.lineTo(x2 - head * Math.cos(angle + 0.42), y2 - head * Math.sin(angle + 0.42));
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function renderCampaignMap(vw, vh) {
  state.hitTargets = [];
  // Subtle cartographic grid
  ctx.strokeStyle = 'rgba(255,255,255,0.03)';
  ctx.lineWidth = 1;
  const step = 60 * state.zoom;
  const ox = (vw / 2 - state.camX * state.zoom) % step;
  const oy = (vh / 2 - state.camY * state.zoom) % step;
  for (let x = ox; x < vw; x += step) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, vh); ctx.stroke();
  }
  for (let y = oy; y < vh; y += step) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(vw, y); ctx.stroke();
  }

  const nodePos = (pos) => [pos[0] * 10.5, pos[1] * 7.6];

  // Draw Act II gateway nodes
  const gwPos = {};
  for (const gw of DATA.act2Gateway) {
    const [gx, gy] = gw.id === 'town-redmarsh' ? [960, 560] : [960, 680];
    gwPos[gw.id] = [gx, gy];
  }

  // Draw Campaign Routes
  for (const r of DATA.campaignRoutes) {
    if (r.kind === 'main' && !state.layers.mainQuest) continue;
    if (r.kind === 'return' && !state.layers.returnRoutes) continue;
    if (r.kind === 'sidequest' && !state.layers.sideQuests) continue;

    const fromNode = DATA.zones[r.from];
    const toNode = DATA.zones[r.to];
    if (!fromNode) continue;
    const [fx, fy] = nodePos(fromNode.pos);
    const [tx, ty] = toNode ? nodePos(toNode.pos) : (gwPos[r.to] || [fx, fy]);
    const [sx1, sy1] = w2s(fx, fy);
    const [sx2, sy2] = w2s(tx, ty);

    if (r.kind === 'main') {
      const ang = Math.atan2(sy2 - sy1, sx2 - sx1);
      const pad = 28 * Math.min(1.4, state.zoom);
      drawArrow(sx1 + Math.cos(ang) * pad, sy1 + Math.sin(ang) * pad, sx2 - Math.cos(ang) * pad, sy2 - Math.sin(ang) * pad, '#e0b354', 3, false, 0);
    } else if (r.kind === 'return') {
      drawArrow(sx1, sy1, sx2, sy2, '#22d3ee', 2.2, true, -35 * state.zoom);
    } else if (r.kind === 'sidequest') {
      if (r.from === r.to) continue;
      drawArrow(sx1, sy1, sx2, sy2, 'rgba(168,85,247,0.55)', 1.5, true, 40 * state.zoom);
    }
  }

  // Draw Act II Gateway badges
  for (const gw of DATA.act2Gateway) {
    const [wx, wy] = gwPos[gw.id];
    const [sx, sy] = w2s(wx, wy);
    ctx.save();
    ctx.fillStyle = '#181424';
    ctx.strokeStyle = '#6366f1';
    ctx.setLineDash([4, 3]);
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(sx - 68, sy - 20, 136, 40, 8);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#a5b4fc';
    ctx.font = 'bold 11px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`ACT II: ${gw.title}`, sx, sy + 4);
    ctx.restore();
  }

  // Draw Act 1 Nodes
  for (const nid of DATA.zoneOrder) {
    const z = DATA.zones[nid];
    const [wx, wy] = nodePos(z.pos);
    const [sx, sy] = w2s(wx, wy);
    const isTown = z.kind === 'town';
    const isActive = state.activeZoneId === nid;
    const rad = (isTown ? 26 : 22) * Math.max(0.75, Math.min(1.35, state.zoom));

    ctx.save();
    ctx.shadowColor = isTown ? 'rgba(34,211,238,0.4)' : 'rgba(224,179,84,0.35)';
    ctx.shadowBlur = isActive ? 18 : 8;
    ctx.fillStyle = isTown ? '#0f2733' : '#1b1f2e';
    ctx.strokeStyle = isActive ? '#ffffff' : (isTown ? '#22d3ee' : '#e0b354');
    ctx.lineWidth = isActive ? 3 : 2;
    ctx.beginPath();
    ctx.arc(sx, sy, rad, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Code inside circle
    ctx.fillStyle = isTown ? '#22d3ee' : '#e0b354';
    ctx.font = `bold ${Math.round(11 * Math.max(0.85, Math.min(1.2, state.zoom)))}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const shortCode = isTown ? 'TOWN' : nid.split('-')[0].toUpperCase();
    ctx.fillText(shortCode, sx, sy);

    if (state.layers.labels) {
      ctx.fillStyle = '#f1f5f9';
      ctx.font = 'bold 12px sans-serif';
      ctx.fillText(z.title, sx, sy + rad + 13);
      ctx.fillStyle = '#94a3b8';
      ctx.font = '10.5px sans-serif';
      const bossCount = z.enemies.filter(e => e.isBoss || e.isElite).length;
      ctx.fillText(`${z.enemies.length} foes${bossCount ? ` • ${bossCount} boss` : ''} • ${z.linkedQuestIds.length} quests`, sx, sy + rad + 27);
    }

    state.hitTargets.push({
      sx, sy, r: rad + 6,
      type: 'zoneNode',
      data: z,
      title: z.title,
      desc: `${z.w}×${z.h} tiles • ${z.enemies.length} enemies • Click to inspect or double-click to enter Zone Detail`,
    });
  }
}

function renderUnitsAndMarkers(units, shrines, waypoints, houses, regions, routes) {
  // Regions
  if (state.layers.regions && regions) {
    for (const r of regions) {
      const [sx1, sy1] = w2s(r.x1, r.y1);
      const [sx2, sy2] = w2s(r.x2, r.y2);
      ctx.save();
      ctx.strokeStyle = 'rgba(148,163,184,0.35)';
      ctx.setLineDash([5, 4]);
      ctx.lineWidth = 1.2;
      ctx.strokeRect(sx1, sy1, sx2 - sx1, sy2 - sy1);
      if (state.layers.labels && (sx2 - sx1) > 45) {
        ctx.fillStyle = 'rgba(226,232,240,0.65)';
        ctx.font = 'bold 11px sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText(r.name, sx1 + 5, sy1 + 13);
      }
      ctx.restore();
    }
  }

  // Buildings / Houses
  if (state.layers.buildings && houses) {
    for (const h of houses) {
      const [sx, sy] = w2s(h.x, h.y);
      const sz = Math.max(4, state.zoom * 2.2);
      ctx.save();
      ctx.fillStyle = h.owner === 1 ? '#7f1d1d' : '#334155';
      ctx.strokeStyle = h.owner === 1 ? '#f87171' : '#cbd5e1';
      ctx.lineWidth = 1.2;
      ctx.fillRect(sx - sz / 2, sy - sz / 2, sz, sz);
      ctx.strokeRect(sx - sz / 2, sy - sz / 2, sz, sz);
      ctx.restore();
      state.hitTargets.push({
        sx, sy, r: Math.max(6, sz / 2 + 2),
        type: 'building', data: h,
        title: h.owner === 1 ? 'Hostile Structure / Depot' : 'Allied Building / Fortification',
        desc: `Position: (${h.x}, ${h.y})${h.hp ? ` • HP: ${h.hp}` : ''}`,
      });
    }
  }

  // Shrines & Waypoints
  if (state.layers.shrines) {
    for (const s of (shrines || [])) {
      const [sx, sy] = w2s(s.x, s.y);
      ctx.save();
      ctx.fillStyle = '#38bdf8';
      ctx.strokeStyle = '#e0f2fe';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(sx, sy - 6); ctx.lineTo(sx + 5, sy); ctx.lineTo(sx, sy + 6); ctx.lineTo(sx - 5, sy);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.restore();
      state.hitTargets.push({
        sx, sy, r: 7, type: 'shrine', data: s,
        title: `${s.kind.toUpperCase()} Shrine`,
        desc: `Position: (${s.x}, ${s.y})`,
      });
    }
    for (const wp of (waypoints || [])) {
      const [sx, sy] = w2s(wp.x, wp.y);
      ctx.save();
      ctx.fillStyle = '#06b6d4';
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(sx, sy, 6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      if (state.layers.labels) {
        ctx.fillStyle = '#67e8f9';
        ctx.font = 'bold 10.5px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(`WP: ${wp.name}`, sx, sy - 10);
      }
      ctx.restore();
      state.hitTargets.push({
        sx, sy, r: 8, type: 'waypoint', data: wp,
        title: `Waypoint: ${wp.name}`,
        desc: `Position: (${wp.x}, ${wp.y})`,
      });
    }
  }

  // In-Map Quest Routes
  if (state.layers.mainQuest && routes) {
    for (const rt of routes) {
      const pts = rt.points || [];
      for (let i = 0; i < pts.length - 1; i++) {
        const [sx1, sy1] = w2s(pts[i].x, pts[i].y);
        const [sx2, sy2] = w2s(pts[i + 1].x, pts[i + 1].y);
        drawArrow(sx1, sy1, sx2, sy2, 'rgba(224,179,84,0.85)', 2.2, true, 12);
      }
      for (const p of pts) {
        const [sx, sy] = w2s(p.x, p.y);
        if (p.kind === 'trigger' && state.layers.labels) {
          ctx.fillStyle = '#fde68a';
          ctx.font = 'bold 10px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(`★ ${p.label}`, sx, sy - 8);
        }
      }
    }
  }

  // Units (Enemies, Bosses, Allies)
  for (const u of units) {
    if (u.team === 1) {
      const isBoss = u.isBoss || u.isElite;
      if (isBoss && !state.layers.bosses) continue;
      if (!isBoss && !state.layers.enemies) continue;
      const [sx, sy] = w2s(u.x, u.y);
      const r = isBoss ? 6.5 : 3.8;
      ctx.save();
      ctx.fillStyle = isBoss ? '#f97316' : (u.dormant ? '#991b1b' : '#ef4444');
      ctx.strokeStyle = isBoss ? '#fef08a' : '#450a0a';
      ctx.lineWidth = isBoss ? 2 : 1;
      ctx.beginPath(); ctx.arc(sx, sy, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      if (state.layers.labels && (isBoss || state.zoom >= 6.5)) {
        ctx.fillStyle = isBoss ? '#fed7aa' : '#fecaca';
        ctx.font = isBoss ? 'bold 11px sans-serif' : '10px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(u.name, sx, sy - r - 4);
      }
      ctx.restore();
      state.hitTargets.push({
        sx, sy, r: r + 3, type: 'unit', data: u,
        title: u.name,
        desc: `HP ${u.hp} • DMG ${u.dmgMin}-${u.dmgMax} (${u.elem}) • (${u.x}, ${u.y})${u.bossMods.length ? ' • ' + u.bossMods.join(', ') : ''}`,
      });
    } else if (state.layers.npcs) {
      if (u.dormant) continue;
      const [sx, sy] = w2s(u.x, u.y);
      const isHero = u.kind === 2;
      const r = isHero ? 6.5 : 5;
      ctx.save();
      ctx.fillStyle = isHero ? '#10b981' : '#22d3ee';
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(sx, sy, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      if (state.layers.labels) {
        ctx.fillStyle = isHero ? '#a7f3d0' : '#a5f3fc';
        ctx.font = 'bold 10.5px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(u.name, sx, sy - r - 4);
      }
      ctx.restore();
      state.hitTargets.push({
        sx, sy, r: r + 3, type: 'unit', data: u,
        title: u.name,
        desc: `Allied/Player • (${u.x}, ${u.y})`,
      });
    }
  }
}

function renderWorldMap() {
  state.hitTargets = [];
  const w = DATA.act1World;
  const tCanvas = decodeTerrainCanvas('act1-world', w.w, w.h, w.terrainRle);
  const [sx, sy] = w2s(0, 0);
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(tCanvas, sx, sy, w.w * state.zoom, w.h * state.zoom);
  ctx.restore();

  // Zone outlines + doors
  for (const z of w.zones) {
    const [zx, zy] = w2s(z.x, z.y);
    ctx.save();
    ctx.strokeStyle = 'rgba(224,179,84,0.5)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(zx, zy, z.w * state.zoom, z.h * state.zoom);
    if (state.layers.labels) {
      ctx.fillStyle = '#e0b354';
      ctx.font = 'bold 11px sans-serif';
      ctx.fillText(z.name, zx + 4, zy + 13);
    }
    ctx.restore();
  }

  renderUnitsAndMarkers([...w.enemies, ...w.allies], w.shrines, w.waypoints, w.houses, null, null);
}

function renderZoneDetail() {
  state.hitTargets = [];
  const z = DATA.zones[state.activeZoneId];
  const tCanvas = decodeTerrainCanvas(z.id, z.w, z.h, z.terrainRle);
  const [sx, sy] = w2s(0, 0);
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(tCanvas, sx, sy, z.w * state.zoom, z.h * state.zoom);
  ctx.strokeStyle = '#e0b354';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(sx, sy, z.w * state.zoom, z.h * state.zoom);
  ctx.restore();

  renderUnitsAndMarkers([...z.enemies, ...z.allies], z.shrines, z.waypoints, z.houses, z.regions, z.questRoutes);

  // Town NPCs (e.g. Thornwick Market)
  if (state.layers.npcs && z.townNpcs) {
    for (const npc of z.townNpcs) {
      const [nx, ny] = w2s(npc.x, npc.y);
      ctx.save();
      ctx.fillStyle = '#22d3ee';
      ctx.strokeStyle = '#083344';
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(nx, ny, 5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      if (state.layers.labels) {
        ctx.fillStyle = '#cffafe';
        ctx.font = 'bold 10.5px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(npc.name, nx, ny - 8);
      }
      ctx.restore();
      state.hitTargets.push({
        sx: nx, sy: ny, r: 8, type: 'townNpc', data: npc,
        title: npc.name,
        desc: npc.line || `Town NPC at (${npc.x}, ${npc.y})`,
      });
    }
  }
}

function render() {
  const rect = viewport.getBoundingClientRect();
  ctx.clearRect(0, 0, rect.width, rect.height);
  if (state.mode === 'campaign') renderCampaignMap(rect.width, rect.height);
  else if (state.mode === 'world') renderWorldMap();
  else renderZoneDetail();
}

function renderKpis() {
  const m = DATA.meta;
  document.getElementById('kpiStrip').innerHTML = `
    <div class="kpi"><b>${m.zoneCount}</b> Zones</div>
    <div class="kpi"><b>${m.totalEnemies}</b> Enemies</div>
    <div class="kpi"><b>${m.totalBosses}</b> Bosses/Elites</div>
    <div class="kpi"><b>${m.totalNpcs}</b> NPCs</div>
    <div class="kpi"><b>${m.totalSideQuests}</b> Side Quests</div>
  `;
}

function renderLeftList() {
  const list = document.getElementById('leftList');
  const q = state.search.trim().toLowerCase();
  if (!q) {
    document.getElementById('leftListTitle').textContent = `Act I Zones (${DATA.zoneOrder.length})`;
    document.getElementById('searchCount').textContent = '';
    list.innerHTML = DATA.zoneOrder.map(nid => {
      const z = DATA.zones[nid];
      const bosses = z.enemies.filter(e => e.isBoss || e.isElite).length;
      return `
        <div class="zone-item ${state.activeZoneId === nid ? 'active' : ''}" onclick="selectZone('${nid}')">
          <div class="zone-item-head">
            <span>${z.title}</span>
            <span class="badge ${z.kind === 'town' ? 'badge-town' : 'badge-mission'}">${z.kind}</span>
          </div>
          <div class="zone-item-sub">
            <span>${z.w}×${z.h}</span>
            <span>${z.enemies.length} foes</span>
            ${bosses ? `<span style="color:#fca5a5">${bosses} boss</span>` : ''}
            <span>${z.linkedQuestIds.length} quests</span>
          </div>
        </div>
      `;
    }).join('');
    return;
  }

  // Search results across zones, enemies, NPCs, quests
  const results = [];
  for (const nid of DATA.zoneOrder) {
    const z = DATA.zones[nid];
    if (z.title.toLowerCase().includes(q) || nid.toLowerCase().includes(q)) {
      results.push({ type: 'Zone', title: z.title, sub: `${z.w}×${z.h} • ${z.enemies.length} foes`, zoneId: nid });
    }
    for (const es of z.enemySummary) {
      if (es.name.toLowerCase().includes(q)) {
        results.push({ type: es.isBoss ? 'Boss' : 'Enemy', title: `${es.name} (×${es.count})`, sub: `In ${z.title} • HP ${es.hp}`, zoneId: nid });
      }
    }
  }
  for (const npc of [...DATA.thornwickNpcs, ...DATA.fieldNpcs]) {
    if (npc.name.toLowerCase().includes(q) || (npc.role || '').toLowerCase().includes(q)) {
      results.push({ type: 'NPC', title: npc.name, sub: `${npc.role} • ${npc.town || 'Field'}`, zoneId: npc.town || 'm01-blood-at-the-ford' });
    }
  }
  for (const sq of DATA.sideQuests) {
    if (sq.title.toLowerCase().includes(q) || sq.id.toLowerCase().includes(q)) {
      results.push({ type: 'Quest', title: sq.title, sub: `${sq.id} • Giver: ${sq.giver}`, questId: sq.id });
    }
  }

  document.getElementById('leftListTitle').textContent = 'Search Results';
  document.getElementById('searchCount').textContent = `${results.length} matches`;
  list.innerHTML = results.slice(0, 80).map((r, i) => `
    <div class="zone-item" onclick="handleSearchClick(${i})" data-idx="${i}">
      <div class="zone-item-head">
        <span>${r.title}</span>
        <span class="badge ${r.type === 'Boss' ? 'badge-boss' : 'badge-mission'}">${r.type}</span>
      </div>
      <div class="zone-item-sub"><span>${r.sub}</span></div>
    </div>
  `).join('');
  window._searchResults = results;
}

window.handleSearchClick = function(i) {
  const r = window._searchResults[i];
  if (!r) return;
  if (r.zoneId && DATA.zones[r.zoneId]) {
    setMode('zone', r.zoneId);
  } else if (r.questId) {
    const sq = DATA.sideQuests.find(x => x.id === r.questId);
    if (sq) {
      state.selectedEntity = { type: 'quest', data: sq };
      renderInspector();
    }
  }
};

window.selectZone = function(nid) {
  state.activeZoneId = nid;
  state.selectedEntity = null;
  if (state.mode === 'zone') setMode('zone', nid);
  else {
    renderLeftList();
    renderInspector();
    render();
  }
};

function renderInspector() {
  const el = document.getElementById('inspector');
  const z = DATA.zones[state.activeZoneId];
  let html = '';

  if (state.selectedEntity) {
    const se = state.selectedEntity;
    html += `<div class="card" style="border-color:var(--gold);">
      <h3>Selected: ${se.title || se.data.title || se.data.name}</h3>
      <p>${se.desc || se.data.briefing || ''}</p>
      ${se.data && se.data.steps ? se.data.steps.map((s, i) => `<div class="stat-row"><span>${i+1}. ${s.kind}</span><span style="color:var(--gold)">${s.target}</span></div>`).join('') : ''}
    </div>`;
  }

  html += `
    <div class="card">
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">
        <h3 style="margin:0;">${z.title}</h3>
        <button class="btn" style="padding:3px 8px; font-size:11px;" onclick="setMode('zone','${z.id}')">Open Map</button>
      </div>
      <p>${z.briefing}</p>
      ${z.lore ? `<p style="margin-top:6px; color:var(--muted); font-style:italic;">"${z.lore}"</p>` : ''}
    </div>
  `;

  if (z.objectives.length) {
    html += `<div class="card"><h3>Objectives</h3>` +
      z.objectives.map(o => `<div class="stat-row"><span>• ${o.text}</span></div>`).join('') +
      `</div>`;
  }

  if (z.enemySummary.length) {
    html += `<div class="card"><h3>Enemies (${z.enemies.length})</h3>` +
      z.enemySummary.map(e => `
        <div class="stat-row">
          <span style="color:${e.isBoss ? '#fca5a5' : 'var(--text)'}; font-weight:${e.isBoss ? '700' : '400'}">${e.name} ×${e.count}</span>
          <span style="color:var(--muted)">HP ${e.hp} • ${e.dmg}</span>
        </div>
      `).join('') + `</div>`;
  }

  const zoneQuests = DATA.sideQuests.filter(q => z.linkedQuestIds.includes(q.id));
  if (zoneQuests.length || z.questSpecs.length) {
    html += `<div class="card"><h3>Quests (${zoneQuests.length + z.questSpecs.length})</h3>`;
    for (const q of zoneQuests) {
      html += `<div class="quest-card">
        <h4>${q.title}</h4>
        <small>Giver: ${q.giver} • ${q.steps ? q.steps.length + ' steps' : ''}</small>
        ${q.twist ? `<small style="color:#fde68a;">${q.twist}</small>` : ''}
      </div>`;
    }
    for (const s of z.questSpecs) {
      html += `<div class="quest-card" style="border-color:var(--emerald);">
        <h4>Spec: ${s.id} (+${s.reward_bonus}% bonus)</h4>
        <small>${s.objectives.map(o => `${o.type}: ${JSON.stringify(o.args)}`).join(', ')}</small>
      </div>`;
    }
    html += `</div>`;
  }

  if (z.fieldNpcs.length || (z.townNpcs && z.townNpcs.length)) {
    html += `<div class="card"><h3>NPCs</h3>`;
    for (const n of z.fieldNpcs) {
      html += `<div class="stat-row"><span><b>${n.name}</b> (${n.role})</span></div>`;
    }
    for (const n of (z.townNpcs || [])) {
      html += `<div class="stat-row"><span><b>${n.name}</b></span><span style="color:var(--muted)">(${n.x},${n.y})</span></div>`;
    }
    html += `</div>`;
  }

  if (z.regions.length) {
    html += `<div class="card"><h3>Regions (${z.regions.length})</h3>` +
      z.regions.map(r => `<span class="pill">${r.name}</span>`).join('') +
      `</div>`;
  }

  el.innerHTML = html;
}

window.exportPng = function() {
  const link = document.createElement('a');
  link.download = `act1-digital-map-${state.mode}-${state.activeZoneId}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
};

// Events
canvas.addEventListener('mousedown', (e) => {
  state.dragging = true;
  state.dragMoved = false;
  state.lastMx = e.clientX;
  state.lastMy = e.clientY;
});

window.addEventListener('mousemove', (e) => {
  if (state.dragging) {
    const dx = e.clientX - state.lastMx;
    const dy = e.clientY - state.lastMy;
    if (Math.hypot(dx, dy) > 3) state.dragMoved = true;
    state.camX -= dx / state.zoom;
    state.camY -= dy / state.zoom;
    state.lastMx = e.clientX;
    state.lastMy = e.clientY;
    render();
    return;
  }

  const rect = canvas.getBoundingClientRect();
  const mx = e.clientX - rect.left;
  const my = e.clientY - rect.top;
  if (mx < 0 || my < 0 || mx > rect.width || my > rect.height) {
    tooltip.style.display = 'none';
    return;
  }

  let best = null;
  let bestD = Infinity;
  for (const t of state.hitTargets) {
    const d = Math.hypot(mx - t.sx, my - t.sy);
    if (d <= t.r && d < bestD) { best = t; bestD = d; }
  }
  state.hoverItem = best;
  if (best) {
    tooltip.style.display = 'block';
    tooltip.style.left = Math.min(rect.width - 290, mx + 14) + 'px';
    tooltip.style.top = Math.min(rect.height - 90, my + 14) + 'px';
    tooltip.innerHTML = `<h4>${best.title}</h4><p>${best.desc}</p>`;
    canvas.style.cursor = 'pointer';
  } else {
    tooltip.style.display = 'none';
    canvas.style.cursor = 'grab';
  }
});

window.addEventListener('mouseup', () => {
  if (state.dragging && !state.dragMoved && state.hoverItem) {
    const h = state.hoverItem;
    if (h.type === 'zoneNode') {
      selectZone(h.data.id);
    } else {
      state.selectedEntity = h;
      renderInspector();
    }
  }
  state.dragging = false;
});

canvas.addEventListener('dblclick', () => {
  if (state.hoverItem && state.hoverItem.type === 'zoneNode') {
    setMode('zone', state.hoverItem.data.id);
  }
});

canvas.addEventListener('wheel', (e) => {
  e.preventDefault();
  const rect = canvas.getBoundingClientRect();
  zoomBy(e.deltaY < 0 ? 1.15 : 0.87, e.clientX - rect.left, e.clientY - rect.top);
}, { passive: false });

document.querySelectorAll('input[data-layer]').forEach(chk => {
  chk.addEventListener('change', (e) => {
    state.layers[e.target.dataset.layer] = e.target.checked;
    render();
  });
});

document.getElementById('searchInput').addEventListener('input', (e) => {
  state.search = e.target.value;
  renderLeftList();
});

window.addEventListener('keydown', (e) => {
  if (document.activeElement === document.getElementById('searchInput')) {
    if (e.key === 'Escape') document.getElementById('searchInput').blur();
    return;
  }
  if (e.key === '/') { e.preventDefault(); document.getElementById('searchInput').focus(); }
  else if (e.key === '=' || e.key === '+') zoomBy(1.25);
  else if (e.key === '-') zoomBy(0.8);
  else if (e.key === '0') fitView();
  else if (e.key === 'Escape' && state.mode === 'zone') setMode('campaign');
});

window.addEventListener('resize', resizeCanvas);

renderKpis();
renderLeftList();
renderInspector();
resizeCanvas();
fitView();
</script>
</body>
</html>
"""


def main() -> None:
    dataset = build_dataset()
    data_json = json.dumps(dataset, ensure_ascii=False, separators=(",", ":"))
    html = HTML_TEMPLATE.replace("__ACT1_DATA_JSON__", data_json)
    OUT_HTML.parent.mkdir(parents=True, exist_ok=True)
    with open(OUT_HTML, "w", encoding="utf-8") as f:
        f.write(html)
    m = dataset["meta"]
    print(f"Generated: {OUT_HTML}")
    print(
        f"Summary: zones={m['zoneCount']} (missions={m['missionCount']}, towns={m['townCount']}), "
        f"enemies={m['totalEnemies']}, bosses/elites={m['totalBosses']}, "
        f"npcs={m['totalNpcs']}, sideQuests={m['totalSideQuests']}, questSpecs={m['totalQuestSpecs']}, "
        f"worldEnemies={m['worldEnemies']}"
    )


if __name__ == "__main__":
    main()
