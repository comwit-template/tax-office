import { Suspense } from "react";
import { buildMetadata } from "@/lib/seo";
import { PageBones } from "@/services/app/_components";
import Consult from "@/services/app/page/consult";

export const metadata = buildMetadata({ title: "상담 신청", description: "맡길 일과 시각을 고르고, 장부에서 고른 사업 모양을 함께 담아 신청하세요.", path: "/consult" });

export default function Page() {
  return (
    <Suspense fallback={<PageBones />}>
      <Consult />
    </Suspense>
  );
}
