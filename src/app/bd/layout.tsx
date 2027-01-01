import type { ReactNode } from "react";

export default function BdLayout({ children }: { children: ReactNode }) {
  return <div data-region="bd">{children}</div>;
}
