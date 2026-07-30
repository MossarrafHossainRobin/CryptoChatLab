import AppShell from "@/components/layout/AppShell";
import ChatFeature from "@/components/chat/ChatFeature";

export default function ChatPage() {
  return <AppShell requireAuth title="Cryptography Messenger" subtitle="Private conversations, encrypted learning and live simulation" flush><ChatFeature /></AppShell>;
}
