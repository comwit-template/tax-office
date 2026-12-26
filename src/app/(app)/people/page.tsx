import { Suspense } from "react";
import { buildMetadata } from "@/lib/seo";
import { PageBones } from "@/services/app/_components";
import People from "@/services/app/page/people";

export const metadata = buildMetadata({ title: "세무사", description: "세무사별 담당 업무와 요일별 상담 시간을 안내합니다.", path: "/people" });

export default function Page() {
  return (
    <Suspense fallback={<PageBones />}>
      <People />
    </Suspense>
  );
}
