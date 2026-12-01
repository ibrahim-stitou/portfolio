import type { ReactNode } from "react";
import { buildMetadata, RootShell } from "@/components/Document";
import { fr } from "@/content/fr";

export { viewport } from "@/components/Document";
export const metadata = buildMetadata(fr);

export default function FrenchLayout({ children }: { children: ReactNode }) {
  return <RootShell dict={fr}>{children}</RootShell>;
}
