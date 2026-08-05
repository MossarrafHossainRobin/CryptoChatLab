import ProtectedPage from "@/components/auth/ProtectedPage";
import ProfileFeature from "@/components/profile/ProfileFeature";

export const metadata = {
  title: "Student Profile",
  description:
    "View your CryptoChat account, saved learning progress and completed challenges.",
};

export default function ProfilePage() {
  return (
    <ProtectedPage
      title="Login required for Profile"
      description="Log in to view your account, completed lessons, challenge points and saved cryptography activities."
    >
      <ProfileFeature />
    </ProtectedPage>
  );
}