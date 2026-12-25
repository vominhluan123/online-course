"use server";

import { ConnectToDatabase, Course, Review } from "@/lib/db";
import { Types } from "mongoose";

type GetCourseReviewsParams = {
  courseId: string;
  page?: number;
  pageSize?: number;
};

export async function getCourseReviews({
  courseId,
  page = 1,
  pageSize = 10,
}: GetCourseReviewsParams) {
  try {
    await ConnectToDatabase();

    // 1. Kiểm tra Course ID
    if (!Types.ObjectId.isValid(courseId)) {
      return {
        success: false,
        message: "Khóa học không hợp lệ.",
        reviews: [],
        pagination: null,
      };
    }

    // 2. Kiểm tra trang và số lượng đánh giá mỗi trang
    const currentPage = Number.isInteger(page) && page > 0 ? page : 1;

    const limit =
      Number.isInteger(pageSize) && pageSize > 0 ? Math.min(pageSize, 20) : 10;

    const courseObjectId = new Types.ObjectId(courseId);

    // 3. Kiểm tra khóa học có tồn tại không
    const course = await Course.findOne({
      _id: courseObjectId,
      _destroy: false,
    }).select("_id");

    if (!course) {
      return {
        success: false,
        message: "Không tìm thấy khóa học.",
        reviews: [],
        pagination: null,
      };
    }

    // 4. Lấy tổng số đánh giá chưa bị xóa
    const totalReviews = await Review.countDocuments({
      course: courseObjectId,
      _destroy: false,
    });

    // 5. Tính vị trí bắt đầu lấy dữ liệu
    const skip = (currentPage - 1) * limit;

    // 6. Lấy danh sách đánh giá
    const reviews = await Review.find({
      course: courseObjectId,
      _destroy: false,
    })
      .populate({
        path: "user",
        select: "name username avatar",
      })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean();

    // 7. Tính tổng số trang
    const totalPages = Math.ceil(totalReviews / limit);

    return {
      success: true,
      reviews: JSON.parse(JSON.stringify(reviews)),
      pagination: {
        currentPage,
        pageSize: limit,
        totalReviews,
        totalPages,
        hasNextPage: currentPage < totalPages,
        hasPreviousPage: currentPage > 1,
      },
    };
  } catch (error) {
    console.error("Get course reviews error:", error);

    return {
      success: false,
      message: "Không thể lấy danh sách đánh giá.",
      reviews: [],
      pagination: null,
    };
  }
}
