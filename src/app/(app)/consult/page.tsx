import { Suspense } from "react";
import { buildMetadata } from "@/lib/seo";
import { PageBones } from "@/services/app/_components";
import Consult from "@/services/app/page/consult";

export const metadata = buildMetadata({ title: "상담 신청", description: "상담 업무와 일시를 선택하고 원하는 경우 사업자 유형과 신고일을 신청서에 포함할 수 있습니다.", path: "/consult" });

export default function Page() {
  return (
    <Suspense fallback={<PageBones />}>
      <Consult />
    </Suspense>
  );
}
