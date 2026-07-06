import { Suspense } from "react";

import SecurityLoading from "./loading";
import { SecurityContent } from "./security-content";

export const metadata = {
  title: "Seguridad — Medialab OS Hub",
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
