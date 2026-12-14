"use client";

import {
  ArrowLeftIcon,
  ArrowRightIcon,
  RotateCcwIcon,
  ShuffleIcon,
} from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import type { StudyDeck } from "@/lib/db/queries/decks";

type StudyCard = StudyDeck["cards"][number];

function shuffled<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function StudySession({ deck }: { deck: StudyDeck }) {
  const [order, setOrder] = useState<StudyCard[]>(deck.cards);
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);

  const total = order.length;
  const finished = total > 0 && index >= total;
  const current = order[index];

  const flip = useCallback(() => setFlipped((value) => !value), []);

  const next = useCallback(() => {
    setFlipped(false);
    setIndex((value) => Math.min(value + 1, total));
  }, [total]);

  const previous = useCallback(() => {
    setFlipped(false);
    setIndex((value) => Math.max(value - 1, 0));
  }, []);

  function restart(cards: StudyCard[]) {
    setOrder(cards);
    setIndex(0);
    setFlipped(false);
  }

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      const target = event.target as HTMLElement | null;
      if (target?.closest("button, a, input, textarea, select")) return;
      if (event.metaKey || event.ctrlKey || event.altKey) return;

      if (event.key === " " || event.key === "Enter") {
        event.preventDefault();
        if (!finished) flip();
      } else if (event.key === "ArrowRight") {
        if (!finished) next();
      } else if (event.key === "ArrowLeft") {
        previous();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [finished, flip, next, previous]);

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-6">
      <div className="flex flex-col gap-1">
        <Button
          variant="link"
          size="sm"
          className="w-fit px-0"
          nativeButton={false}
          render={<Link href="/dashboard" />}
        >
          <ArrowLeftIcon data-icon="inline-start" />
          Back to dashboard
        </Button>
        <h1 className="text-3xl font-bold tracking-tight">{deck.name}</h1>
        {deck.description && (
          <p className="text-muted-foreground">{deck.description}</p>
        )}
      </div>

      {total === 0 ? (
        <Card>
          <CardContent className="py-8 text-center text-muted-foreground">
            This deck doesn&apos;t have any cards yet.
          </CardContent>
        </Card>
      ) : finished ? (
        <Card>
          <CardContent className="flex flex-col items-center gap-4 py-12 text-center">
            <h2 className="text-2xl font-semibold">Deck complete!</h2>
            <p className="text-muted-foreground">
              You went through all {total} {total === 1 ? "card" : "cards"}.
            </p>
            <div className="flex flex-wrap justify-center gap-2">
              <Button onClick={() => restart(order)}>
                <RotateCcwIcon data-icon="inline-start" />
                Study again
              </Button>
              <Button variant="outline" onClick={() => restart(shuffled(order))}>
                <ShuffleIcon data-icon="inline-start" />
                Shuffle &amp; restart
              </Button>
              <Button
                variant="ghost"
                nativeButton={false}
                render={<Link href="/dashboard" />}
              >
                Back to dashboard
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        <>
          <div className="flex items-center justify-between text-sm text-muted-foreground">
            <span>
              Card {index + 1} of {total}
            </span>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => restart(shuffled(order))}
            >
              <ShuffleIcon data-icon="inline-start" />
              Shuffle
            </Button>
          </div>

          <Progress
            value={((index + 1) / total) * 100}
            aria-label="Study progress"
          />

          <Card className="min-h-64 justify-center">
            <CardContent className="flex flex-col items-center gap-3 text-center">
              <Badge variant="secondary">{flipped ? "Back" : "Front"}</Badge>
              <p className="text-2xl font-semibold wrap-break-word whitespace-pre-wrap">
                {flipped ? current.back : current.front}
              </p>
            </CardContent>
            <CardFooter className="justify-center">
              <Button variant="outline" onClick={flip}>
                <RotateCcwIcon data-icon="inline-start" />
                Flip card
                <span className="text-xs text-muted-foreground">(Space)</span>
              </Button>
            </CardFooter>
          </Card>

          <div className="flex items-center justify-between gap-2">
            <Button
              variant="outline"
              onClick={previous}
              disabled={index === 0}
            >
              <ArrowLeftIcon data-icon="inline-start" />
              Previous
            </Button>
            <Button onClick={next}>
              {index === total - 1 ? "Finish" : "Next"}
              <ArrowRightIcon data-icon="inline-end" />
            </Button>
          </div>
        </>
      )}
    </div>
  );
}
