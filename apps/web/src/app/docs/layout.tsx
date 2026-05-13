import { DocsChrome } from "@/components/docs/docs-chrome";

export default function PublicDocsLayout({ children }: { children: React.ReactNode }) {
  return <DocsChrome>{children}</DocsChrome>;
}
