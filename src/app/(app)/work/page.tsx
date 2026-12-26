import { Suspense } from "react";
import { buildMetadata } from "@/lib/seo";
import { PageBones } from "@/services/app/_components";
import Work from "@/services/app/page/work";

export const metadata = buildMetadata({ title: "맡는 일", description: "장부 기장, 부가가치세, 종합소득세, 법인세, 급여와 원천세 업무별 일정과 상담 준비 서류를 안내합니다.", path: "/work" });

export default function Page() {
  return (
    <Suspense fallback={<PageBones />}>
      <Work />
    </Suspense>
  );
}
