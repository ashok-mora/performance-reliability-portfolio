import Image from "next/image";
import {
  credentials,
  recognitionIntro,
  recognitionItems,
} from "@/lib/recognition";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

function renderCopy(text: string) {
  const parts = text.split(/(\*[^*]+\*)/g);
  return parts.map((part, index) =>
    part.startsWith("*") && part.endsWith("*") ? (
      <em key={`${part}-${index}`}>{part.slice(1, -1)}</em>
    ) : (
      part
    ),
  );
}

export function CredentialStrip() {
  return (
    <section aria-label="Professional credentials" className="border-b border-border">
      <ul className="mx-auto grid max-w-6xl gap-px bg-border sm:grid-cols-2 lg:grid-cols-4">
        {credentials.map((item) => (
          <li key={item.label} className="bg-background px-4 py-4 sm:px-6 sm:py-5">
            <p className="text-sm font-medium tracking-tight">{item.label}</p>
            <p className="mt-1 font-mono text-xs text-muted-foreground">{item.detail}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function RecognitionCards() {
  return (
    <div className="mt-8 grid gap-4 lg:grid-cols-2">
      {recognitionItems.map((item) => (
        <Card key={item.id} id={item.id} className="h-full">
          <CardHeader>
            <p className="font-mono text-[11px] tracking-widest text-primary uppercase">
              {item.kicker} · {item.year}
            </p>
            <CardTitle className="text-base leading-snug">{item.title}</CardTitle>
            <CardDescription className="space-y-3">
              {item.body.map((paragraph) => (
                <p key={paragraph}>{renderCopy(paragraph)}</p>
              ))}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-muted-foreground">
            {item.image ? (
              <div className="relative overflow-hidden rounded-lg border border-border">
                <Image
                  src={item.image.src}
                  alt={item.image.alt}
                  width={item.image.width}
                  height={item.image.height}
                  className="h-auto w-full object-cover"
                />
              </div>
            ) : null}
            <p className="font-mono text-xs">{item.secondary}</p>
            {item.note ? <p className="text-xs leading-5">{item.note}</p> : null}
            {item.href ? (
              <a
                href={item.href}
                className="inline-flex min-h-11 items-center underline decoration-primary/50"
                target="_blank"
                rel="noopener noreferrer"
              >
                Publication
              </a>
            ) : null}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

export function RecognitionSection({
  compactIntro = false,
  heading: Heading = "h2",
  className,
}: {
  compactIntro?: boolean;
  heading?: "h1" | "h2";
  className?: string;
}) {
  return (
    <section id="recognition" className={cn("scroll-mt-24", className)}>
      <p className="font-mono text-xs tracking-widest text-muted-foreground uppercase">
        Community
      </p>
      <Heading
        className={
          Heading === "h1"
            ? "mt-2 text-3xl font-semibold tracking-tight"
            : "mt-2 text-2xl font-semibold tracking-tight"
        }
      >
        Professional Recognition & Technical Community
      </Heading>
      <p
        className={
          compactIntro
            ? "mt-3 max-w-2xl text-sm leading-6 text-muted-foreground"
            : "mt-4 max-w-3xl text-base leading-7 text-muted-foreground"
        }
      >
        {recognitionIntro}
      </p>
      <RecognitionCards />
    </section>
  );
}
