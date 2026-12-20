import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { SiteShell } from "@/components/site-shell";
import { personSameAs, site } from "@/lib/site";
import { profilePhoto } from "@/lib/profile";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: `${site.name} | ${site.role} | IEEE Senior Member`,
    template: `%s · ${site.name}`,
  },
  description: site.description,
  authors: [{ name: site.name, url: `${site.url}/about` }],
  openGraph: {
    title: `${site.name} | ${site.role} | IEEE Senior Member`,
    description: site.description,
    type: "website",
    locale: "en_US",
    ...(profilePhoto.square
      ? {
          images: [
            {
              url: profilePhoto.square.src,
              width: profilePhoto.square.width,
              height: profilePhoto.square.height,
              alt: profilePhoto.alt,
            },
          ],
        }
      : {}),
  },
  twitter: {
    card: "summary_large_image",
    title: `${site.name} | ${site.role} | IEEE Senior Member`,
    description: site.description,
  },
  alternates: {
    types: {
      "application/rss+xml": [{ url: "/feed.xml", title: `${site.name} · Writing` }],
    },
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    url: `${site.url}/about`,
    mainEntity: {
      "@type": "Person",
      name: site.name,
      jobTitle: site.role,
      email: site.email,
      url: `${site.url}/about`,
      sameAs: personSameAs.length > 0 ? personSameAs : undefined,
      memberOf: {
        "@type": "Organization",
        name: "IEEE",
        url: "https://www.ieee.org",
      },
      ...(profilePhoto.square
        ? { image: `${site.url}${profilePhoto.square.src}` }
        : {}),
      knowsAbout: [
        "AIOps",
        "Performance Engineering",
        "Reliability Engineering",
        "Site Reliability Engineering",
        "Distributed Systems",
        "Observability",
        "Cloud Architecture",
        "Agentic AI",
      ],
    },
  };

  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} dark h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-background font-sans text-foreground">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <SiteShell>{children}</SiteShell>
      </body>
    </html>
  );
}
