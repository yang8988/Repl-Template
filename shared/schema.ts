import { z } from "zod";

export const nationSchema = z.enum(["domestic", "export"]);
export type Nation = z.infer<typeof nationSchema>;

export const radarModelSchema = z.object({
  id: z.string(),
  rank: z.number(),
  modelName: z.string(),
  brandName: z.string(),
  sales: z.number(),
  prevSales: z.number(),
  momAbs: z.number(),
  momPct: z.number(),
  prevRank: z.number().nullable(),
  rankChange: z.number().nullable(),
  score: z.number(),
  nation: nationSchema,
  month: z.string(),
  danawaUrl: z.string(),
});

export type RadarModel = z.infer<typeof radarModelSchema>;

export const radarDataSchema = z.object({
  month: z.string(),
  nation: nationSchema,
  models: z.array(radarModelSchema),
  lastUpdated: z.string(),
});

export type RadarData = z.infer<typeof radarDataSchema>;

export const radarQuerySchema = z.object({
  month: z.string().optional(),
  nation: nationSchema.optional(),
  minSales: z.number().optional(),
  excludeNewEntries: z.boolean().optional(),
  limit: z.number().optional(),
});

export type RadarQuery = z.infer<typeof radarQuerySchema>;

export const insertRadarModelSchema = radarModelSchema.omit({ id: true });
export type InsertRadarModel = z.infer<typeof insertRadarModelSchema>;
