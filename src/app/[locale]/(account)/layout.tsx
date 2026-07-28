import { AppError } from "@lib/server/errors";
import { createRequestContext } from "@lib/server/context";
import { isRedirectError } from "next/dist/client/components/redirect-error";
import { redirect } from "next/navigation";

export default async function AccountLayout({ children }: { children: React.ReactNode }) {
  try {
    await createRequestContext();
  } catch (err) {
    if (isRedirectError(err)) throw err;

    if (err instanceof AppError) {
      if (err.code === "ACCOUNT_BANNED") redirect("/banned");
      if (err.code === "ACCOUNT_DELETED") redirect("/deleted");
    }
    redirect("/login");
  }

  return <>{children}</>;
}
