import AppShell from "@/components/layout/AppShell";
import AlgorithmLab from "@/components/lab/AlgorithmLab";

export default function LabPage() {
  return <AppShell title="Algorithm Laboratory" subtitle="Run deterministic JavaScript implementations and inspect each stage"><AlgorithmLab /></AppShell>;
}
