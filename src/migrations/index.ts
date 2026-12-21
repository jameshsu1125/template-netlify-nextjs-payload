import * as migration_20261218_035211_initial from './20261218_035211_initial';
import * as migration_20261218_084504_media from './20261218_084504_media';
import * as migration_20261221_023819_content from './20261221_023819_content';

export const migrations = [
  {
    up: migration_20261218_035211_initial.up,
    down: migration_20261218_035211_initial.down,
    name: '20261218_035211_initial',
  },
  {
    up: migration_20261218_084504_media.up,
    down: migration_20261218_084504_media.down,
    name: '20261218_084504_media',
  },
  {
    up: migration_20261221_023819_content.up,
    down: migration_20261221_023819_content.down,
    name: '20261221_023819_content'
  },
];
