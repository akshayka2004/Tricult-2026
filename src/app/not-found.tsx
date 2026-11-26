import Link from "next/link";
import { Wordmark } from "@/components/shared/Wordmark";

export default function NotFound() {
  return (
    <main className="flex min-h-svh flex-col items-center justify-center gap-6 bg-purple px-4 text-center text-cream">
      <Wordmark className="text-5xl" />
      <h1 className="section-title">Not in the bag</h1>
      <p className="max-w-[40ch] text-lg font-medium">
        That page does not exist. The festival is on the front page.
      </p>
      <Link className="btn btn-primary" href="/">
        Go to the front page
      </Link>
    </main>
  );
}
