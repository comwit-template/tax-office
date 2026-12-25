import { Suspense } from "react";
import { buildMetadata } from "@/lib/seo";
import { PageBones } from "@/services/app/_components";
import Fees from "@/services/app/page/fees";

export const metadata = buildMetadata({ title: "수임료 안내", description: "무엇을 보고 수임료를 정하는지 항목마다 적었어요.", path: "/fees" });

export default function Page() {
  return (
    <Suspense fallback={<PageBones />}>
      <Fees />
    </Suspense>
  );
}
