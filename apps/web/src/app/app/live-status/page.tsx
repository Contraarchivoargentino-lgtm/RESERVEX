import { LiveStatusBoard } from "@/components/operational/live-status-board";
import { SectionErrorBoundary } from "@/components/operational/section-error-boundary";

export default function LiveStatusPage() {
  return (
    <SectionErrorBoundary>
      <LiveStatusBoard variant="full" />
    </SectionErrorBoundary>
  );
}
