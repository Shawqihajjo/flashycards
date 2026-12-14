import { auth } from "@clerk/nextjs/server";
import { PencilIcon, PlayIcon } from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";

import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { getDecks } from "@/lib/db/queries/decks";
import { cn } from "@/lib/utils";

import { DeleteDeckButton } from "./delete-deck-button";

export async function DeckList() {
  // clerkMiddleware() alone doesn't protect routes, so check the session here.
  const { userId } = await auth();
  if (!userId) {
    redirect("/");
  }

  const decks = await getDecks(userId);

  if (decks.length === 0) {
    return (
      <p className="text-muted-foreground">
        You don&apos;t have any decks yet. Create your first one to get started.
      </p>
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {decks.map((deck) => (
        <Card key={deck.id} className="relative">
          <CardHeader>
            <CardTitle>
              {/* Stretched link: the ::after overlay makes the whole card clickable. */}
              <Link
                 href={`/dashboard/decks/${deck.id}/study`}
                className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-none focus-visible:after:rounded-xl focus-visible:after:ring-3 focus-visible:after:ring-ring/50"
              >
                {deck.name}
              </Link>
            </CardTitle>
            <CardDescription>
              {deck.description || "No description"}
            </CardDescription>
            <p className="pt-2 text-xs text-muted-foreground">
              {deck.cardCount} {deck.cardCount === 1 ? "card" : "cards"}
            </p>
          </CardHeader>
          <CardContent>
            <p className="text-xs text-muted-foreground">
              Updated{" "}
              <time dateTime={deck.updatedAt.toISOString()}>
                {deck.updatedAt.toLocaleDateString("en-US", {
                  year: "numeric",
                  month: "short",
                  day: "numeric",
                })}
              </time>
            </p>
          </CardContent>
          <CardFooter className="gap-2">
            <Link
              href={`/dashboard/decks/${deck.id}/study`}
              className={cn(buttonVariants({ size: "sm" }), "relative z-10")}
            >
              <PlayIcon data-icon="inline-start" />
              Study
            </Link>
            <Link
              href={`/dashboard/decks/${deck.id}/edit`}
              className={cn(
                buttonVariants({ size: "sm", variant: "outline" }),
                "relative z-10",
              )}
            >
              <PencilIcon data-icon="inline-start" />
              Edit
            </Link>
            <DeleteDeckButton
              deckId={deck.id}
              deckName={deck.name}
              className="relative z-10 ml-auto"
            />
          </CardFooter>
        </Card>
      ))}
    </div>
  );
}

export function DeckListSkeleton() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: 3 }, (_, i) => (
        <Skeleton key={i} className="h-28 rounded-xl" />
      ))}
    </div>
  );
}
