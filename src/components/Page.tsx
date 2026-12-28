import { ViewTransition } from "react";
import { Footer } from "./Footer";

/** Every route renders inside this, so route changes run the light-bar wipe. */
export function Page({ children }: { children: React.ReactNode }) {
  return (
    <ViewTransition enter="page" exit="page" default="none">
      <div className="overflow-x-clip bg-ink">
        <main id="main">{children}</main>
        <Footer />
      </div>
    </ViewTransition>
  );
}
