import { Suspense } from "react";
import { buildMetadata } from "@/lib/seo";
import { PageBones } from "@/services/app/_components";
import People from "@/services/app/page/people";

export const metadata = buildMetadata({ title: "세무사", description: "누가 어떤 일을 맡고 무슨 요일에 상담하는지 보여 드려요.", path: "/people" });

export default function Page() {
  return (
    <Suspense fallback={<PageBones />}>
      <People />
    </Suspense>
  );
}
