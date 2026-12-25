"use server";

import { ConnectToDatabase, Course, Order, Review, User } from "@/lib/db";
import { OrderStatus } from "@/types/order";
import { auth } from "@clerk/nextjs/server";
import { Types } from "mongoose";

type CreateReviewParams = {
  courseId: string;
  rating: number;
  content?: string;
};

export async function createReview({
  courseId,
  rating,
  content = "",
}: CreateReviewParams) {
  try {
    await ConnectToDatabase();

    // 1. Kiểm tra người dùng đã đăng nhập
    const { userId } = await auth();

    if (!userId) {
      return {
        success: false,
        message: "Vui lòng đăng nhập để đánh giá khóa học.",
      };
    }

    // 2. Kiểm tra dữ liệu đầu vào
    if (!Types.ObjectId.isValid(courseId)) {
      return {
        success: false,
        message: "Khóa học không hợp lệ.",
      };
    }

    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      return {
        success: false,
        message: "Số sao đánh giá phải từ 1 đến 5.",
      };
    }
    if (typeof content !== "string") {
      return {
        success: false,
        message: "Nội dung đánh giá không hợp lệ.",
      };
    }
    const trimmedContent = content.trim();

    if (trimmedContent.length > 1000) {
      return {
        success: false,
        message: "Nội dung đánh giá không được vượt quá 1000 ký tự.",
      };
    }

    const courseObjectId = new Types.ObjectId(courseId);

    // 3. Tìm tài khoản trong database
    const user = await User.findOne({ clerkId: userId });

    if (!user) {
      return {
        success: false,
        message: "Không tìm thấy tài khoản người dùng.",
      };
    }

    // 4. Kiểm tra khóa học có tồn tại không
    const course = await Course.findById(courseObjectId);

    if (!course) {
      return {
        success: false,
        message: "Không tìm thấy khóa học.",
      };
    }

    // 5. Kiểm tra người dùng đã thanh toán khóa học chưa
    const paidOrder = await Order.findOne({
      user: user._id,
      course: courseObjectId,
      status: OrderStatus.PAID,
    });

    if (!paidOrder) {
      return {
        success: false,
        message: "Bạn cần mua khóa học thành công trước khi đánh giá.",
      };
    }

    // 6. Kiểm tra đánh giá đã tồn tại chưa
    const existingReview = await Review.findOne({
      user: user._id,
      course: courseObjectId,
    });

    if (existingReview && !existingReview._destroy) {
      return {
        success: false,
        message: "Bạn đã đánh giá khóa học này rồi.",
      };
    }

    let review;

    if (existingReview) {
      // 7a. Khôi phục đánh giá đã bị xóa mềm
      review = await Review.findByIdAndUpdate(
        existingReview._id,
        {
          $set: {
            rating,
            content: trimmedContent,
            _destroy: false,
          },
        },
        {
          new: true,
          runValidators: true,
        },
      );
    } else {
      // 7b. Tạo đánh giá mới
      review = await Review.create({
        course: courseObjectId,
        user: user._id,
        rating,
        content: trimmedContent,
      });
    }

    // 8. Tính lại điểm trung bình và số lượng đánh giá
    const [ratingStats] = await Review.aggregate([
      {
        $match: {
          course: courseObjectId,
          _destroy: false,
        },
      },
      {
        $group: {
          _id: null,
          average: { $avg: "$rating" },
          count: { $sum: 1 },
        },
      },
    ]);

    await Course.findByIdAndUpdate(courseObjectId, {
      $set: {
        ratingAverage: ratingStats?.average ?? 0,
        ratingCount: ratingStats?.count ?? 0,
      },
    });

    return {
      success: true,
      message: "Đánh giá khóa học thành công.",
      review: JSON.parse(JSON.stringify(review)),
    };
  } catch (error) {
    console.error("Create review error:", error);

    // Trường hợp vi phạm unique index
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === 11000
    ) {
      return {
        success: false,
        message: "Bạn đã đánh giá khóa học này rồi.",
      };
    }

    return {
      success: false,
      message: "Đã xảy ra lỗi khi đánh giá khóa học.",
    };
  }
}
