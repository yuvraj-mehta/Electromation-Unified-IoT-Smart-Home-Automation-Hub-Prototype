import { z } from 'zod';

export const createScheduleSchema = z.object({
  name: z.string().min(1, 'Schedule name is required'),
  type: z.enum(['time', 'sunrise', 'sunset', 'timer']).optional(),
  actions: z.array(z.object({
    device_id: z.string().min(1, 'Action device_id is required'),
    feature_id: z.string().min(1, 'Action feature_id is required'),
    value: z.union([z.string(), z.number()]),
  })),
  days_of_week: z.array(z.number().min(0).max(6)).optional(),
  time_of_day: z.string().optional(),
  is_one_off: z.union([z.boolean(), z.number()]).optional(),
  device_id: z.string().optional(),
});

export const updateScheduleSchema = createScheduleSchema.partial();
