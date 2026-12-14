import { z } from "zod";

export const createDeckSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(100),
  description: z
    .string()
    .trim()
    .max(500)
    .optional()
    .transform((value) => value || undefined),
});
export type CreateDeckInput = z.input<typeof createDeckSchema>;

export const deckIdSchema = z.uuid();

export const updateDeckSchema = createDeckSchema.extend({
  deckId: deckIdSchema,
});
export type UpdateDeckInput = z.input<typeof updateDeckSchema>;

export const deleteDeckSchema = z.object({ deckId: deckIdSchema });
export type DeleteDeckInput = z.input<typeof deleteDeckSchema>;
