import { z } from 'zod';

export const createDeviceSchema = z.object({
  name: z.string().min(1, 'Device name is required'),
  type: z.string().optional(),
  brand: z.string().optional(),
  room_id: z.string().optional(),
  matter_node_id: z.string().optional(),
  nickname: z.string().optional(),
});

export const updateDeviceSchema = createDeviceSchema.partial();

export const setFeatureValueSchema = z.object({
  value: z.union([z.string(), z.number()]),
});
