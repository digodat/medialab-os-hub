import { Suspense } from "react";

import SecurityLoading from "./loading";
import { SecurityContent } from "./security-content";

export const metadata = {
  title: "Seguridad — Media Ledger Hub",
};

export default function SecurityPage() {
  return (
    <div className="py-16">
      <Suspense fallback={<SecurityLoading />}>
        <SecurityContent />
      </Suspense>
    </div>
  );
}
