import LoginScreen from "./LoginScreen";

export default async function LoginPage({ searchParams }) {
  const params = await searchParams;
  const requested = typeof params?.next === "string" ? params.next : "/learn";
  const nextPath = requested.startsWith("/") && !requested.startsWith("//") ? requested : "/learn";
  return <LoginScreen nextPath={nextPath} />;
}