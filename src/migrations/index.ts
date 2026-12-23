import * as migration_20261218_035211_initial from './20261218_035211_initial';
import * as migration_20261218_084504_media from './20261218_084504_media';
import * as migration_20261221_023819_content from './20261221_023819_content';
import * as migration_20261223_031617_site_settings from './20261223_031617_site_settings';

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
    name: '20261221_023819_content',
  },
  {
    up: migration_20261223_031617_site_settings.up,
    down: migration_20261223_031617_site_settings.down,
    name: '20261223_031617_site_settings'
  },
];
