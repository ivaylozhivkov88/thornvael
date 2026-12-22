import type { MapDoc, ZoneExitDef } from "./mapdoc";
import {
  actOf,
  nodeForZone,
  nodeOf,
  townNodeForAct,
  type Campaign,
  type CampaignNode,
} from "./campaign";
import { type CampaignRecord } from "./flow";

/**
 * Ensures that a mission map has connected world exits to neighboring zones
 * (town gate, backward road, forward road) based on campaign progression.
 */
export function ensureConnectedWorldExits(
  doc: MapDoc,
  campaign: Campaign | null,
  campaignId: string | null,
): ZoneExitDef[] {
  if (doc.exits && doc.exits.length > 0) {
    return doc.exits;
  }

  const exits: ZoneExitDef[] = [];
  if (!campaign || !campaignId) return exits;

  try {
    const currentNode = nodeOf(campaign, campaignId);

    // A stitched act world already authors the roads as zone doors on one page. The
    // synthetic edge exits below would land outside every zone (m02 spans x 188..350
    // of an 844-wide map), so the hero could never walk to them. Use the doors.
    const doorExits = stitchedDoorExits(doc, campaign, actOf(currentNode));
    if (doorExits.length > 0) return doorExits;

    const act = actOf(currentNode);
    const townNode = townNodeForAct(campaign, act);
    const w = doc.w;
    const h = doc.h;

    if (currentNode.kind === "town") {
      // In Town Hub: exit gate leading out to the first wilderness mission of the Act
      const firstMission = campaign.nodes.find(
        (n) =>
          actOf(n) === act &&
          n.kind === "mission" &&
          n.unlocksOnVictory.length > 0,
      );
      if (firstMission) {
        exits.push({
          x: Math.min(w - 2, Math.round(w * 0.9)),
          y: Math.round(h * 0.5),
          targetMap: firstMission.map,
          targetX: 4,
          targetY: Math.round(h * 0.5),
          label: `Wilderness Gate: ${firstMission.title}`,
          kind: "gate",
        });
      }
    } else {
      // In Wilderness Mission:
      // 1. Backward exit: return to Town or previous mission
      exits.push({
        x: 2,
        y: Math.round(h * 0.5),
        targetMap: townNode.map,
        targetX: Math.round(w * 0.5),
        targetY: Math.round(h * 0.5),
        label: `Road to ${townNode.title}`,
        kind: "road",
      });

      // 2. Forward exits: connect to next unlocked nodes in campaign
      for (const nextId of currentNode.unlocksOnVictory) {
        const nextNode = campaign.nodes.find((n) => n.id === nextId);
        if (nextNode && nextNode.kind === "mission") {
          exits.push({
            x: w - 3,
            y: Math.round(h * 0.5),
            targetMap: nextNode.map,
            targetX: 3,
            targetY: Math.round(h * 0.5),
            label: `Path to ${nextNode.title}`,
            kind: "road",
          });
          break; // First primary forward path
        }
      }
    }
  } catch {
    // If lookup fails, return empty
  }

  return exits;
}

/**
 * The exits a page really has. An authored list wins, but an empty one must not
 * shadow the doors: `act1-world` ships `exits: []` because its roads are authored
 * as zone doors, and `doc.exits ?? helper` silently used that empty array (A-06:
 * m02 had no walkable way forward even though the m02 -> m03 door existed).
 */
export function activeWorldExits(
  doc: MapDoc,
  campaign: Campaign | null,
  campaignId: string | null,
): ZoneExitDef[] {
  if (doc.exits && doc.exits.length > 0) return doc.exits;
  return ensureConnectedWorldExits(doc, campaign, campaignId);
}

/**
 * The next tile a Navigate order should walk to on a stitched act world. Inside one zone
 * (or on maps without zones) that is the target itself. When the target lies in another
 * zone it is the first authored door on the shortest zone-door route from the hero's zone
 * to the target's zone: walking into that door triggers the zone transition, and the
 * caller asks again from the arrival tile. Returns null when no door route exists.
 */
export interface ZoneNavLeg {
  x: number;
  y: number;
  /** True when (x, y) is a zone door rather than the final target. */
  door: boolean;
  /** Zone the door leads into when `door` is true. */
  via?: string;
}

const tileInZoneRect = (
  zone: { x: number; y: number; w: number; h: number },
  x: number,
  y: number,
): boolean => x >= zone.x && x < zone.x + zone.w && y >= zone.y && y < zone.y + zone.h;

