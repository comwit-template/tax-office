import { Suspense } from "react";
import { buildMetadata } from "@/lib/seo";
import { PageBones } from "@/services/app/_components";
import Fees from "@/services/app/page/fees";

export const metadata = buildMetadata({ title: "수임료 안내", description: "세무 업무별 수임료 산정 기준을 안내합니다.", path: "/fees" });

export default function Page() {
  return (
    <Suspense fallback={<PageBones />}>
      <Fees />
    </Suspense>
  );
}
