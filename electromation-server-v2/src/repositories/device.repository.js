import { prisma } from '../config/prisma.js';
import { v4 as uuidv4 } from 'uuid';

export const findById = async (id) => {
  return await prisma.device.findUnique({
    where: { id }
  });
};

export const findByNodeId = async (nodeId) => {
  return await prisma.device.findUnique({
    where: { matter_node_id: nodeId }
  });
};

export const findAll = async () => {
  return await prisma.device.findMany({
    orderBy: { name: 'asc' }
  });
};

export const findByRoomId = async (roomId) => {
  return await prisma.device.findMany({
    where: { room_id: roomId },
    orderBy: { name: 'asc' }
  });
};

export const findFeatures = async (deviceId) => {
  return await prisma.deviceFeature.findMany({
    where: { device_id: deviceId },
    orderBy: { type: 'asc' }
  });
};

export const findFeatureById = async (featureId, deviceId) => {
  return await prisma.deviceFeature.findFirst({
    where: {
      id: featureId,
      device_id: deviceId
    }
  });
};

export const findFeatureByCluster = async (deviceId, cluster) => {
  return await prisma.deviceFeature.findFirst({
    where: {
      device_id: deviceId,
      matter_cluster: cluster
    }
  });
};

export const findFeatureByClusterAndEndpoint = async (deviceId, cluster, endpointId) => {
  return await prisma.deviceFeature.findFirst({
    where: {
      device_id: deviceId,
      matter_cluster: cluster,
      endpoint_id: endpointId
    }
  });
};

export const insertDevice = async (id, matter_node_id, name, nickname, type, brand, room_id, icon, created_at, updated_at) => {
  return await prisma.device.create({
    data: {
      id,
      matter_node_id,
      name,
      nickname,
      type,
      brand,
      room_id,
      icon,
      is_online: 0,
      created_at,
      updated_at
    }
  });
};

export const insertFeature = async (
  id, device_id, name, category, type, min_value, max_value, step, unit, read_only, current_value, matter_cluster, endpoint_id, last_updated
) => {
  return await prisma.deviceFeature.create({
    data: {
      id,
      device_id,
      name,
      category,
      type,
      min_value: min_value !== null ? parseFloat(min_value) : null,
      max_value: max_value !== null ? parseFloat(max_value) : null,
      step: step !== null ? parseFloat(step) : null,
      unit,
      read_only: read_only !== null ? parseInt(read_only) : 0,
      current_value: current_value !== null ? String(current_value) : null,
      matter_cluster,
      endpoint_id: endpoint_id !== null ? parseInt(endpoint_id) : 1,
      last_updated
    }
  });
};

export const updateDevice = async (name, nickname, brand, room_id, icon, updated_at, id) => {
  return await prisma.device.update({
    where: { id },
    data: {
      name,
      nickname,
      brand,
      room_id,
      icon,
      updated_at
    }
  });
};

export const deleteDevice = async (id) => {
  return await prisma.device.delete({
    where: { id }
  });
};

export const updateFeature = async (value, lastUpdated, id) => {
  return await prisma.deviceFeature.update({
    where: { id },
    data: {
      current_value: value !== null ? String(value) : null,
      last_updated: lastUpdated
    }
  });
};

export const markOnline = async (updatedAt, id) => {
  return await prisma.device.update({
    where: { id },
    data: {
      is_online: 1,
      updated_at: updatedAt
    }
  });
};

export const markOffline = async (id) => {
  return await prisma.device.update({
    where: { id },
    data: {
      is_online: 0,
      updated_at: new Date().toISOString()
    }
  });
};

export const markAllOffline = async () => {
  return await prisma.device.updateMany({
    data: {
      is_online: 0
    }
  });
};

export const findRoomExists = async (roomId) => {
  return await prisma.room.findUnique({
    where: { id: roomId },
    select: { id: true }
  });
};

export const findRoomByName = async (name) => {
  return await prisma.room.findFirst({
    where: { name },
    select: { id: true }
  });
};

export const insertRoom = async (id, name, createdAt, updatedAt) => {
  return await prisma.room.create({
    data: {
      id,
      name,
      created_at: createdAt,
      updated_at: updatedAt
    }
  });
};

export const createDeviceTx = async (deviceParams, featureTemplates, deviceId) => {
  const [id, matter_node_id, name, nickname, type, brand, room_id, icon, now] = deviceParams;
  return await prisma.$transaction([
    prisma.device.create({
      data: {
        id,
        matter_node_id,
        name,
        nickname,
        type,
        brand,
        room_id,
        icon,
        is_online: 0,
        created_at: now,
        updated_at: now
      }
    }),
    ...featureTemplates.map((tpl) =>
      prisma.deviceFeature.create({
        data: {
          id: uuidv4(),
          device_id: deviceId,
          name: tpl.name,
          category: tpl.category,
          type: tpl.type,
          min_value: tpl.min_value !== null ? parseFloat(tpl.min_value) : null,
          max_value: tpl.max_value !== null ? parseFloat(tpl.max_value) : null,
          step: tpl.step !== null ? parseFloat(tpl.step) : null,
          unit: tpl.unit ?? null,
          read_only: tpl.read_only !== null ? parseInt(tpl.read_only) : 0,
          current_value: tpl.current_value !== null ? String(tpl.current_value) : null,
          matter_cluster: tpl.matter_cluster ?? null,
          endpoint_id: tpl.endpoint_id !== null ? parseInt(tpl.endpoint_id) : 1,
          last_updated: now
        }
      })
    )
  ]);
};