export function nextZoneNavLeg(
  doc: MapDoc,
  heroX: number,
  heroY: number,
  tx: number,
  ty: number,
): ZoneNavLeg | null {
  const zones = doc.zones ?? [];
  if (zones.length < 2) return { x: tx, y: ty, door: false };
  const hx = Math.floor(heroX);
  const hy = Math.floor(heroY);
  const gx = Math.floor(tx);
  const gy = Math.floor(ty);
  const from = zones.find((z) => tileInZoneRect(z, hx, hy));
  const to = zones.find((z) => tileInZoneRect(z, gx, gy));
  if (!from || !to || from.id === to.id) return { x: tx, y: ty, door: false };
  const byId = new Map(zones.map((z) => [z.id, z]));
  const prev = new Map<string, { from: string; x: number; y: number }>();
  const seen = new Set<string>([from.id]);
  const queue = [from.id];
  for (let head = 0; head < queue.length; head++) {
    const id = queue[head];
    if (id === to.id) break;
    const zone = byId.get(id);
    for (const door of zone?.doors ?? []) {
      if (!byId.has(door.to) || seen.has(door.to)) continue;
      seen.add(door.to);
      prev.set(door.to, { from: id, x: door.x, y: door.y });
      queue.push(door.to);
    }
  }
  if (!prev.has(to.id)) return null;
  let cur = to.id;
  let hop = prev.get(cur)!;
  while (hop.from !== from.id) {
    cur = hop.from;
    hop = prev.get(cur)!;
  }
  return { x: hop.x, y: hop.y, door: true, via: cur };
}

/**
 * Roads of a stitched act world: every authored zone door becomes an exit at its own
 * tile, targeting the neighbouring zone's campaign node. Arrival is the reciprocal door
 * (the hero stands where the road meets the next zone); `main.ts` keeps exits asleep
 * until the hero steps off that arrival tile, so walking through does not bounce back.
 */
function stitchedDoorExits(
  doc: MapDoc,
  campaign: Campaign,
  act: 1 | 2 | 3 | 4,
): ZoneExitDef[] {
  const zones = doc.zones ?? [];
  if (!zones.some((zone) => (zone.doors?.length ?? 0) > 0)) return [];
  const byId = new Map(zones.map((zone) => [zone.id, zone]));
  const town = townNodeForAct(campaign, act);
  const out: ZoneExitDef[] = [];
  for (const zone of zones) {
    for (const door of zone.doors ?? []) {
      const target = byId.get(door.to);
      if (!target) continue;
      const node = target.group === 0 ? town : nodeForZone(campaign, target.id);
      const back = (target.doors ?? []).find((d) => d.to === zone.id);
      out.push({
        x: door.x,
        y: door.y,
        targetMap: node?.id ?? door.to,
        targetX: back ? back.x : target.x + Math.floor(target.w / 2),
        targetY: back ? back.y : target.y + Math.floor(target.h / 2),
        label: `Road to ${target.name ?? door.to}`,
        kind: "road",
      });
    }
  }
  return out;
}

export interface WorldWaypointOption {
  id: string;
  name: string;
  x: number;
  y: number;
  activated?: boolean;
}

export interface WaypointTravelCtx {
  campaign: Campaign;
  rec: CampaignRecord;
  currentAct: 1 | 2 | 3 | 4;
  currentNodeId: string;
  worldWaypoints?: readonly WorldWaypointOption[];
  onTeleport?: (wp: WorldWaypointOption) => void;
  onTravel: (targetNode: CampaignNode) => void;
  onClose: () => void;
}

export class WaypointTravelModal {
  private readonly root: HTMLElement | null;

  constructor(rootEl?: HTMLElement) {
    if (typeof document === "undefined") {
      this.root = rootEl ?? null;
      return;
    }
    let el = rootEl ?? document.getElementById("waypoint-modal");
    if (!el) {
      el = document.createElement("div");
      el.id = "waypoint-modal";
      document.body.append(el);
    }
    this.root = el;
    this.root.className = "waypoint-modal-backdrop";
    this.root.hidden = true;
  }

  get isOpen(): boolean {
    return this.root ? !this.root.hidden : false;
  }

