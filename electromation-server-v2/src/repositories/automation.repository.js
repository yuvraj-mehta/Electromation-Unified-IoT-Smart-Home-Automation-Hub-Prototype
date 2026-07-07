import { prisma } from '../config/prisma.js';

export const insertSchedule = async (
  id, userId, name, type, deviceId, actions, cronExpression, daysOfWeek, timeOfDay, isEnabled, isOneOff, createdAt, updatedAt
) => {
  return await prisma.schedule.create({
    data: {
      id,
      user_id: userId,
      name,
      type,
      device_id: deviceId,
      actions,
      cron_expression: cronExpression,
      days_of_week: daysOfWeek,
      time_of_day: timeOfDay,
      is_enabled: isEnabled,
      is_one_off: isOneOff,
      created_at: createdAt,
      updated_at: updatedAt
    }
  });
};

export const findAllSchedulesByUserId = async (userId) => {
  const rows = await prisma.schedule.findMany({
    where: { user_id: userId },
    include: {
      device: {
        select: {
          name: true,
          type: true,
          icon: true
        }
      }
    },
    orderBy: {
      updated_at: 'desc'
    }
  });
  return rows.map((r) => ({
    ...r,
    device_name: r.device?.name ?? null,
    device_type: r.device?.type ?? null,
    device_icon: r.device?.icon ?? null,
    device: undefined
  }));
};

export const findAllEnabledSchedules = async () => {
  return await prisma.schedule.findMany({
    where: { is_enabled: 1 }
  });
};

export const findScheduleById = async (id) => {
  const row = await prisma.schedule.findFirst({
    where: { id },
    include: {
      device: {
        select: {
          name: true,
          type: true,
          icon: true
        }
      }
    }
  });
  if (!row) return null;
  return {
    ...row,
    device_name: row.device?.name ?? null,
    device_type: row.device?.type ?? null,
    device_icon: row.device?.icon ?? null,
    device: undefined
  };
};

export const updateSchedule = async (
  name, type, deviceId, actions, daysOfWeek, timeOfDay, isOneOff, updatedAt, id
) => {
  return await prisma.schedule.update({
    where: { id },
    data: {
      name,
      type,
      device_id: deviceId,
      actions,
      days_of_week: daysOfWeek,
      time_of_day: timeOfDay,
      is_one_off: isOneOff,
      updated_at: updatedAt
    }
  });
};

export const setScheduleEnabled = async (isEnabled, now, id) => {
  return await prisma.schedule.update({
    where: { id },
    data: {
      is_enabled: isEnabled,
      updated_at: now
    }
  });
};

export const setScheduleLastFired = async (lastFiredAt, id) => {
  return await prisma.schedule.update({
    where: { id },
    data: {
      last_fired_at: lastFiredAt
    }
  });
};

export const deleteSchedule = async (id) => {
  return await prisma.schedule.delete({
    where: { id }
  });
};

export const checkFeatureExists = async (featureId, deviceId) => {
  return await prisma.deviceFeature.findFirst({
    where: {
      id: featureId,
      device_id: deviceId,
      read_only: 0
    }
  });
};

export const insertJob = async (id, scheduleId, executeAfter, createdAt, updatedAt) => {
  return await prisma.jobQueue.create({
    data: {
      id,
      schedule_id: scheduleId,
      execute_after: executeAfter,
      status: 'pending',
      created_at: createdAt,
      updated_at: updatedAt
    }
  });
};

export const findPendingJobs = async (now) => {
  return await prisma.jobQueue.findMany({
    where: {
      status: 'pending',
      execute_after: {
        lte: now
      }
    }
  });
};

export const lockJob = async (now1, now2, id) => {
  const result = await prisma.jobQueue.updateMany({
    where: {
      id,
      status: 'pending'
    },
    data: {
      status: 'processing',
      locked_at: now1,
      updated_at: now2
    }
  });
  return result;
};

export const completeJob = async (status, errorLog, updatedAt, id) => {
  return await prisma.jobQueue.update({
    where: { id },
    data: {
      status,
      error_log: errorLog,
      updated_at: updatedAt
    }
  });
};

export const findPowerFeatureByDeviceId = async (deviceId) => {
  return await prisma.deviceFeature.findFirst({
    where: {
      device_id: deviceId,
      type: 'power',
      read_only: 0
    }
  });
};

export const findFeatureTypeById = async (featureId) => {
  const feature = await prisma.deviceFeature.findUnique({
    where: { id: featureId },
    select: { type: true }
  });
  return feature;
};
