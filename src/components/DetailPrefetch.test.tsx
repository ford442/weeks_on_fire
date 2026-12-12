import { afterEach, describe, expect, it, vi } from 'vitest';

const { prefetchView, prefetchSong, prefetchCutaway } = vi.hoisted(() => ({
  prefetchView: vi.fn(),
  prefetchSong: vi.fn(),
  prefetchCutaway: vi.fn(),
}));

vi.mock('../routes/lazyViews', () => ({ prefetchView }));
vi.mock('../data/songs', () => ({ prefetchSong }));
vi.mock('../data/suggestions', () => ({ prefetchCutaway }));

import { prefetchDetailLink, registerDetailPrefetch } from '../routes/prefetchDetails';

afterEach(() => {
  vi.clearAllMocks();
  document.body.innerHTML = '';
});

describe('detail prefetch', () => {
  it('warms a song record and route from hover or keyboard focus', async () => {
    registerDetailPrefetch();
    document.body.innerHTML = '<a href="/show/songs/daisy"><span>Song</span></a>';
    document.querySelector('span')?.dispatchEvent(new Event('pointerover', { bubbles: true }));
    await vi.waitFor(() => expect(prefetchSong).toHaveBeenCalledWith('daisy'));
    expect(prefetchView).toHaveBeenCalledWith('songs');

    document.querySelector('a')?.dispatchEvent(new Event('focusin', { bubbles: true }));
    await vi.waitFor(() => expect(prefetchSong).toHaveBeenCalledTimes(2));
  });

  it('warms cutaways and other detail chunks, but ignores external and non-detail links', async () => {
    const anchor = document.createElement('a');
    anchor.href = '/show/suggestions/a%20b';
    prefetchDetailLink(anchor);
    await vi.waitFor(() => expect(prefetchCutaway).toHaveBeenCalledWith('a b'));
    expect(prefetchView).toHaveBeenCalledWith('suggestions');

    anchor.href = '/show/scenes/daisy-bell';
    prefetchDetailLink(anchor);
    expect(prefetchView).toHaveBeenCalledWith('scenes');

    vi.clearAllMocks();
    anchor.href = 'https://example.com/show/songs/daisy';
    prefetchDetailLink(anchor);
    anchor.href = '/show/songs';
    prefetchDetailLink(anchor);
    anchor.href = '/show/songs/%invalid';
    prefetchDetailLink(anchor);
    anchor.href = 'http://[';
    expect(() => prefetchDetailLink(anchor)).not.toThrow();
    expect(prefetchView).not.toHaveBeenCalled();
    expect(prefetchSong).not.toHaveBeenCalled();
  });
});
