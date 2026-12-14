import { Show, SignInButton, SignUpButton } from "@clerk/nextjs";
import { Suspense } from "react";
import { Button } from "@/components/ui/button";

export default function Home() {
  return (
    // pb-14 offsets the 56px (h-14) header so content is centered on the full screen
    <main className="flex flex-1 flex-col items-center justify-center gap-6 bg-background px-4 pb-14 text-center text-foreground">
      <div className="flex flex-col items-center gap-2">
        <h1 className="text-5xl font-bold tracking-tight text-foreground">
          FlashyCardy
        </h1>
        <p className="text-lg text-muted-foreground">
          Your personal flashcard platform
        </p>
      </div>
      <Suspense>
        <Show when="signed-out">
          <div className="flex items-center gap-3">
            <SignInButton mode="modal">
              <Button variant="outline" size="lg">
                Sign in
              </Button>
            </SignInButton>
            <SignUpButton mode="modal">
              <Button size="lg">Sign up</Button>
            </SignUpButton>
          </div>
        </Show>
      </Suspense>
    </main>
  );
}
