import { prisma } from '../config/prisma.js';

export const findAll = async () => {
  return await prisma.room.findMany({
    orderBy: { name: 'asc' }
  });
};

export const findById = async (id) => {
  return await prisma.room.findUnique({
    where: { id }
  });
};

export const insert = async (id, name, icon, userId, createdAt, updatedAt) => {
  return await prisma.room.create({
    data: {
      id,
      name,
      icon,
      created_by: userId,
      created_at: createdAt,
      updated_at: updatedAt
    }
  });
};

export const update = async (name, icon, updatedAt, id) => {
  return await prisma.room.update({
    where: { id },
    data: {
      name,
      icon,
      updated_at: updatedAt
    }
  });
};

export const remove = async (id) => {
  return await prisma.room.delete({
    where: { id }
  });
};

export const findDevicesByRoomId = async (roomId) => {
  return await prisma.device.findMany({
    where: { room_id: roomId }
  });
};

export const findFeaturesByDeviceId = async (deviceId) => {
  return await prisma.deviceFeature.findMany({
    where: { device_id: deviceId },
    orderBy: { type: 'asc' }
  });
};
