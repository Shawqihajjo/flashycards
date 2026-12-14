import "server-only";

import { and, asc, desc, eq, sql } from "drizzle-orm";

import { getDb } from "@/lib/db";
import { cards, decks } from "@/lib/db/schema";

/** A deck as shown in the dashboard list (no owner id or other internals). */
export type DeckWithCardCount = {
  id: string;
  name: string;
  description: string | null;
  updatedAt: Date;
  cardCount: number;
};

export type StudyDeck = {
  id: string;
  name: string;
  description: string | null;
  cards: { id: string; front: string; back: string }[];
};

/**
 * A deck owned by `userId` together with its cards, or `null` if it doesn't
 * exist or belongs to someone else (the two cases are indistinguishable).
 *
 * Cards are ordered oldest-created first by default, or most recently updated
 * first with `cardOrder: "updated-desc"`.
 */
export async function getDeckWithCards(
  userId: string,
  deckId: string,
  options: { cardOrder?: "created-asc" | "updated-desc" } = {},
): Promise<StudyDeck | null> {
  const db = getDb();
  const [deck] = await db
    .select({
      id: decks.id,
      name: decks.name,
      description: decks.description,
    })
    .from(decks)
    .where(and(eq(decks.id, deckId), eq(decks.userId, userId)));
  if (!deck) return null;

  const deckCards = await db
    .select({ id: cards.id, front: cards.front, back: cards.back })
    .from(cards)
    .where(eq(cards.deckId, deck.id))
    .orderBy(
      options.cardOrder === "updated-desc"
        ? desc(cards.updatedAt)
        : asc(cards.createdAt),
    );

  return { ...deck, cards: deckCards };
}

/** All decks owned by `userId`, newest first, with their card counts. */
export async function getDecks(userId: string): Promise<DeckWithCardCount[]> {
  const db = getDb();
  return db
    .select({
      id: decks.id,
      name: decks.name,
      description: decks.description,
      updatedAt: decks.updatedAt,
      cardCount: sql<number>`count(${cards.id})::int`,
    })
    .from(decks)
    .leftJoin(cards, eq(cards.deckId, decks.id))
    .where(eq(decks.userId, userId))
    .groupBy(decks.id)
    .orderBy(desc(decks.createdAt));
}

/** Number of decks owned by `userId`. */
export async function countDecks(userId: string): Promise<number> {
  const db = getDb();
  const [row] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(decks)
    .where(eq(decks.userId, userId));
  return row?.count ?? 0;
}

/**
 * Inserts a deck owned by `userId` only if they own fewer than `limit` decks.
 * The count and insert run in one transaction guarded by a per-user advisory
 * lock, so concurrent requests cannot exceed the limit. Returns `null` when
 * the limit has been reached.
 */
export async function insertDeckWithLimit(
  userId: string,
  data: { name: string; description?: string },
  limit: number,
) {
  const db = getDb();
  return db.transaction(async (tx) => {
    await tx.execute(
      sql`select pg_advisory_xact_lock(hashtextextended(${userId}, 0))`,
    );
    const [row] = await tx
      .select({ count: sql<number>`count(*)::int` })
      .from(decks)
      .where(eq(decks.userId, userId));
    if ((row?.count ?? 0) >= limit) return null;

    const [deck] = await tx
      .insert(decks)
      .values({ userId, name: data.name, description: data.description })
      .returning({ id: decks.id });
    return deck;
  });
}

/** Inserts a deck owned by `userId`. */
export async function insertDeck(
  userId: string,
  data: { name: string; description?: string },
) {
  const db = getDb();
  const [deck] = await db
    .insert(decks)
    .values({ userId, name: data.name, description: data.description })
    .returning({ id: decks.id });
  return deck;
}

/**
 * Updates a deck owned by `userId`. Returns `false` if it doesn't exist or
 * belongs to someone else (the two cases are indistinguishable).
 */
export async function updateDeck(
  userId: string,
  deckId: string,
  data: { name: string; description?: string },
): Promise<boolean> {
  const db = getDb();
  const updated = await db
    .update(decks)
    .set({ name: data.name, description: data.description ?? null })
    .where(and(eq(decks.id, deckId), eq(decks.userId, userId)))
    .returning({ id: decks.id });
  return updated.length > 0;
}

/**
 * Deletes a deck owned by `userId` together with all of its cards, atomically.
 * Cards are deleted explicitly rather than relying on a database-level FK
 * cascade. Returns `false` if the deck doesn't exist or belongs to someone
 * else (nothing is deleted in that case).
 */
export async function deleteDeck(
  userId: string,
  deckId: string,
): Promise<boolean> {
  const db = getDb();
  return db.transaction(async (tx) => {
    // Verify ownership first so cards of other users' decks are never touched.
    const [deck] = await tx
      .select({ id: decks.id })
      .from(decks)
      .where(and(eq(decks.id, deckId), eq(decks.userId, userId)));
    if (!deck) return false;

    await tx.delete(cards).where(eq(cards.deckId, deck.id));
    await tx
      .delete(decks)
      .where(and(eq(decks.id, deck.id), eq(decks.userId, userId)));
    return true;
  });
}
