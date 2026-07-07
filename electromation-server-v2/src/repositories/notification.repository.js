import { prisma } from '../config/prisma.js';

export const insert = async (id, userId, title, message, category, icon, deviceId, endpointId, createdAt) => {
  return await prisma.notification.create({
    data: {
      id,
      user_id: userId,
      title,
      message,
      category,
      icon,
      device_id: deviceId,
      endpoint_id: endpointId,
      created_at: createdAt
    }
  });
};

export const findVisible = async (userId) => {
  return await prisma.notification.findMany({
    where: { user_id: userId },
    orderBy: { created_at: 'desc' },
    take: 100
  });
};

export const markRead = async (id, userId) => {
  return await prisma.notification.updateMany({
    where: { id, user_id: userId },
    data: { is_read: 1 }
  });
};

export const markAllRead = async (userId) => {
  return await prisma.notification.updateMany({
    where: { user_id: userId },
    data: { is_read: 1 }
  });
};

export const remove = async (id, userId) => {
  return await prisma.notification.deleteMany({
    where: { id, user_id: userId }
  });
};

export const removeAll = async (userId) => {
  return await prisma.notification.deleteMany({
    where: { user_id: userId }
  });
};

export const findById = async (id, userId) => {
  return await prisma.notification.findFirst({
    where: { id, user_id: userId }
  });
};

export const purgeStale = async (userId) => {
  // Keep only the top 200 notifications using a raw delete command for bulk efficiency
  return await prisma.$executeRaw`
    DELETE FROM notifications 
    WHERE user_id = ${userId} 
    AND id NOT IN (
      SELECT id FROM notifications 
      WHERE user_id = ${userId} 
      ORDER BY created_at DESC 
      LIMIT 200
    )
  `;
};
