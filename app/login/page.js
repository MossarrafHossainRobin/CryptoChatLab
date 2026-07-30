import LoginScreen from "@/components/auth/LoginScreen";

export default async function LoginPage({ searchParams }) {
  const params = await searchParams;
  const requested = typeof params?.next === "string" ? params.next : "/chat";
  const nextPath = requested.startsWith("/") && !requested.startsWith("//") ? requested : "/chat";
  return <LoginScreen nextPath={nextPath} />;
}
