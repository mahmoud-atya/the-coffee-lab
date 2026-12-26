import type { Metadata, Viewport } from "next";
import { DM_Mono, Fraunces, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { StoreProvider } from "@/components/store-provider";
import { GOOGLE, LAB, SITE_URL } from "@/lib/site";

const fraunces = Fraunces({ subsets: ["latin"], variable: "--font-fraunces", display: "swap" });
const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-jakarta", display: "swap" });
const dmMono = DM_Mono({ weight: ["400", "500"], subsets: ["latin"], variable: "--font-dm-mono", display: "swap" });

const TITLE = "The Coffee Lab — Book an Offer, Pick It Up or Sit In | Astoria, NYC";
const DESCRIPTION =
  "A Cup Above The Rest. Book café offers, choose pickup or dine-in, reserve a table and browse the full menu of specialty coffee, matcha, pastries and all-day brunch at 34-20 31st Ave, Astoria.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: TITLE, template: "%s · The Coffee Lab" },
  description: DESCRIPTION,
  applicationName: "The Coffee Lab",
  keywords: [
    "The Coffee Lab",
    "Coffee Lab Astoria",
    "coffee offers Astoria",
    "specialty coffee Queens NYC",
    "matcha Astoria",
    "brunch Astoria",
    "Nutella frappé",
    "Chagaccino",
    "reserve a table Astoria",
    "34-20 31st Ave",
  ],
  alternates: { canonical: "/" },
  manifest: "/manifest.webmanifest",
  icons: {
    icon: [
      { url: "/brand/logo-circle.png", type: "image/png", sizes: "512x512" },
      { url: "/icon.svg", type: "image/svg+xml" },
    ],
    shortcut: ["/favicon.ico"],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180" }],
  },
  openGraph: {
    type: "website",
    siteName: "The Coffee Lab",
    title: TITLE,
    description: "Book an offer, pick it up at the bar or sit in with it. Specialty coffee and all-day brunch on the corner of 31st Ave, Astoria.",
    url: SITE_URL,
    locale: "en_US",
    images: [{ url: "/og.jpg", width: 1200, height: 630, alt: "The Coffee Lab — A Cup Above The Rest, Astoria NYC" }],
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: "Book an offer, pick it up or sit in. Specialty coffee, matcha and brunch in Astoria, Queens.",
    images: ["/og.jpg"],
  },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large" } },
};

export const viewport: Viewport = {
  themeColor: "#0c0c0c",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

const FONT_VARS = `${fraunces.variable} ${jakarta.variable} ${dmMono.variable}`;

const JSON_LD = JSON.stringify({
  "@context": "https://schema.org",
  "@type": "CafeOrCoffeeShop",
  "@id": `${SITE_URL}/#cafe`,
  name: "The Coffee Lab",
  alternateName: "Coffee Lab Astoria",
  slogan: "A Cup Above The Rest",
  description: DESCRIPTION,
  url: SITE_URL,
  image: [`${SITE_URL}/og.jpg`, `${SITE_URL}/lab/spread-window.webp`, `${SITE_URL}/lab/cafe-facade.webp`],
  logo: `${SITE_URL}/brand/logo-circle.png`,
  telephone: LAB.phone,
  priceRange: "$10–20",
  currenciesAccepted: "USD",
  servesCuisine: ["Coffee", "Matcha", "Brunch", "Bakery", "Açaí bowls"],
  menu: `${SITE_URL}/menu/`,
  hasMenu: `${SITE_URL}/menu/`,
  acceptsReservations: true,
  potentialAction: [
    {
      "@type": "OrderAction",
      target: { "@type": "EntryPoint", urlTemplate: `${SITE_URL}/offers/`, inLanguage: "en-US" },
      deliveryMethod: ["http://purl.org/goodrelations/v1#PickUp", "http://purl.org/goodrelations/v1#Delivery"],
    },
    {
      "@type": "ReserveAction",
      target: { "@type": "EntryPoint", urlTemplate: `${SITE_URL}/reserve/`, inLanguage: "en-US" },
      result: { "@type": "Reservation", name: "Table at The Coffee Lab" },
    },
  ],
  address: {
    "@type": "PostalAddress",
    streetAddress: "34-20 31st Ave",
    addressLocality: "Astoria",
    addressRegion: "NY",
    postalCode: "11106",
    addressCountry: "US",
  },
  geo: { "@type": "GeoCoordinates", latitude: LAB.geo.lat, longitude: LAB.geo.lng },
  hasMap: LAB.mapUrl,
  openingHoursSpecification: [
    { "@type": "OpeningHoursSpecification", dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"], opens: "06:00", closes: "21:00" },
  ],
  aggregateRating: {
    "@type": "AggregateRating",
    ratingValue: String(GOOGLE.rating),
    reviewCount: String(GOOGLE.count),
    bestRating: "5",
    worstRating: "1",
  },
  sameAs: [LAB.instagram, LAB.tiktok],
  makesOffer: [
    { "@type": "Offer", name: "The Lab Pair", price: "17.00", priceCurrency: "USD" },
    { "@type": "Offer", name: "Matcha Hour", price: "18.50", priceCurrency: "USD" },
    { "@type": "Offer", name: "The Breakfast Run", price: "15.00", priceCurrency: "USD" },
    { "@type": "Offer", name: "The Astoria Table", price: "38.00", priceCurrency: "USD" },
  ],
});

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={FONT_VARS} suppressHydrationWarning>
      <head>
        <link rel="preload" as="image" href="/lab/storefront-poster.webp" type="image/webp" fetchPriority="high" />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON_LD }} />
      </head>
      <body className="font-sans antialiased">
        <StoreProvider>{children}</StoreProvider>
      </body>
    </html>
  );
}
