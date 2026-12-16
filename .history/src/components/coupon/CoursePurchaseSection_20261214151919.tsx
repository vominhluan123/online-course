"use client";

import { validateCoupon } from "@/actions/coupon/validate-coupon";
import PurchaseButton from "./PurchaseButton";
import { CouponInput } from "@/components/ui/CouponInput";
import { useState } from "react";

type CoursePurchaseSectionProps = {
  courseId: string;
  salePrice: number;
};

type AppliedCoupon = {
  code: string;
  discount: number;
  total: number;
};

const CoursePurchaseSection = ({
  courseId,
  salePrice,
}: CoursePurchaseSectionProps) => {
  const [appliedCoupon, setAppliedCoupon] = useState<AppliedCoupon | null>(
    null,
  );

  // Kiểm tra coupon trên server
  const handleApplyCoupon = async (code: string) => {
    const res = await validateCoupon({
      courseId,
      code,
    });

    if (!res.success) {
      throw new Error(res.message);
    }

    setAppliedCoupon({
      code: res.coupon.code,
      discount: res.discount,
      total: res.total,
    });
  };

  // Xóa coupon đã áp dụng khi người dùng sửa mã
  const handleCodeChange = () => {
    setAppliedCoupon(null);
  };

  const formatPrice = (value: number) => value.toLocaleString("vi-VN") + " VNĐ";

  return (
    <div className="space-y-4">
      <CouponInput
        onApply={handleApplyCoupon}
        onCodeChange={handleCodeChange}
      />

      {appliedCoupon && (
        <div className="space-y-2 rounded-lg border border-green-500/30 bg-green-500/5 p-4">
          <p className="text-sm font-medium text-green-600">
            Áp dụng mã {appliedCoupon.code} thành công!
          </p>

          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Giá khóa học</span>
            <span>{formatPrice(salePrice)}</span>
          </div>

          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Giảm giá coupon</span>
            <span className="text-green-600">
              -{formatPrice(appliedCoupon.discount)}
            </span>
          </div>

          <div className="flex justify-between border-t pt-2 font-semibold">
            <span>Thanh toán</span>
            <span className="text-primary">
              {formatPrice(appliedCoupon.total)}
            </span>
          </div>
        </div>
      )}

      <PurchaseButton courseId={courseId} voucherCode={appliedCoupon?.code} />
    </div>
  );
};

export default CoursePurchaseSection;
