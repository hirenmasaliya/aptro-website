import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Student Partner Program – Earn Money Online by Referring Shops",
  description:
    "Join the Aptro student partner program. Refer local shops to our GST billing app, earn commission on every plan and renewal. Free to join, no targets.",
  alternates: { canonical: "/join" },
  openGraph: {
    type: "website",
    url: "/join",
    siteName: "Aptro",
    locale: "en_IN",
    title: "Aptro Student Partner Program – Earn Money Online as a Student",
    description:
      "Refer shops to Aptro's GST billing app and earn commission on activation and renewals. Free to join.",
    images: [
      { url: "/og-image.png", width: 1200, height: 630, alt: "Aptro Student Partner Program" },
    ],
  },
};

export default function JoinLayout({ children }: { children: React.ReactNode }) {
  return children;
}