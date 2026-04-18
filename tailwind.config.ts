import { redirect } from "next/navigation";

// Root redirects to parts search for authenticated users;
// middleware handles the auth check and redirects to /auth/login if needed.
export default function Home() {
  redirect("/parts");
}
