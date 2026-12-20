/**
 * Author-approved community credentials. No membership numbers, scorecards,
 * publisher correspondence, or unpublished book links.
 */

export type RecognitionItem = {
  id: string;
  kicker: string;
  title: string;
  year: string;
  body: string[];
  secondary: string;
  note?: string;
  image?: {
    src: string;
    alt: string;
    width: number;
    height: number;
  };
  /** Set when a forthcoming item becomes a public URL. */
  href?: string;
};

export const credentials = [
  { label: "IEEE Senior Member", detail: "2026" },
  { label: "IEEE Technical Judge", detail: "Hack for Humanity 2026" },
  { label: "Technical Reviewer", detail: "BPB Publications" },
  { label: "AWS Certified", detail: "Solutions Architect – Associate" },
] as const;

export const professionalActivities =
  "IEEE Senior Member · Technical Judge · Technical Reviewer · Technical Speaker";

export const recognitionIntro =
  "Engineering practice is strengthened by contributing beyond day-to-day delivery — through peer evaluation, technical reviewing, speaking, and professional communities.";

export const recognitionItems: RecognitionItem[] = [
  {
    id: "ieee-senior-member",
    kicker: "Membership",
    title: "IEEE Senior Member · 2026",
    year: "2026",
    body: [
      "Elevated to IEEE Senior Member in 2026, a professional grade recognizing extensive experience, professional maturity, and documented achievements of significance.",
    ],
    secondary:
      "IEEE reports that approximately 10% of its members hold Senior Member grade.",
    note: "This is an IEEE membership grade. It is not an employer Staff or Principal engineering level.",
  },
  {
    id: "hack-for-humanity-2026",
    kicker: "Judging",
    title: "Technical Judge · IEEE Hack for Humanity 2026",
    year: "2026",
    body: [
      "Selected to serve as a Technical Judge for IEEE Hack for Humanity 2026: Beyond 2030, organized by the IEEE Charlotte Section.",
      "Independently evaluated technical projects across innovation, technical feasibility, implementation quality, real-world impact, trust and ethics, scalability, and adoption potential.",
    ],
    secondary: "IEEE Charlotte Section · October 2026",
  },
  {
    id: "bpb-deepfake-review",
    kicker: "Review",
    title: "Technical Reviewer · BPB Publications",
    year: "Forthcoming",
    body: [
      "Selected as a Technical Reviewer for the forthcoming book *Deepfake Truth in Synthetic Media* from BPB Publications.",
      "Performing chapter-level technical review focused on technical accuracy, currentness, clarity, architecture and AI/ML concepts, detection methodologies, cybersecurity, governance, and responsible AI.",
    ],
    secondary: "Final reviewer credit in the published book has been confirmed by the publisher.",
    note: "The book is not yet published. This is a forthcoming review assignment, not a published-reviewer credit.",
  },
  {
    id: "queen-city-lightning-talks",
    kicker: "Speaking",
    title: "IEEE Technical Speaker · Queen City Lightning Talks",
    year: "2026",
    body: [
      "Speaker at the IEEE Charlotte Section Queen City Lightning Talks, presenting on AI-assisted performance and reliability engineering and the use of specialized agents in engineering investigation and validation workflows.",
    ],
    secondary: "IEEE Charlotte Section · 2026",
  },
];
