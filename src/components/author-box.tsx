import Link from "next/link";
import { site } from "@/lib/site";
import { ProfileAvatar } from "@/components/profile-photo";

export function AuthorBox() {
  return (
    <aside className="mt-12 flex items-center gap-4 rounded-xl border border-border bg-card p-4">
      <ProfileAvatar size={56} />
      <div>
        <p className="text-sm font-medium">
          <Link href="/about" className="underline decoration-primary/50">
            {site.name}
          </Link>
        </p>
        <p className="text-sm text-muted-foreground">
          {site.role} · {site.title}
        </p>
      </div>
    </aside>
  );
}
