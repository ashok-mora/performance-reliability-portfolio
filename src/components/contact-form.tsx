"use client";

import { useState } from "react";
import { site } from "@/lib/site";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export function ContactForm() {
  const [name, setName] = useState("");
  const [org, setOrg] = useState("");
  const [intent, setIntent] = useState("collaboration");
  const [message, setMessage] = useState("");

  const subject = encodeURIComponent(`[${intent}] ${name || "Hello"} — ${site.name}`);
  const body = encodeURIComponent(
    `${message}\n\n—\n${name}${org ? ` · ${org}` : ""}`,
  );
  const href = `mailto:${site.email}?subject=${subject}&body=${body}`;

  return (
    <form
      className="mt-10 grid gap-5"
      onSubmit={(e) => {
        e.preventDefault();
        window.location.href = href;
      }}
    >
      <div>
        <Label htmlFor="name">Name</Label>
        <Input
          id="name"
          className="mt-1.5"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />
      </div>
      <div>
        <Label htmlFor="org">Organization</Label>
        <Input
          id="org"
          className="mt-1.5"
          value={org}
          onChange={(e) => setOrg(e.target.value)}
        />
      </div>
      <div>
        <Label htmlFor="intent">Intent</Label>
        <select
          id="intent"
          className="mt-1.5 h-8 w-full rounded-lg border border-input bg-transparent px-2.5 text-sm"
          value={intent}
          onChange={(e) => setIntent(e.target.value)}
        >
          <option value="speaking">Speaking</option>
          <option value="media">Media commentary</option>
          <option value="collaboration">Technical collaboration</option>
          <option value="advisory">Advisory conversation</option>
        </select>
      </div>
      <div>
        <Label htmlFor="message">Message</Label>
        <Textarea
          id="message"
          className="mt-1.5 min-h-32"
          required
          value={message}
          onChange={(e) => setMessage(e.target.value)}
        />
      </div>
      <p className="text-xs text-muted-foreground">
        Submit opens your local email application with a draft. If nothing
        happens, use the copy-email control on this page.
      </p>
      <Button type="submit">Open email draft</Button>
    </form>
  );
}
