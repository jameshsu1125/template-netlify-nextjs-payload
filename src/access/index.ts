import type { Access, PayloadRequest } from 'payload';

// 一律檢查 active：停用帳號若還留著舊的登入狀態，也不能再操作
export const isStaffUser = (user: PayloadRequest['user']): boolean => user?.active === true;

export const isAdminUser = (user: PayloadRequest['user']): boolean =>
  isStaffUser(user) && user?.role === 'admin';

export const adminOnly: Access = ({ req }) => isAdminUser(req.user);

export const staffOnly: Access = ({ req }) => isStaffUser(req.user);

/** 後台人員可讀全部，其他人只能讀已發布的內容 */
export const publishedOrStaff: Access = ({ req }) =>
  isStaffUser(req.user) || { _status: { equals: 'published' } };
