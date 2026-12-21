import {
  Forbidden,
  type CollectionBeforeChangeHook,
  type CollectionConfig,
  type Endpoint,
  type FieldAccess,
} from 'payload';
import { adminOnly, isAdminUser, isStaffUser } from '../access';
import { cloudflareAccess } from '../access/cloudflare';

const IS_PRODUCTION = process.env.NODE_ENV === 'production';

// Payload 預設在沒有任何帳號時，讓開啟後台的人建立第一位管理員。
// 正式建置（含所有 Netlify 部署）一律關閉，避免被別人搶先建立；自訂 endpoint 會優先於內建的
const blockFirstRegister: Endpoint = {
  path: '/first-register',
  method: 'post',
  handler: (req) => {
    throw new Forbidden(req.t);
  },
};

const adminField: FieldAccess = ({ req }) => isAdminUser(req.user);

// 管理員不能改自己的角色或停用自己，所以一定會留下至少一位可用的管理員
const adminFieldOfOthers: FieldAccess = ({ id, req }) =>
  isAdminUser(req.user) && id !== undefined && String(id) !== String(req.user?.id);

const enforceAccountRules: CollectionBeforeChangeHook = async ({ data, operation, req }) => {
  if (operation === 'create') {
    const { totalDocs } = await req.payload.count({ collection: 'users', req });
    // 第一個帳號一定要是管理員，否則沒有人能管理帳號
    if (totalDocs === 0) return { ...data, role: 'admin', active: true };
  }
  // 停用時清掉登入狀態，已開啟的後台會立即失效
  return data.active === false ? { ...data, sessions: [] } : data;
};

export const Users: CollectionConfig = {
  slug: 'users',
  labels: { singular: '帳號', plural: '帳號' },
  access: {
    admin: ({ req }) => isStaffUser(req.user),
    create: adminOnly,
    read: ({ req }) =>
      isAdminUser(req.user) || (isStaffUser(req.user) && { id: { equals: req.user?.id } }),
    update: ({ req }) =>
      isAdminUser(req.user) || (isStaffUser(req.user) && { id: { equals: req.user?.id } }),
    delete: ({ req }) => isAdminUser(req.user) && { id: { not_equals: req.user?.id } },
    unlock: adminOnly,
  },
  admin: { useAsTitle: 'email', defaultColumns: ['email', 'role', 'active'] },
  auth: IS_PRODUCTION
    ? {
        // 正式建置只接受 Cloudflare Access，沒有密碼登入。enableFields 讓資料表和本機一致
        disableLocalStrategy: { enableFields: true, optionalPassword: true },
        strategies: [cloudflareAccess],
      }
    : true,
  endpoints: IS_PRODUCTION ? [blockFirstRegister] : [],
  hooks: {
    beforeChange: [enforceAccountRules],
    beforeLogin: [
      ({ req, user }) => {
        if (!user.active) throw new Forbidden(req.t);
      },
    ],
  },
  fields: [
    // 內建欄位，這裡只補上權限：email 用來辨識身分，編輯者不能自己改
    { name: 'email', type: 'email', required: true, unique: true, access: { update: adminField } },
    {
      name: 'role',
      type: 'select',
      label: '角色',
      required: true,
      defaultValue: 'editor',
      options: [
        { label: '管理員', value: 'admin' },
        { label: '編輯者', value: 'editor' },
      ],
      access: { create: adminField, update: adminFieldOfOthers },
    },
    {
      name: 'active',
      type: 'checkbox',
      label: '啟用',
      defaultValue: true,
      access: { create: adminField, update: adminFieldOfOthers },
    },
  ],
};
