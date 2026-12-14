import { auth } from "@clerk/nextjs/server";
import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";

import { Skeleton } from "@/components/ui/skeleton";
import { getDeckWithCards } from "@/lib/db/queries/decks";
import { deckIdSchema } from "@/lib/validation/deck";

import { StudySession } from "./study-session";

export const metadata: Metadata = {
  title: "Study | FlashyCardy",
};

export default function StudyPage({
  params,
}: PageProps<"/dashboard/decks/[deckId]/study">) {
  return (
    <main className="flex flex-1 flex-col gap-6 bg-background px-4 py-8 text-foreground sm:px-8">
      <Suspense fallback={<StudySkeleton />}>
        {params.then(({ deckId }) => (
          <StudyContent deckId={deckId} />
        ))}
      </Suspense>
    </main>
  );
}

async function StudyContent({ deckId }: { deckId: string }) {
  const { userId } = await auth();
  if (!userId) {
    redirect("/");
  }

  const parsedId = deckIdSchema.safeParse(deckId);
  if (!parsedId.success) {
    notFound();
  }

  const deck = await getDeckWithCards(userId, parsedId.data);
  if (!deck) {
    notFound();
  }

  return <StudySession deck={deck} />;
}

function StudySkeleton() {
  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-6">
      <Skeleton className="h-8 w-1/2" />
      <Skeleton className="h-64 rounded-xl" />
      <Skeleton className="h-8 w-full" />
    </div>
  );
}