  open(ctx: WaypointTravelCtx): void {
    if (!this.root || typeof document === "undefined") {
      // In headless test mode without DOM, immediately invoke travel or close
      return;
    }
    this.root.replaceChildren();
    this.root.hidden = false;

    const modal = document.createElement("div");
    modal.className = "waypoint-modal-dialog gothic-modal";

    // Header
    const head = document.createElement("div");
    head.className = "waypoint-modal-head";

    const title = document.createElement("h3");
    title.className = "waypoint-modal-title";
    title.textContent = "🗿 Waypoint Network";

    const closeBtn = document.createElement("button");
    closeBtn.type = "button";
    closeBtn.className = "waypoint-close-btn";
    closeBtn.textContent = "✕";
    closeBtn.onclick = () => this.close(ctx.onClose);

    head.append(title, closeBtn);

    const desc = document.createElement("p");
    desc.className = "waypoint-modal-desc";
    desc.textContent =
      "Select an unlocked Waypoint to warp your company across Act " +
      ctx.currentAct +
      ":";

    // Waypoint List
    const list = document.createElement("div");
    list.className = "waypoint-list";

    const unlockedWpSet = new Set(ctx.rec.progress.waypoints ?? []);

    if (ctx.worldWaypoints && ctx.worldWaypoints.length > 0 && ctx.onTeleport) {
      for (const wp of ctx.worldWaypoints) {
        const isTown =
          wp.id === "wp-town" || wp.name.toLowerCase().includes("thornwick");
        const isUnlocked =
          isTown || Boolean(wp.activated) || unlockedWpSet.has(wp.id);
        if (!isUnlocked) continue;

        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `waypoint-btn ${isTown ? "town" : ""}`;

        const icon = document.createElement("span");
        icon.className = "waypoint-btn-icon";
        icon.textContent = isTown ? "🏰" : "🗿";

        const labelBox = document.createElement("div");
        labelBox.className = "waypoint-btn-info";

        const name = document.createElement("strong");
        name.textContent = `${wp.name}${isTown ? " (Town Hub)" : ""}`;

        const status = document.createElement("small");
        status.textContent = `⚡ Fast-Travel (${wp.x}, ${wp.y})`;

        labelBox.append(name, status);
        btn.append(icon, labelBox);

        btn.onclick = () => {
          this.close(ctx.onClose);
          ctx.onTeleport!(wp);
        };
        list.append(btn);
      }
      // The campaign continues along the same world, so the unlocked town and missions
      // are travel targets too. Without them the only way forward after a town return
      // would be walking the whole stitched map again.
      for (const node of ctx.campaign.nodes) {
        if (actOf(node) !== ctx.currentAct) continue;
        if (
          node.kind !== "town" &&
          !ctx.rec.progress.unlocked.includes(node.id)
        )
          continue;
        if (node.id === ctx.currentNodeId) continue;

        const isTown = node.kind === "town";
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `waypoint-btn mission ${isTown ? "town" : ""}`;

        const icon = document.createElement("span");
        icon.className = "waypoint-btn-icon";
        icon.textContent = isTown ? "🏰" : "🗺️";

        const labelBox = document.createElement("div");
        labelBox.className = "waypoint-btn-info";

        const name = document.createElement("strong");
        name.textContent = `${node.title}${isTown ? " (Town Hub)" : ""}`;

        const status = document.createElement("small");
        status.textContent = isTown
          ? "⚡ Travel to town"
          : "⚡ Travel to mission";

        labelBox.append(name, status);
        btn.append(icon, labelBox);

        btn.onclick = () => {
          this.close(ctx.onClose);
          ctx.onTravel(node);
        };
        list.append(btn);
      }
      modal.append(head, desc, list);
      this.root.append(modal);
      return;
    }

    // Always include the Town Hub of current Act
    const townNode = townNodeForAct(ctx.campaign, ctx.currentAct);
    unlockedWpSet.add(townNode.id);

    // Collect all campaign nodes of the current Act that are towns or unlocked waypoints
    const actNodes = ctx.campaign.nodes.filter(
      (n) =>
        actOf(n) === ctx.currentAct &&
        (n.kind === "town" || unlockedWpSet.has(n.id)),
    );

    for (const node of actNodes) {
      const isCurrent = node.id === ctx.currentNodeId;
      const isTown = node.kind === "town";

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `waypoint-btn ${isCurrent ? "current" : ""} ${isTown ? "town" : ""}`;
      btn.disabled = isCurrent;

      const icon = document.createElement("span");
      icon.className = "waypoint-btn-icon";
      icon.textContent = isTown ? "🏰" : "🗿";

      const labelBox = document.createElement("div");
      labelBox.className = "waypoint-btn-info";

      const name = document.createElement("strong");
      name.textContent = `${node.title}${isTown ? " (Town Hub)" : ""}`;

      const status = document.createElement("small");
      status.textContent = isCurrent ? "● You are here" : "⚡ Click to Warp";

      labelBox.append(name, status);
      btn.append(icon, labelBox);

      btn.onclick = () => {
        this.close(ctx.onClose);
        ctx.onTravel(node);
      };

      list.append(btn);
    }

    modal.append(head, desc, list);
    this.root.append(modal);
  }

  close(onClose?: () => void): void {
    if (this.root) {
      this.root.hidden = true;
      this.root.replaceChildren();
    }
    if (onClose) onClose();
  }
}
