import type { Metadata } from "next";
import { GalleryGrid } from "@/components/GalleryGrid";
import { Page } from "@/components/Page";
import { PageHero } from "@/components/PageHero";

export const metadata: Metadata = { title: "Gallery", description: "Audio, interior and wheel details from Dark Side Innovations in Dallas, Texas." };

export default function Gallery() {
  return (
    <Page>
      <PageHero title="Gallery" lead="Pick a photo and step inside it." />
      <GalleryGrid />
    </Page>
  );
}
