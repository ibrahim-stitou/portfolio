import type { ReactNode } from "react";
import { buildMetadata, RootShell } from "@/components/Document";
import { en } from "@/content/en";

export { viewport } from "@/components/Document";
export const metadata = buildMetadata(en);

export default function EnglishLayout({ children }: { children: ReactNode }) {
  return <RootShell dict={en}>{children}</RootShell>;
}
