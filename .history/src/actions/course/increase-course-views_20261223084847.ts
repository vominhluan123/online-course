"use server";

import { ConnectToDatabase, Course } from "@/lib/db";
import { CourseStatus } from "@/types/course";
import { cookies } from "next/headers";

export async function increaseCourseViews(slug: string) {
  try {
    await ConnectToDatabase();

    // Tạo tên cookie riêng cho từng khóa học
    const cookieName = `viewed_course_${slug.replace(/[^a-zA-Z0-9_-]/g, "_")}`;

    const cookieStore = await cookies();

    // Nếu đã có cookie thì không tăng lượt xem nữa
    if (cookieStore.get(cookieName)) {
      return { success: true, counted: false };
    }

    // Chỉ tăng lượt xem cho khóa học đã được duyệt
    const course = await Course.findOneAndUpdate(
      {
        slug,
        status: CourseStatus.APPROVED,
        _destroy: false,
      },
      {
        $inc: { views: 1 },
      },
      {
        new: true,
        projection: { views: 1 },
      },
    ).lean();

    if (!course) {
      return { success: false, counted: false };
    }

    // Ghi nhớ lượt xem trong 24 giờ
    cookieStore.set(cookieName, "1", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24,
    });

    return {
      success: true,
      counted: true,
      views: course.views,
    };
  } catch (error) {
    console.error("Increase course views error:", error);
    return { success: false, counted: false };
  }
}
