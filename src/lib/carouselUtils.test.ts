import { describe, expect, it } from 'vitest';
import type { Project } from '@/types/portfolio';
import { getCarouselNeighbors } from './carouselUtils';

function makeProject(id: string): Project {
  return {
    _id: id,
    title: `Proyecto ${id}`,
    category: 'reel',
    thumbnail: {
      _type: 'image',
      asset: { _ref: `image-${id}`, _type: 'reference' },
    },
  };
}

describe('getCarouselNeighbors', () => {
  it('devuelve sin vecinos cuando hay 0 o 1 proyecto', () => {
    expect(getCarouselNeighbors([], '1')).toMatchObject({
      currentIndex: -1,
      prev: null,
      next: null,
      leftPeek: null,
      rightPeek: null,
    });

    const single = [makeProject('1')];
    expect(getCarouselNeighbors(single, '1')).toMatchObject({
      currentIndex: 0,
      total: 1,
      prev: null,
      next: null,
      leftPeek: null,
      rightPeek: null,
    });
  });

  it('en listas de 2 elementos evita duplicar la misma tarjeta a izquierda y derecha', () => {
    const items = [makeProject('a'), makeProject('b')];
    const result = getCarouselNeighbors(items, 'a');

    expect(result.currentIndex).toBe(0);
    expect(result.prev?._id).toBe('b');
    expect(result.next?._id).toBe('b');
    expect(result.leftPeek).toBeNull();
    expect(result.rightPeek?._id).toBe('b');
  });

  it('navega en forma circular en listas de 3 o más proyectos', () => {
    const items = [makeProject('1'), makeProject('2'), makeProject('3')];

    const first = getCarouselNeighbors(items, '1');
    expect(first.prev?._id).toBe('3');
    expect(first.next?._id).toBe('2');
    expect(first.leftPeek?._id).toBe('3');
    expect(first.rightPeek?._id).toBe('2');

    const last = getCarouselNeighbors(items, '3');
    expect(last.prev?._id).toBe('2');
    expect(last.next?._id).toBe('1');
    expect(last.leftPeek?._id).toBe('2');
    expect(last.rightPeek?._id).toBe('1');
  });
});
