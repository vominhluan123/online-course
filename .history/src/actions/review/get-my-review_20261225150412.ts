"use server";

import { auth } from "@clerk/nextjs/server";
import { Types } from "mongoose";
import { ConnectToDatabase, Order, Review, User } from "@/lib/db";
import { OrderStatus } from "@/types/order";

type GetMyReviewParams = {
  courseId: string;
};

export async function getMyReview({ courseId }: GetMyReviewParams) {
  try {
    await ConnectToDatabase();

    // 1. Kiểm tra đăng nhập
    const { userId } = await auth();

    if (!userId) {
      return {
        success: true,
        canReview: false,
        review: null,
      };
    }

    // 2. Kiểm tra Course ID
    if (!Types.ObjectId.isValid(courseId)) {
      return {
        success: false,
        message: "Khóa học không hợp lệ.",
        canReview: false,
        review: null,
      };
    }

    // 3. Tìm tài khoản hiện tại
    const user = await User.findOne({ clerkId: userId });

    if (!user) {
      return {
        success: true,
        canReview: false,
        review: null,
      };
    }

    const courseObjectId = new Types.ObjectId(courseId);

    // 4. Kiểm tra đã thanh toán khóa học chưa
    const paidOrder = await Order.findOne({
      user: user._id,
      course: courseObjectId,
      status: OrderStatus.PAID,
    });

    if (!paidOrder) {
      return {
        success: true,
        canReview: false,
        review: null,
      };
    }

    // 5. Lấy đánh giá hiện tại của người dùng
    const review = await Review.findOne({
      user: user._id,
      course: courseObjectId,
      _destroy: false,
    }).lean();

    return {
      success: true,
      canReview: true,
      review: review ? JSON.parse(JSON.stringify(review)) : null,
    };
  } catch (error) {
    console.error("Get my review error:", error);

    return {
      success: false,
      message: "Không thể lấy thông tin đánh giá.",
      canReview: false,
      review: null,
    };
  }
}
