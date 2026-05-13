import { redirect } from "next/navigation";

export default function AppChainRedirectPage() {
  redirect("/chain/dashboard");
}
