"use server";

import { ConnectToDatabase, Coupon, Order, User } from "@/lib/db";
import { OrderStatus } from "@/types/order";
import mongoose from "mongoose";

type ApproveOrderParams = {
  id: string;
};

export async function approveOrder({ id }: ApproveOrderParams) {
  await ConnectToDatabase();

  const session = await mongoose.startSession();

  try {
    session.startTransaction();

    // 1. Tìm đơn hàng
    const order = await Order.findById(id).session(session);

    if (!order) {
      throw new Error("Không tìm thấy đơn hàng");
    }

    // 2. Chỉ xử lý đơn hàng đang chờ
    if (order.status !== OrderStatus.PENDING) {
      throw new Error("Đơn hàng đã được xử lý");
    }

    // 3. Tìm người dùng
    const user = await User.findById(order.user).session(session);

    if (!user) {
      throw new Error("Không tìm thấy người dùng");
    }

    // 4. Kiểm tra coupon nếu đơn hàng có sử dụng
    if (order.voucher) {
      const coupon = await Coupon.findById(order.voucher).session(session);

      if (!coupon) {
        throw new Error("Mã giảm giá không còn tồn tại");
      }

      // Chỉ tăng lượt nếu coupon vẫn còn lượt sử dụng
      const updatedCoupon = await Coupon.findOneAndUpdate(
        {
          _id: coupon._id,
          usedCount: { $lt: coupon.maxUses },
        },
        {
          $inc: { usedCount: 1 },
        },
        {
          new: true,
          session,
        },
      );

      if (!updatedCoupon) {
        throw new Error("Mã giảm giá đã hết lượt sử dụng");
      }
    }

    // 5. Không thêm trùng khóa học
    const existed = user.courses.some(
      (courseId: mongoose.Types.ObjectId) =>
        courseId.toString() === order.course.toString(),
    );

    if (!existed) {
      await User.findByIdAndUpdate(
        order.user,
        {
          $addToSet: {
            courses: order.course,
          },
        },
        { session },
      );
    }

    // 6. Chuyển trạng thái đơn hàng
    order.status = OrderStatus.PAID;
    await order.save({ session });

    // 7. Hoàn tất transaction
    await session.commitTransaction();

    return {
      success: true,
      message: "Duyệt đơn hàng thành công",
    };
  } catch (error) {
    await session.abortTransaction();

    console.log(error);

    return {
      success: false,
      message:
        error instanceof Error ? error.message : "Duyệt đơn hàng thất bại",
    };
  } finally {
    session.endSession();
  }
}
