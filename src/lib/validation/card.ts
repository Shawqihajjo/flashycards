import { z } from "zod";

const cardFields = {
  front: z.string().trim().min(1, "Front is required").max(1000),
  back: z.string().trim().min(1, "Back is required").max(1000),
};

/** Form fields for a card (shared by the client form and the actions). */
export const cardFormSchema = z.object(cardFields);
export type CardFormInput = z.input<typeof cardFormSchema>;

export const createCardSchema = z.object({
  deckId: z.uuid(),
  ...cardFields,
});
export type CreateCardInput = z.input<typeof createCardSchema>;

export const updateCardSchema = z.object({
  cardId: z.uuid(),
  ...cardFields,
});
export type UpdateCardInput = z.input<typeof updateCardSchema>;

export const deleteCardSchema = z.object({
  cardId: z.uuid(),
});
export type DeleteCardInput = z.input<typeof deleteCardSchema>;
