import { actOf, type CampaignNode } from './campaign';
import { S } from './strings';

const ROMAN = ['I', 'II', 'III', 'IV'] as const;

export interface VictoryCopy {
  title: string;
  subtitle: string;
  narrative: string;
}

/**
 * The words on the victory screen, taken from the campaign node that was just won.
 * No mission may be described with another mission's chapter or boss.
 */
export function victoryCopy(node: CampaignNode | null): VictoryCopy {
  if (!node) {
    return { title: 'VICTORY', subtitle: 'Skirmish', narrative: S.victoryBody };
  }
  return {
    title: 'VICTORY',
    subtitle: `Act ${ROMAN[actOf(node) - 1] ?? 'I'} · ${node.title}`,
    narrative: node.result?.win ?? S.victoryBody,
  };
}
