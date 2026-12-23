import { ACT1_CLEARED_FLAG, actOf, nodeForZone, nodeOf, resolvedMissionNode, townNodeForAct, townSeed, type Campaign, type CampaignNode } from './campaign';
import { writeRecord } from './campaignstore';
import { extractCarryover } from './carryover';
import { ascendCharacterToNewGamePlus, type Character } from './characters';
import { WaypointTravelModal } from './connected-world';
import { afterMission, afterTown, nodeUrl, saveAndExitRecord, type CampaignRecord } from './flow';
import type { LoadedMission } from './mapdoc';
import { AUTO, deleteSave } from './savedb';
import type { ZoneExitDef } from './sim/script';
import { FP, type Sim } from './sim/sim';
import { spawnTileForNode } from './world-zones';
import { endingForCompletedNode } from './story';
import { S } from './strings';
import { takeItem } from './sim/hero';
import { itemId } from './sim/items';
import { keybindManager } from './keybinds';

export interface CampaignLifecycleContext {
  getSim: () => Sim;
  getOutcome: () => 'win' | 'lose' | null;
  getCampaign: () => Campaign | null;
  getCampaignId: () => string | null;
  getCrec: () => CampaignRecord | null;
  setCrec: (next: CampaignRecord) => void;
  getActiveChar: () => Character | null;
  getLoadedMission: () => LoadedMission | null;
  getMissionName: () => string | null;
  getIsTownNode: () => boolean;
  getSlots: () => number[];
  alive: (id: number) => boolean;
  army: () => [number, number];
  setUserPause: (paused: boolean) => void;
  centerCamera?: (tx: number, ty: number) => void;
  /** Keep the arrival door asleep until the hero steps off it after an in-world warp. */
  armZoneExit?: (tx: number, ty: number) => void;
  toast: (msg: string) => void;
  playSfx: (name: string, priority: number) => void;
  closeAllOverlays: () => void;
  closeTownUi: () => void;
  persistChar: (finished: boolean, clearedDifficulty?: number) => Promise<boolean>;
  saveRecord?: (rec: CampaignRecord) => Promise<unknown>;
  suppressAutosave?: () => void;
  /** Current hero's autosave slot id (per-hero `auto:<id>`, RDY8). Defaults to legacy auto. */
  autoSlot?: () => string;
}

export interface CampaignLifecycleController {
  withCharParam: (url: string) => string;
  castTownPortal: () => Promise<void>;
  returnThroughTownPortal: () => Promise<void>;
  triggerWaypointTravel: () => void;
  transitionToZone: (exit: ZoneExitDef) => Promise<void>;
  saveAndExit: () => Promise<void>;
  endNode: (win: boolean, text: string, dest?: 'town' | 'map') => Promise<void>;
  toMap: () => Promise<void>;
}

