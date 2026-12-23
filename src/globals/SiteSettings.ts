import type { GlobalConfig } from 'payload';
import { adminOnly } from '../access';

// scripts/backup/backup.sh 會直接查資料表 site_settings 的 backup_enabled，改名時要一起改
export const SiteSettings: GlobalConfig = {
  slug: 'site-settings',
  label: '網站設定',
  access: { read: adminOnly, update: adminOnly },
  hooks: {
    beforeChange: [({ data, req }) => ({ ...data, updatedBy: req.user?.id ?? null })],
  },
  fields: [
    {
      name: 'backupEnabled',
      type: 'checkbox',
      label: '定期備份',
      defaultValue: true,
      admin: {
        description:
          '要先完成備份設定（SETUP.md 第 12 步）才會執行。取消勾選並儲存後，之後的定期備份都會略過，直到重新開啟。已有的資料庫備份仍會在約 90 天後自動清除，關閉太久會沒有備份可用。這裡只控制開關，備份有沒有成功要到 GitHub 的執行紀錄查看。',
      },
    },
    {
      name: 'updatedBy',
      type: 'relationship',
      label: '最後修改者',
      relationTo: 'users',
      admin: { readOnly: true, allowCreate: false, allowEdit: false },
    },
    // 內建欄位，由 Payload 自動更新；這裡只是讓它顯示在畫面上
    {
      name: 'updatedAt',
      type: 'date',
      label: '最後修改時間',
      admin: { readOnly: true, date: { pickerAppearance: 'dayAndTime' } },
    },
  ],
};
