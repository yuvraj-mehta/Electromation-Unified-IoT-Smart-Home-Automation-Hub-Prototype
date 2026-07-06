import { z } from 'zod';

export const createRoomSchema = z.object({
  name: z.string().min(1, 'Room name is required'),
  icon: z.string().optional(),
});

export const updateRoomSchema = createRoomSchema.partial();
