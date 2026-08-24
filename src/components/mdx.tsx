import { compileMDX } from "next-mdx-remote/rsc";
import remarkGfm from "remark-gfm";
import type {
  AnchorHTMLAttributes,
  HTMLAttributes,
  OlHTMLAttributes,
  ReactNode,
  TableHTMLAttributes,
  TdHTMLAttributes,
  ThHTMLAttributes,
} from "react";
import { LatencyHistogram } from "@/components/viz/latency-histogram";
import { QueueingCurve } from "@/components/viz/queueing-curve";
import { Callout } from "@/components/callout";
import { PelDiagram } from "@/components/pel-diagram";

function Pre({ children }: { children?: ReactNode }) {
  return (
    <pre className="overflow-x-auto rounded-lg border border-border bg-card p-4 text-sm leading-relaxed">
      {children}
    </pre>
  );
}

const components = {
  Callout,
  LatencyHistogram,
  QueueingCurve,
  PelDiagram,
  pre: Pre,
  h2: (props: HTMLAttributes<HTMLHeadingElement>) => (
    <h2 className="mt-12 scroll-mt-24 text-xl font-semibold tracking-tight" {...props} />
  ),
  h3: (props: HTMLAttributes<HTMLHeadingElement>) => (
    <h3 className="mt-8 scroll-mt-24 text-lg font-semibold tracking-tight" {...props} />
  ),
  p: (props: HTMLAttributes<HTMLParagraphElement>) => (
    <p className="mt-4 leading-7 text-muted-foreground" {...props} />
  ),
  ul: (props: HTMLAttributes<HTMLUListElement>) => (
    <ul className="mt-4 list-disc space-y-2 pl-5 text-muted-foreground" {...props} />
  ),
  ol: (props: OlHTMLAttributes<HTMLOListElement>) => (
    <ol className="mt-4 list-decimal space-y-2 pl-5 text-muted-foreground" {...props} />
  ),
  li: (props: HTMLAttributes<HTMLLIElement>) => (
    <li className="leading-7" {...props} />
  ),
  a: (props: AnchorHTMLAttributes<HTMLAnchorElement>) => (
    <a className="underline decoration-primary/50 underline-offset-4 hover:text-foreground" {...props} />
  ),
  blockquote: (props: HTMLAttributes<HTMLQuoteElement>) => (
    <blockquote
      className="mt-6 border-l-2 border-primary/60 pl-4 text-foreground italic"
      {...props}
    />
  ),
  code: (props: HTMLAttributes<HTMLElement>) => {
    const className = props.className ?? "";
    const inline = !className.includes("language-") && !className.includes("hljs");
    return (
      <code
        className={
          inline
            ? "rounded bg-muted px-1 py-0.5 font-mono text-[0.9em]"
            : "font-mono text-[0.9em]"
        }
        {...props}
      />
    );
  },
  table: (props: TableHTMLAttributes<HTMLTableElement>) => (
    <div className="mt-6 overflow-x-auto">
      <table className="w-full text-left text-sm" {...props} />
    </div>
  ),
  th: (props: ThHTMLAttributes<HTMLTableCellElement>) => (
    <th className="border-b border-border px-3 py-2 font-medium" {...props} />
  ),
  td: (props: TdHTMLAttributes<HTMLTableCellElement>) => (
    <td className="border-b border-border/60 px-3 py-2 text-muted-foreground" {...props} />
  ),
};

export async function renderMdx(source: string) {
  const { content } = await compileMDX({
    source,
    components,
    options: {
      parseFrontmatter: false,
      mdxOptions: {
        remarkPlugins: [remarkGfm],
      },
    },
  });
  return content;
}
