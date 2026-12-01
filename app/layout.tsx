import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import PageLayout from "./components/PageLayout";

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
  display: "swap",
});

const SITE_URL = "https://aptro.vercel.app";
const APP_URL =
  "https://play.google.com/store/apps/details?id=com.hirenmasaliya.aptro";
const AUTHOR_URL = "https://hirenmasaliya.vercel.app/";

const APP_TITLE = "Best GST Billing App for Small Businesses | Aptro";
const APP_DESCRIPTION =
  "Aptro is a GST billing, inventory, B2B order, digital khata, and staff management app for Indian small businesses, wholesalers, retailers, and freelancers.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  applicationName: "Aptro",
  category: "Business & Finance Software",

  verification: {
    google: "ujepGveDMXYuesLNDXExdHvx6bJVO6a9MODRvUAt4kg",
  },

  title: {
    default: APP_TITLE,
    template: "%s | Aptro",
  },

  description: APP_DESCRIPTION,

  keywords: [
    "GST billing app India",
    "GST invoice app for small business",
    "inventory and stock management app",
    "B2B order management app",
    "digital khata and udhar tracker",
    "staff attendance and payroll app",
    "Aptro app",
    "Hiren Masaliya",
  ],

  authors: [{ name: "Hiren Masaliya", url: AUTHOR_URL }],
  creator: "Hiren Masaliya",
  publisher: "Aptro",

  // Keep page-specific canonicals on child routes so each page sets its own alternates.canonical
  appLinks: {
    android: {
      url: APP_URL,
      package: "com.hirenmasaliya.aptro",
      app_name: "Aptro",
    },
    web: {
      url: SITE_URL,
      should_fallback: true,
    },
  },

  // Keep page-specific openGraph.url on child routes
  openGraph: {
    type: "website",
    locale: "en_IN",
    siteName: "Aptro",
    title: APP_TITLE,
    description: APP_DESCRIPTION,
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Aptro GST Billing, Inventory and Order Management App for Indian Businesses",
      },
    ],
  },

  twitter: {
    card: "summary_large_image",
    title: APP_TITLE,
    description: APP_DESCRIPTION,
    images: ["/og-image.png"],
  },

  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },

  other: {
    "google-play-app": "app-id=com.hirenmasaliya.aptro",
  },
};

const structuredDataGraph = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${SITE_URL}/#organization`,
      name: "Aptro",
      url: SITE_URL,
      logo: `${SITE_URL}/aptro_logo.png`,
      founder: {
        "@type": "Person",
        "@id": `${SITE_URL}/#founder`,
        name: "Hiren Masaliya",
        url: AUTHOR_URL,
      },
      sameAs: [
        APP_URL,
        "https://www.instagram.com/aptroapp",
        "https://www.facebook.com/aptroapp",
        "https://twitter.com/aptro_app",
        "https://www.linkedin.com/company/aptro",
      ],
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      url: SITE_URL,
      name: "Aptro",
      description: APP_DESCRIPTION,
      inLanguage: "en-IN",
      publisher: {
        "@id": `${SITE_URL}/#organization`,
      },
    },
    {
      "@type": "SoftwareApplication",
      "@id": `${SITE_URL}/#software`,
      name: "Aptro",
      applicationCategory: "BusinessApplication",
      applicationSubCategory: "GST Billing, Inventory & Accounting App",
      operatingSystem: "Android, Web",
      inLanguage: "en-IN",
      countriesSupported: "IN",
      description: APP_DESCRIPTION,
      url: SITE_URL,
      downloadUrl: APP_URL,
      installUrl: APP_URL,
      publisher: {
        "@id": `${SITE_URL}/#organization`,
      },
      author: {
        "@id": `${SITE_URL}/#founder`,
      },
      offers: {
        "@type": "Offer",
        price: "0",
        priceCurrency: "INR",
        availability: "https://schema.org/OnlineOnly",
      },
      featureList: [
        "GST and non-GST invoicing",
        "Inventory and stock tracking",
        "B2B order management",
        "Customer and vendor ledger tracking",
        "Payment and outstanding balance monitoring",
        "Staff attendance and payroll support",
      ],
      sameAs: [
        APP_URL,
        "https://www.instagram.com/aptroapp",
        "https://www.facebook.com/aptroapp",
        "https://twitter.com/aptro_app",
        "https://www.linkedin.com/company/aptro",
      ],
    },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en-IN"
      className={`${plusJakartaSans.variable} scroll-smooth`}
    >
      <body className="bg-[#FAFBFD] font-sans text-[#0F172A] antialiased selection:bg-[#D3E3FD] selection:text-[#041E49]">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(structuredDataGraph).replace(
              /</g,
              "\\u003c"
            ),
          }}
        />
        <PageLayout>{children}</PageLayout>
      </body>
    </html>
  );
}