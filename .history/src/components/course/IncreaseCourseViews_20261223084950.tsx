"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { increaseCourseViews } from "@/actions/course/increase-course-views";

type IncreaseCourseViewsProps = {
  slug: string;
};

const IncreaseCourseViews = ({ slug }: IncreaseCourseViewsProps) => {
  const router = useRouter();
  const hasCalled = useRef(false);

  useEffect(() => {
    if (hasCalled.current) return;

    hasCalled.current = true;

    const recordView = async () => {
      const result = await increaseCourseViews(slug);

      // Nếu lượt xem vừa được tăng, cập nhật lại dữ liệu trang
      if (result.counted) {
        router.refresh();
      }
    };

    recordView();
  }, [slug, router]);

  return null;
};

export default IncreaseCourseViews;
