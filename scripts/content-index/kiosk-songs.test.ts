import { describe, expect, it } from 'vitest';

import { emitKioskSongs } from './kiosk-songs';

describe('emitKioskSongs', () => {
  it('lists songs with audio by id, at the names the build serves', () => {
    const json = emitKioskSongs([
      { id: 'twilight-time', title: 'Twilight Time', audioFile: 'Twilight+Time.mp3' },
      { id: 'no-take-yet', title: 'No Take Yet', audioFile: null },
      { id: 'made-for-love', title: 'Made', audioFile: "Everything's+Made+for+Love_.mp3" },
    ]);
    expect(JSON.parse(json)).toEqual({
      schema: 1,
      tracks: [
        { id: 'made-for-love', title: 'Made', url: 'Everything_s_Made_for_Love.mp3' },
        { id: 'twilight-time', title: 'Twilight Time', url: 'Twilight_Time.mp3' },
      ],
    });
  });
});
