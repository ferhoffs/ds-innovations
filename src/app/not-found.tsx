import Link from "next/link";
import { Page } from "@/components/Page";

export default function NotFound() {
  return (
    <Page>
      <section className="gutter flex min-h-[80svh] flex-col items-start justify-center pt-24">
        <h1 className="display metal text-[clamp(3rem,10vw,10rem)]">Wrong turn.</h1>
        <p className="mt-6 text-xl text-ash">This page does not exist. The shop does.</p>
        <Link href="/" className="btn btn-hot mt-8">Back to the start</Link>
      </section>
    </Page>
  );
}
