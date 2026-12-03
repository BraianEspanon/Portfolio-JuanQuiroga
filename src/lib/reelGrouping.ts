import type { Project, ReelGroup } from '@/types/portfolio';

export interface ReelSection {
  id: string;
  title: string | null;
  reels: Project[];
}

interface GroupedBucket {
  group: ReelGroup;
  reels: Project[];
}

/**
 * Agrupa Reels según su referencia opcional `reelGroup`:
 * - Los Reels sin grupo aparecen juntos primero (sin título).
 * - Los Reels con grupo se agrupan por `_id`, ordenados según `reelGroup.orderRank`
 *   (LexoRank de @sanity/orderable-document-list).
 * - Si `showTitle === false`, el bloque conserva su separación visual sin mostrar título.
 */
export function groupReels(reels: Project[]): ReelSection[] {
  if (reels.length === 0) return [];

  const ungrouped: Project[] = [];
  const groupedMap = new Map<string, GroupedBucket>();

  for (const reel of reels) {
    if (!reel.reelGroup?._id) {
      ungrouped.push(reel);
      continue;
    }

    const existing = groupedMap.get(reel.reelGroup._id);
    if (existing) {
      existing.reels.push(reel);
    } else {
      groupedMap.set(reel.reelGroup._id, {
        group: reel.reelGroup,
        reels: [reel],
      });
    }
  }

  const sections: ReelSection[] = [];

  if (ungrouped.length > 0) {
    sections.push({
      id: 'ungrouped',
      title: null,
      reels: ungrouped,
    });
  }

  const sortedBuckets = Array.from(groupedMap.values()).sort((a, b) => {
    const rankA = a.group.orderRank ?? '';
    const rankB = b.group.orderRank ?? '';
    if (rankA === rankB) return 0;
    return rankA < rankB ? -1 : 1;
  });

  for (const bucket of sortedBuckets) {
    sections.push({
      id: bucket.group._id,
      title: bucket.group.showTitle === false ? null : bucket.group.title,
      reels: bucket.reels,
    });
  }

  return sections;
}
