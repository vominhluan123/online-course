"use server";

import { ConnectToDatabase, Course, Coupon, Order, User } from "@/lib/db";
import { createOrderCode } from "@/lib/format-order";
import { CreateOrderParams, OrderStatus } from "@/types/order";
import { auth } from "@clerk/nextjs/server";

export async function createOrder(params: CreateOrderParams) {
  try {
    // ===============================
    // 1. Kết nối database
    // ===============================
    await ConnectToDatabase();

    // ===============================
    // 2. Kiểm tra đăng nhập
    // ===============================
    const { userId } = await auth();

    if (!userId) {
      return {
        success: false,
        message: "Vui lòng đăng nhập để mua khóa học.",
      };
    }

    // ===============================
    // 3. Tìm user
    // ===============================
    const user = await User.findOne({
      clerkId: userId,
    });

    if (!user) {
      return {
        success: false,
        message: "Không tìm thấy người dùng.",
      };
    }

    // ===============================
    // 4. Tìm khóa học
    // ===============================
    const course = await Course.findById(params.courseId);

    if (!course) {
      return {
        success: false,
        message: "Khóa học không tồn tại.",
      };
    }

    // ===============================
    // 5. Kiểm tra đã mua chưa
    // ===============================
    const completedOrder = await Order.findOne({
      user: user._id,
      course: course._id,
      status: OrderStatus.PAID,
    });

    if (completedOrder) {
      return {
        success: false,
        message:
          "Bạn đã sở hữu khóa học này vui lòng nhấn vào khu vực học tập.",
      };
    }

    // ===============================
    // 6. Tính giá khóa học
    // ===============================
    const originalPrice = course.price;
    const salePrice = course.sale_price || course.price;

    let discount = 0;
    let voucher = null;

    // ===============================
    // 7. Kiểm tra coupon nếu có
    // ===============================
    if (params.voucherCode) {
      const coupon = await Coupon.findOne({
        code: params.voucherCode.trim().toUpperCase(),
        course: course._id,
      });

      if (!coupon) {
        return {
          success: false,
          message:
            "Mã giảm giá không tồn tại hoặc không áp dụng cho khóa học này.",
        };
      }

      const now = new Date();

      // Coupon đã bị tắt
      if (!coupon.active) {
        return {
          success: false,
          message: "Mã giảm giá đã bị tắt.",
        };
      }

      // Coupon chưa bắt đầu
      if (now < coupon.startDate) {
        return {
          success: false,
          message: "Mã giảm giá chưa bắt đầu.",
        };
      }

      // Coupon đã hết hạn
      if (now > coupon.endDate) {
        return {
          success: false,
          message: "Mã giảm giá đã hết hạn.",
        };
      }

      // Coupon đã hết lượt sử dụng
      if (coupon.usedCount >= coupon.maxUses) {
        return {
          success: false,
          message: "Mã giảm giá đã hết lượt sử dụng.",
        };
      }

      // ===============================
      // 8. Tính số tiền giảm
      // ===============================
      if (coupon.type === "percent") {
        discount = (salePrice * coupon.value) / 100;
      } else {
        discount = coupon.value;
      }

      // Không cho giảm vượt quá giá khóa học
      discount = Math.min(discount, salePrice);

      voucher = coupon._id;
    }

    // ===============================
    // 9. Tính tổng tiền
    // ===============================
    const total = salePrice - discount;

    // ===============================
    // 10. Kiểm tra đơn PENDING hiện tại
    // ===============================
    const pendingOrder = await Order.findOne({
      user: user._id,
      course: course._id,
      status: OrderStatus.PENDING,
    });

    if (pendingOrder) {
      pendingOrder.originalPrice = originalPrice;
      pendingOrder.salePrice = salePrice;
      pendingOrder.discount = discount;
      pendingOrder.total = total;
      pendingOrder.voucher = voucher;

      await pendingOrder.save();

      return {
        success: true,
        message: "Đơn hàng đang xử lý.",
        order: JSON.parse(JSON.stringify(pendingOrder)),
      };
    }

    // ===============================
    // 11. Tạo đơn hàng mới
    // ===============================
    const order = await Order.create({
      code: createOrderCode(),
      user: user._id,
      userEmail: user.email,
      course: course._id,
      courseTitle: course.title,
      originalPrice,
      salePrice,
      discount,
      total,
      voucher,
      status: OrderStatus.PENDING,
    });

    // ===============================
    // 12. Trả kết quả
    // ===============================
    return {
      success: true,
      message: "Tạo đơn hàng thành công.",
      order: JSON.parse(JSON.stringify(order)),
    };
  } catch (error) {
    console.log(error);

    return {
      success: false,
      message: "Đã xảy ra lỗi.",
    };
  }
}
