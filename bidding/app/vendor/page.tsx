import { LoginScreen } from "@/components/auth/login-screen";

type PageProps = {
  searchParams: Promise<{ error?: string; registered?: string }>;
};

/** Carrier (vendor) sign-in — `/bidding/vendor` */
export default async function VendorLoginPage({ searchParams }: PageProps) {
  const params = (await searchParams) ?? {};
  return <LoginScreen persona="vendor" searchParams={params} />;
}