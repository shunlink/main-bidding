import { LoginScreen } from "@/components/auth/login-screen";

type PageProps = {
  searchParams: Promise<{ error?: string; registered?: string }>;
};

/** Shipper (client) sign-in — `/bidding/client` */
export default async function ClientLoginPage({ searchParams }: PageProps) {
  const params = (await searchParams) ?? {};
  return <LoginScreen persona="client" searchParams={params} />;
}