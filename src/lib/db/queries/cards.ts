import "server-only";

import { and, eq, inArray } from "drizzle-orm";

import { getDb } from "@/lib/db";
import { cards, decks } from "@/lib/db/schema";

/** Ids of every deck owned by `userId`, as a subquery for ownership checks. */
function ownedDeckIds(userId: string) {
  return getDb()
    .select({ id: decks.id })
    .from(decks)
    .where(eq(decks.userId, userId));
}

/**
 * Inserts a card into a deck owned by `userId`. Returns `null` if the deck
 * doesn't exist or belongs to someone else.
 */
export async function insertCard(
  userId: string,
  deckId: string,
  data: { front: string; back: string },
): Promise<{ id: string } | null> {
  const db = getDb();
  const [deck] = await db
    .select({ id: decks.id })
    .from(decks)
    .where(and(eq(decks.id, deckId), eq(decks.userId, userId)));
  if (!deck) return null;

  const [card] = await db
    .insert(cards)
    .values({ deckId: deck.id, front: data.front, back: data.back })
    .returning({ id: cards.id });
  return card;
}

/**
 * Inserts several cards into a deck owned by `userId` in one statement.
 * Returns the number inserted, or `null` if the deck doesn't exist or belongs
 * to someone else.
 */
export async function insertCards(
  userId: string,
  deckId: string,
  data: { front: string; back: string }[],
): Promise<number | null> {
  const db = getDb();
  const [deck] = await db
    .select({ id: decks.id })
    .from(decks)
    .where(and(eq(decks.id, deckId), eq(decks.userId, userId)));
  if (!deck) return null;
  if (data.length === 0) return 0;

  const inserted = await db
    .insert(cards)
    .values(
      data.map((card) => ({
        deckId: deck.id,
        front: card.front,
        back: card.back,
      })),
    )
    .returning({ id: cards.id });
  return inserted.length;
}

/**
 * Updates a card whose deck is owned by `userId`. Returns `false` if the card
 * doesn't exist or its deck belongs to someone else.
 */
export async function updateCard(
  userId: string,
  cardId: string,
  data: { front: string; back: string },
): Promise<boolean> {
  const db = getDb();
  const updated = await db
    .update(cards)
    .set({ front: data.front, back: data.back })
    .where(
      and(eq(cards.id, cardId), inArray(cards.deckId, ownedDeckIds(userId))),
    )
    .returning({ id: cards.id });
  return updated.length > 0;
}

/**
 * Deletes a card whose deck is owned by `userId`. Returns `false` if the card
 * doesn't exist or its deck belongs to someone else.
 */
export async function deleteCard(
  userId: string,
  cardId: string,
): Promise<boolean> {
  const db = getDb();
  const deleted = await db
    .delete(cards)
    .where(
      and(eq(cards.id, cardId), inArray(cards.deckId, ownedDeckIds(userId))),
    )
    .returning({ id: cards.id });
  return deleted.length > 0;
}
