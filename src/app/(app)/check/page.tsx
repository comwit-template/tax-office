import { Suspense } from "react";
import { buildMetadata } from "@/lib/seo";
import { PageBones } from "@/services/app/_components";
import Check from "@/services/app/page/check";

export const metadata = buildMetadata({ title: "신청 확인", description: "신청번호와 전화번호로 상담 신청을 확인하세요.", path: "/check", noIndex: true });

export default function Page() {
  return (
    <Suspense fallback={<PageBones />}>
      <Check />
    </Suspense>
  );
}
