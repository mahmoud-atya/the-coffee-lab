import type { Metadata } from "next";
import { GalleryPage } from "@/components/pages/gallery-page";

export const metadata: Metadata = {
  title: "Gallery — Real Photos from the Café",
  description:
    "Real photos of The Coffee Lab in Astoria: the room, the bar, signature drinks and the pastry case, straight from our Instagram and TikTok.",
  alternates: { canonical: "/gallery/" },
};

export default function Page() {
  return <GalleryPage />;
}
