import { describe, expect, it } from 'vitest';
import type { Project, ReelGroup } from '@/types/portfolio';
import { groupReels } from './reelGrouping';

function makeReel(id: string, title: string, reelGroup?: ReelGroup | null): Project {
  return {
    _id: id,
    title,
    category: 'reel',
    reelGroup: reelGroup ?? null,
    thumbnail: {
      _type: 'image',
      asset: { _ref: `image-${id}`, _type: 'reference' },
    },
  };
}

describe('groupReels', () => {
  it('devuelve arreglo vacío cuando no hay reels', () => {
    expect(groupReels([])).toEqual([]);
  });

  it('devuelve un único bloque sin título si ningún reel tiene grupo', () => {
    const reels = [makeReel('1', 'Horizonte'), makeReel('2', 'No es de Vegana')];
    const sections = groupReels(reels);

    expect(sections).toHaveLength(1);
    expect(sections[0]).toEqual({
      id: 'ungrouped',
      title: null,
      reels,
    });
  });

  it('separa reels sin grupo primero y agrupa los demás ordenados por reelGroup.orderRank', () => {
    const vexyGroup: ReelGroup = {
      _id: 'grp-vexy',
      title: 'VexyHost',
      showTitle: true,
      orderRank: '0|hzzzzz:',
    };
    const marcasGroup: ReelGroup = {
      _id: 'grp-marcas',
      title: 'Marcas',
      showTitle: false,
      orderRank: '0|h00000:',
    };

    const r1 = makeReel('1', 'Suelto');
    const r2 = makeReel('2', 'Vexy 1', vexyGroup);
    const r3 = makeReel('3', 'Horizonte', marcasGroup);
    const r4 = makeReel('4', 'Vexy 2', vexyGroup);

    const sections = groupReels([r1, r2, r3, r4]);

    expect(sections.map((s) => ({ id: s.id, title: s.title, ids: s.reels.map((r) => r._id) }))).toEqual([
      { id: 'ungrouped', title: null, ids: ['1'] },
      { id: 'grp-marcas', title: null, ids: ['3'] },
      { id: 'grp-vexy', title: 'VexyHost', ids: ['2', '4'] },
    ]);
  });

  it('oculta el título cuando showTitle es false pero mantiene la separación del bloque', () => {
    const hiddenTitleGroup: ReelGroup = {
      _id: 'grp-hidden',
      title: 'VexyHost',
      showTitle: false,
      orderRank: '0|a',
    };

    const sections = groupReels([
      makeReel('1', 'Horizonte'),
      makeReel('2', 'Vexy 1', hiddenTitleGroup),
      makeReel('3', 'Vexy 2', hiddenTitleGroup),
    ]);

    expect(sections).toHaveLength(2);
    expect(sections[0].title).toBeNull();
    expect(sections[1].id).toBe('grp-hidden');
    expect(sections[1].title).toBeNull();
    expect(sections[1].reels.map((r) => r._id)).toEqual(['2', '3']);
  });
});
