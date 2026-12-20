import type { Metadata } from "next";
import { RecognitionSection } from "@/components/recognition";
import { site } from "@/lib/site";
import { recognitionIntro } from "@/lib/recognition";

export const metadata: Metadata = {
  title: "Professional Recognition & Technical Community",
  description: recognitionIntro,
  alternates: { canonical: `${site.url}/recognition` },
};

export default function RecognitionPage() {
  return (
    <article className="mx-auto max-w-6xl px-4 py-16">
      <RecognitionSection heading="h1" />
    </article>
  );
}
