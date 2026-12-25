"use server";

import { ConnectToDatabase, Course, Order, Review, User } from "@/lib/db";
import { OrderStatus } from "@/types/order";
import { auth } from "@clerk/nextjs/server";
import { Types } from "mongoose";

type UpdateReviewParams = {
  reviewId: string;
  rating: number;
  content?: string;
};

export async function updateReview({
  reviewId,
  rating,
  content = "",
}: UpdateReviewParams) {
  try {
    await ConnectToDatabase();

    // 1. Kiểm tra đăng nhập
    const { userId } = await auth();

    if (!userId) {
      return {
        success: false,
        message: "Vui lòng đăng nhập để chỉnh sửa đánh giá.",
      };
    }

    // 2. Kiểm tra dữ liệu đầu vào
    if (!Types.ObjectId.isValid(reviewId)) {
      return {
        success: false,
        message: "Đánh giá không hợp lệ.",
      };
    }

    if (typeof content !== "string") {
      return {
        success: false,
        message: "Nội dung đánh giá không hợp lệ.",
      };
    }

    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      return {
        success: false,
        message: "Số sao phải từ 1 đến 5.",
      };
    }

    const trimmedContent = content.trim();

    if (trimmedContent.length > 1000) {
      return {
        success: false,
        message: "Nội dung không được vượt quá 1000 ký tự.",
      };
    }

    // 3. Tìm người dùng hiện tại
    const user = await User.findOne({ clerkId: userId });

    if (!user) {
      return {
        success: false,
        message: "Không tìm thấy tài khoản.",
      };
    }

    // 4. Tìm đánh giá thuộc về chính người dùng
    const review = await Review.findOne({
      _id: reviewId,
      user: user._id,
      _destroy: false,
    });

    if (!review) {
      return {
        success: false,
        message: "Không tìm thấy đánh giá hoặc bạn không có quyền chỉnh sửa.",
      };
    }

    // 5. Kiểm tra đơn hàng đã thanh toán
    const paidOrder = await Order.findOne({
      user: user._id,
      course: review.course,
      status: OrderStatus.PAID,
    });

    if (!paidOrder) {
      return {
        success: false,
        message: "Bạn không có quyền chỉnh sửa đánh giá này.",
      };
    }

    // 6. Cập nhật đánh giá
    review.rating = rating;
    review.content = trimmedContent;

    await review.save();

    // 7. Tính lại điểm trung bình và số lượng đánh giá
    const [ratingStats] = await Review.aggregate([
      {
        $match: {
          course: review.course,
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

    await Course.findByIdAndUpdate(review.course, {
      $set: {
        ratingAverage: ratingStats?.average ?? 0,
        ratingCount: ratingStats?.count ?? 0,
      },
    });

    return {
      success: true,
      message: "Cập nhật đánh giá thành công.",
      review: JSON.parse(JSON.stringify(review)),
    };
  } catch (error) {
    console.error("Update review error:", error);

    return {
      success: false,
      message: "Đã xảy ra lỗi khi cập nhật đánh giá.",
    };
  }
}
