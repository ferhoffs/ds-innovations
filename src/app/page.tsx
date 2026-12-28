import { Brands } from "@/components/Brands";
import { GalleryStrip } from "@/components/GalleryStrip";
import { Page } from "@/components/Page";
import { Reviews } from "@/components/Reviews";
import { Showpiece } from "@/components/Showpiece";
import { Statement } from "@/components/Statement";
import { Visit } from "@/components/Visit";

export default function Home() {
  return (
    <Page>
      <Showpiece />
      <Statement />
      <GalleryStrip />
      <Brands />
      <Reviews />
      <Visit />
    </Page>
  );
}
