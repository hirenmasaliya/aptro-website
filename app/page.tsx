import type { Metadata } from "next";
import HomeClient from "./components/HomeClient";

export const metadata: Metadata = {
  title: {
    absolute: "Best GST Billing App for Small Businesses | Aptro",
  },
  description:
    "Looking for the best GST billing app? Aptro helps small businesses create GST invoices, manage inventory, track orders and monitor payments in one simple app.",
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: "/",
    siteName: "Aptro",
    locale: "en_IN",
    title: "Best GST Billing App for Small Businesses | Aptro",
    description:
      "Create GST invoices, manage inventory, track orders and monitor payments in one simple app.",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Aptro GST Billing, Inventory and Order Management App",
      },
    ],
  },
};

export default function Page() {
  return <HomeClient />;
}