export function createCampaignLifecycle(ctx: CampaignLifecycleContext): CampaignLifecycleController {
  const waypointModal = new WaypointTravelModal();
  let isTransitioning = false;
  const persistRecord = (r: CampaignRecord): Promise<unknown> => (ctx.saveRecord ? ctx.saveRecord(r) : writeRecord(r));
  const currentAuto = (): string => ctx.autoSlot?.() ?? AUTO;

  const withCharParam = (url: string): string => {
    const activeChar = ctx.getActiveChar();
    return activeChar && !url.includes('char=')
      ? `${url}${url.includes('?') ? '&' : '?'}char=${encodeURIComponent(activeChar.id)}`
      : url;
  };

  /** Set query parameters in place (never appends a duplicate spawnX/spawnY/resume pair). */
  const withQuery = (url: string, extra: Record<string, string | number>): string => {
    const [path, query = ''] = url.split('?');
    const sp = new URLSearchParams(query);
    for (const [k, v] of Object.entries(extra)) sp.set(k, String(v));
    return `${path}?${sp.toString()}`;
  };

  /** A node plays in the page's already-loaded stitched world when both belong to the same act. */
  const sameWorldNode = (node: CampaignNode): boolean => {
    const campaign = ctx.getCampaign();
    const doc = ctx.getLoadedMission()?.doc;
    const currentId = ctx.getCampaignId();
    if (!campaign || !currentId || !doc?.zones || doc.zones.length < 2) return false;
    try {
      return actOf(nodeOf(campaign, currentId)) === actOf(node);
    } catch {
      return false;
    }
  };

  /** Keep the address bar in sync after an in-world travel so a manual refresh lands in the same node. */
  const syncNodeUrl = (node: CampaignNode): void => {
    if (typeof location === 'undefined' || typeof history === 'undefined') return;
    try {
      const u = new URL(location.href);
      u.searchParams.set('campaign', node.id);
      u.searchParams.delete('spawnX');
      u.searchParams.delete('spawnY');
      u.searchParams.delete('resume');
      u.searchParams.delete('tpReturn');
      history.replaceState(history.state, '', u.toString());
    } catch {
      /* history unavailable */
    }
  };

  /** Move the hero and the whole company to a tile of the open map, with no page reload. */
  const warpHeroTo = (tx: number, ty: number): void => {
    const sim = ctx.getSim();
    if (!sim.hero || !ctx.alive(sim.hero.id)) return;
    const hid = sim.hero.id;
    sim.place(hid, tx, ty);
    let placed = 0;
    for (let u = 0; u < sim.count; u++) {
      if (u === hid || sim.team[u] !== 0 || sim.hidden[u] || sim.cb.hp[u] <= 0) continue;
      const a = (placed * 2.4) % (Math.PI * 2);
      sim.place(u, tx + Math.cos(a) * 1.4, ty + Math.sin(a) * 1.4);
      placed++;
    }
    sim.updateFog();
    ctx.centerCamera?.(tx, ty);
    ctx.armZoneExit?.(tx, ty);
    ctx.closeTownUi?.();
  };

  const _enterNodeInWorld = (campaign: Campaign, crec: CampaignRecord, target: CampaignNode): void => {
    void campaign;
    void crec;
    void target;
  };

  async function returnThroughTownPortal(): Promise<void> {
    const campaign = ctx.getCampaign();
    const crec = ctx.getCrec();
    if (!campaign || !crec || !crec.progress.townPortal) return;
    const tp = crec.progress.townPortal;
    crec.progress.townPortal = null;
    ctx.toast('🌀 Returning through the Town Portal to the wilderness...');
    ctx.playSfx('cast_water', 5);

    const sim = ctx.getSim();
    const targetNode = nodeOf(campaign, tp.zoneNodeId);
    const carry = sim.hero
      ? extractCarryover(sim, crec.progress, townSeed(1, crec.progress.townVisits + 1), ctx.getSlots())
      : null;
    crec.progress.node = targetNode.id;
    crec.carry = carry;
    if (sameWorldNode(targetNode)) {
      // Same stitched act world: step back into the wilds where the portal was cast, no reload.
      await persistRecord(crec);
      syncNodeUrl(targetNode);
      warpHeroTo(tp.x, tp.y);
      return;
    }
    ctx.suppressAutosave?.();
    await persistRecord(crec);
    await deleteSave(currentAuto()).catch(() => undefined);
    const backUrl = withQuery(withCharParam(nodeUrl(targetNode)), {
      spawnX: tp.x,
      spawnY: tp.y,
      resume: 1,
      session: crec.progress.sessionSeed ?? 1234567,
    });
    location.assign(backUrl);
  }

  async function castTownPortal(): Promise<void> {
    if (ctx.getOutcome()) return;
    const sim = ctx.getSim();
    if (!sim.hero || !ctx.alive(sim.hero.id)) {
      ctx.toast(S.hero.noHero);
      return;
    }
    const crec = ctx.getCrec();
    // The main page's isTownNode flag only reflects the initial URL node; in a stitched act world the
    // hero warps between town and field in place, so read the current node from the campaign record.
    let inTown = ctx.getIsTownNode();
    const campaignNow = ctx.getCampaign();
    const currentNodeId = crec?.progress.node ?? ctx.getCampaignId();
    if (campaignNow && currentNodeId) {
      try {
        inTown = nodeOf(campaignNow, currentNodeId).kind === 'town';
      } catch {
        /* keep the page flag */
      }
    }
    if (inTown) {
      if (crec?.progress.townPortal) {
        await returnThroughTownPortal();
        return;
      }
      ctx.toast('No active Town Portal to return through.');
      return;
    }
    const tpScrollId = itemId('Scroll of Town Portal');
    const hasScroll = tpScrollId >= 0 && sim.hero.inv.some((s) => s.item === tpScrollId && s.n > 0);
    if (!hasScroll) {
      ctx.toast('A Scroll of Town Portal is required!');
      return;
    }
    takeItem(sim.hero, tpScrollId);
    ctx.toast('🌀 A blue Town Portal to town has opened!');
    ctx.playSfx('cast_water', 5);

    const campaign = ctx.getCampaign();
    // In a stitched act world the page campaignId is fixed at load time; the record's current node
    // is where the hero actually stands (waypoint travel updates it in place).
    const zoneNodeId = crec?.progress.node ?? ctx.getCampaignId();
    if (campaign && crec && zoneNodeId) {
      const hx = Math.floor(sim.x[sim.hero.id] / FP);
      const hy = Math.floor(sim.y[sim.hero.id] / FP);
      const loadedMission = ctx.getLoadedMission();
      crec.progress.townPortal = {
        zoneNodeId,
        map: loadedMission?.doc.name || ctx.getMissionName() || 'zone',
        x: hx,
        y: hy,
      };
      const currentAct = actOf(nodeOf(campaign, zoneNodeId));
      const townNode = townNodeForAct(campaign, currentAct);
      const carry = extractCarryover(sim, crec.progress, townSeed(1, crec.progress.townVisits + 1), ctx.getSlots());
      crec.progress.node = townNode.id;
      crec.carry = carry;
      if (sameWorldNode(townNode)) {
        // Town is part of the same stitched world: warp in-place instead of reloading the page.
        await persistRecord(crec);
        const tile = spawnTileForNode(ctx.getLoadedMission()!.doc, actOf(townNode), townNode);
        syncNodeUrl(townNode);
        warpHeroTo(tile.x, tile.y);
        ctx.toast(`🌀 Blue Town Portal opened! Press [${keybindManager.getBinding('townPortal').key}] to return to the wilderness.`);
        return;
      }
      ctx.suppressAutosave?.();
      await persistRecord(crec);
      await deleteSave(currentAuto()).catch(() => undefined);
      location.assign(withCharParam(`${nodeUrl(townNode)}&tpReturn=1`));
    }
  }

  /**
   * The connected-world zone the hero currently stands in, if the map is a stitched world.
   * These worlds keep every node on one page, so the launch `campaign` id never changes.
   */
  function zoneAtHero(): string | null {
    const sim = ctx.getSim();
    const zones = ctx.getLoadedMission()?.doc.zones;
    if (!sim.hero || !zones?.length) return null;
    const hid = sim.hero.id;
    const hx = Math.floor(sim.x[hid] / FP);
    const hy = Math.floor(sim.y[hid] / FP);
    const zone = zones.find((z) => hx >= z.x && hx < z.x + z.w && hy >= z.y && hy < z.y + z.h);
    return zone?.id ?? null;
  }

  function triggerWaypointTravel(): void {
    const campaign = ctx.getCampaign();
    const crec = ctx.getCrec();
    if (!campaign || !crec) return;
    const campaignId = ctx.getCampaignId();
    const currentAct = campaignId ? actOf(nodeOf(campaign, campaignId)) : 1;
    const loadedDoc = ctx.getLoadedMission()?.doc;
    const worldWaypoints = loadedDoc?.zones && loadedDoc.zones.length > 1 ? loadedDoc.waypoints : undefined;
    ctx.setUserPause(true);
    waypointModal.open({
      campaign,
      rec: crec,
      currentAct,
      currentNodeId: campaignId ?? '',
      worldWaypoints,
      onTeleport: (wp) => {
        const sim = ctx.getSim();
        if (sim.hero && ctx.alive(sim.hero.id)) {
          const hid = sim.hero.id;
          sim.place(hid, wp.x, wp.y);
          let placed = 0;
          for (let u = 0; u < sim.count; u++) {
            if (u === hid || sim.team[u] !== 0 || sim.hidden[u] || sim.cb.hp[u] <= 0) continue;
            const a = (placed * 2.4) % (Math.PI * 2);
            sim.place(u, wp.x + Math.cos(a) * 1.4, wp.y + Math.sin(a) * 1.4);
            placed++;
          }
          sim.updateFog();
          ctx.centerCamera?.(wp.x, wp.y);
          ctx.armZoneExit?.(wp.x, wp.y);
          // Keep the record/address in sync with the zone the waypoint sits in.
          const zone = ctx.getLoadedMission()?.doc.zones?.find(
            (z) => wp.x >= z.x && wp.x < z.x + z.w && wp.y >= z.y && wp.y < z.y + z.h,
          );
          const node = zone ? (zone.group === 0 ? townNodeForAct(campaign, currentAct) : nodeForZone(campaign, zone.id)) : null;
          if (node) {
            crec.progress.node = node.id;
            void persistRecord(crec);
            syncNodeUrl(node);
          }
        }
        ctx.toast(`⚡ Warped to ${wp.name}`);
        ctx.playSfx('cast_astral', 5);
        ctx.setUserPause(false);
      },
      onTravel: (targetNode) => {
        void (async () => {
          const sim = ctx.getSim();
          ctx.toast(`⚡ Teleporting to ${targetNode.title}...`);
          ctx.playSfx('cast_astral', 5);
          const carry = sim.hero
            ? extractCarryover(sim, crec.progress, townSeed(1, crec.progress.townVisits + 1), ctx.getSlots())
            : null;
          if (!crec.progress.unlocked.includes(targetNode.id)) crec.progress.unlocked.push(targetNode.id);
          crec.progress.node = targetNode.id;
          crec.carry = carry;
          if (sameWorldNode(targetNode)) {
            // Fast travel inside the open stitched world: no page reload and no lost field state.
            await persistRecord(crec);
            syncNodeUrl(targetNode);
            const tile = spawnTileForNode(ctx.getLoadedMission()!.doc, actOf(targetNode), targetNode);
            warpHeroTo(tile.x, tile.y);
            ctx.setUserPause(false);
            ctx.toast(`⚡ Travelled to ${targetNode.title}`);
            ctx.playSfx('select_hero', 5);
            return;
          }
          ctx.suppressAutosave?.();
          await persistRecord(crec);
          await deleteSave(currentAuto()).catch(() => undefined);
          const url = withCharParam(withQuery(nodeUrl(targetNode), {
            session: crec.progress.sessionSeed ?? 1234567,
          }));
          location.assign(url);
        })();
      },
      onClose: () => {
        ctx.setUserPause(false);
      },
    });
  }

  async function transitionToZone(exit: ZoneExitDef): Promise<void> {
    if (isTransitioning) return;
    isTransitioning = true;

    const campaign = ctx.getCampaign();
    const crec = ctx.getCrec();
    const campaignId = ctx.getCampaignId();
    if (campaign && crec) {
      const targetNode = campaign.nodes.find((n) => n.id === exit.targetMap || n.map === exit.targetMap);
      if (targetNode) {
        const alreadyOpen = targetNode.kind === 'town' || crec.progress.unlocked.includes(targetNode.id);
        const currentCleared = campaignId ? crec.progress.completed.includes(campaignId) : false;
        if (!alreadyOpen && !currentCleared) {
          isTransitioning = false;
          ctx.toast(`Complete the current mission to unlock ${targetNode.title}.`);
          return;
        }
        const sim = ctx.getSim();
        const carry = sim.hero
          ? extractCarryover(sim, crec.progress, townSeed(1, crec.progress.townVisits + 1), ctx.getSlots())
          : null;
        if (!crec.progress.unlocked.includes(targetNode.id)) {
          crec.progress.unlocked.push(targetNode.id);
        }
        crec.progress.node = targetNode.id;
        crec.carry = carry;
        if (sameWorldNode(targetNode)) {
          // Adjacent zone of the open stitched world: cross the door in-place. No reload,
          // no state loss, and the hero lands on the reciprocal door tile of the next zone.
          ctx.toast(`🚪 Entering ${targetNode.title}...`);
          ctx.playSfx('select_hero', 5);
          await persistRecord(crec);
          syncNodeUrl(targetNode);
          warpHeroTo(exit.targetX, exit.targetY);
          isTransitioning = false;
          ctx.setUserPause(false);
          return;
        }
        ctx.setUserPause(true);
        ctx.toast(`🚪 Travelling to adjacent zone: ${exit.label || exit.targetMap}...`);
        ctx.playSfx('select_hero', 5);
        ctx.suppressAutosave?.();
        await persistRecord(crec);
        await deleteSave(currentAuto()).catch(() => undefined);
        const url = withCharParam(withQuery(nodeUrl(targetNode), {
          spawnX: exit.targetX,
          spawnY: exit.targetY,
          resume: 1,
          session: crec.progress.sessionSeed ?? 1234567,
        }));
        location.assign(url);
        return;
      }
    }
    ctx.setUserPause(true);
    ctx.toast(`🚪 Travelling to adjacent zone: ${exit.label || exit.targetMap}...`);
    ctx.playSfx('select_hero', 5);
    location.assign(withQuery(`./?mission=${encodeURIComponent(exit.targetMap)}`, {
      spawnX: exit.targetX,
      spawnY: exit.targetY,
      resume: 1,
    }));
  }

  async function saveAndExit(): Promise<void> {
    if (ctx.getOutcome()) return;
    ctx.setUserPause(true);
    ctx.suppressAutosave?.();
    ctx.toast('💾 Saving character & exiting... Returning to Town Hub...');
    ctx.closeAllOverlays();

    const campaign = ctx.getCampaign();
    const crec = ctx.getCrec();
    const sim = ctx.getSim();
    await ctx.persistChar(false).catch(() => false);
    if (campaign && crec) {
      const carry = sim.hero
        ? extractCarryover(sim, crec.progress, townSeed(1, crec.progress.townVisits + 1), ctx.getSlots())
        : null;
      const updated = saveAndExitRecord(campaign, crec, carry);
      ctx.setCrec(updated);
      await persistRecord(updated);
    }
    await deleteSave(currentAuto()).catch(() => undefined);
    location.assign('./?menu=hub');
  }

  async function endNode(win: boolean, text: string, dest: 'town' | 'map' = 'map'): Promise<void> {
    const campaign = ctx.getCampaign()!;
    const campaignId = ctx.getCampaignId()!;
    const crec0 = ctx.getCrec()!;
    const sim = ctx.getSim();
    // The continuous worlds launch once and the hero walks across every zone, so the page's
    // `campaign` id stays at the start node (m01). The zone the hero stands in is the node the
    // victory really belongs to — that is what completeNode must mark and what unlocks Act II.
    const finishedNodeId = resolvedMissionNode(campaign, crec0.progress, zoneAtHero(), campaignId);
    const [up, size] = ctx.army();
    const carry = win && sim.hero ? extractCarryover(sim, crec0.progress, townSeed(1, crec0.progress.townVisits), ctx.getSlots()) : null;
    if (carry?.upkeep) ctx.toast(`${S.touch.upkeep}: -${carry.upkeep} ${S.gold}`);
    const hasEndingCutscene = Boolean(win && endingForCompletedNode(finishedNodeId));
    if (win) await ctx.persistChar(true, hasEndingCutscene ? crec0.progress.difficulty : undefined).catch(() => false);
    const branch = sim.script?.st.sv[0] ?? 0;
    const lastResult: { text: string; up: number; size: number; gold: number; branch?: number } = {
      text,
      up,
      size,
      gold: sim.cb.gold[0],
      ...(branch ? { branch } : {}),
    };
    let crec = afterMission(campaign, crec0, finishedNodeId, win, carry, lastResult);
    const currentNode = nodeOf(campaign, finishedNodeId);
    const activeChar = ctx.getActiveChar();
    if (hasEndingCutscene && activeChar) {
      const promoted = ascendCharacterToNewGamePlus(activeChar, crec.progress.difficulty);
      Object.assign(activeChar, promoted.character);
    }
    const townNode = win && dest === 'town' && !hasEndingCutscene && currentNode.kind === 'mission'
      ? townNodeForAct(campaign, actOf(currentNode))
      : null;
    const canGoTown = Boolean(townNode && crec.progress.unlocked.includes(townNode.id));
    if (canGoTown && townNode) {
      const nextProgress = { ...crec.progress, node: townNode.id };
      crec = {
        ...crec,
        progress: nextProgress,
        carry: crec.carry ? { ...crec.carry, progress: nextProgress } : crec.carry,
        last: null,
      };
    }
    ctx.setCrec(crec);
    ctx.suppressAutosave?.();
    await persistRecord(crec);
    await deleteSave(currentAuto()).catch(() => undefined);
    // The Act I finale hands the player back to the hub, which now shows Act II (G7) instead of
    // dropping them into Thornwick with no sign of what just changed.
    const act1Finale =
      win &&
      actOf(currentNode) === 1 &&
      finishedNodeId.startsWith('m11') &&
      crec.progress.flags?.[ACT1_CLEARED_FLAG] === true;
    if (act1Finale) {
      location.assign('./?menu=hub');
    } else if (canGoTown && townNode) {
      location.assign(withCharParam(nodeUrl(townNode)));
    } else {
      location.assign('./?menu=map');
    }
  }

  async function toMap(): Promise<void> {
    const campaign = ctx.getCampaign();
    const crec0 = ctx.getCrec();
    const campaignId = ctx.getCampaignId();
    const sim = ctx.getSim();
    if (campaign && crec0 && campaignId && nodeOf(campaign, campaignId).kind === 'town' && !ctx.getOutcome()) {
      ctx.closeTownUi();
      const carry = sim.hero
        ? extractCarryover(sim, crec0.progress, townSeed(1, crec0.progress.townVisits + 1), ctx.getSlots())
        : null;
      await ctx.persistChar(false).catch(() => false);
      const crec = afterTown(campaign, crec0, campaignId, carry);
      ctx.setCrec(crec);
      ctx.suppressAutosave?.();
      await persistRecord(crec);
      await deleteSave(currentAuto()).catch(() => undefined);
    }
    const isAct1 = campaign && campaignId ? actOf(nodeOf(campaign, campaignId)) === 1 : false;
    location.assign(isAct1 ? './?menu=hub' : './?menu=map');
  }

  return {
    withCharParam,
    castTownPortal,
    returnThroughTownPortal,
    triggerWaypointTravel,
    transitionToZone,
    saveAndExit,
    endNode,
    toMap,
  };
}
