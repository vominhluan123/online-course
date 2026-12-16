"use server";

import { ConnectToDatabase, Coupon, Course } from "@/lib/db";

type ValidateCouponParams = {
  courseId: string;
  code: string;
};
type ValidateCouponSuccess = {
  success: true;
  message: string;
  coupon: {
    id: string;
    code: string;
    type: "percent" | "amount";
    value: number;
  };
  originalPrice: number;
  salePrice: number;
  discount: number;
  total: number;
};

type ValidateCouponError = {
  success: false;
  message: string;
};

type ValidateCouponResponse = ValidateCouponSuccess | ValidateCouponError;
export async function validateCoupon({
  courseId,
  code,
}: ValidateCouponParams): Promise<ValidateCouponResponse> {
  try {
    await ConnectToDatabase();

    // 1. Tìm khóa học
    const course = await Course.findById(courseId);

    if (!course) {
      return {
        success: false,
        message: "Khóa học không tồn tại.",
      };
    }

    // 2. Tìm coupon thuộc khóa học này
    const coupon = await Coupon.findOne({
      code: code.trim().toUpperCase(),
      course: course._id,
    });

    if (!coupon) {
      return {
        success: false,
        message:
          "Mã giảm giá không tồn tại hoặc không áp dụng cho khóa học này.",
      };
    }

    // 3. Kiểm tra trạng thái
    if (!coupon.active) {
      return {
        success: false,
        message: "Mã giảm giá đã bị tắt.",
      };
    }

    // 4. Kiểm tra thời gian
    const now = new Date();

    if (now < coupon.startDate) {
      return {
        success: false,
        message: "Mã giảm giá chưa bắt đầu.",
      };
    }

    if (now > coupon.endDate) {
      return {
        success: false,
        message: "Mã giảm giá đã hết hạn.",
      };
    }

    // 5. Kiểm tra lượt sử dụng
    if (coupon.usedCount >= coupon.maxUses) {
      return {
        success: false,
        message: "Mã giảm giá đã hết lượt sử dụng.",
      };
    }

    // 6. Tính giá khóa học
    const originalPrice = course.price;
    const salePrice = course.sale_price || course.price;

    // 7. Tính số tiền được giảm
    let discount = 0;

    if (coupon.type === "percent") {
      discount = Math.round((salePrice * coupon.value) / 100);
    } else {
      discount = coupon.value;
    }

    // Không giảm vượt quá giá khóa học
    discount = Math.min(discount, salePrice);

    // 8. Tính tổng tiền
    const total = salePrice - discount;

    return {
      success: true,
      message: "Áp dụng mã giảm giá thành công.",
      coupon: {
        id: coupon._id.toString(),
        code: coupon.code,
        type: coupon.type,
        value: coupon.value,
      },
      originalPrice,
      salePrice,
      discount,
      total,
    };
  } catch (error) {
    console.log(error);

    return {
      success: false,
      message: "Không thể kiểm tra mã giảm giá. Vui lòng thử lại.",
    };
  }
}
