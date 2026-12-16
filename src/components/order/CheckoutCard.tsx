"use client";

import { OrderStatus } from "@/types/order";
import { Check, CircleCheckBig, CircleX, Clock3, Copy } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Button } from "../ui/button";

type CheckoutCardProps = {
  checkoutDetails: {
    code: string;

    originalPrice: number;
    salePrice: number;
    discount: number;
    total: number;

    voucher?: {
      code: string;
      type: "percent" | "amount";
      value: number;
    } | null;

    course: {
      title: string;
    };

    status: OrderStatus;
  };
};

export default function CheckoutCard({ checkoutDetails }: CheckoutCardProps) {
  const [copiedField, setCopiedField] = useState("");
  const formatPrice = (price: number) => {
    return price.toLocaleString("vi-VN") + " VNĐ";
  };
  const handleCopy = async (text: string, field: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedField(field);

      setTimeout(() => {
        setCopiedField("");
      }, 2000);
    } catch (error) {
      console.log("Copy thất bại", error);
    }
  };
  const renderStatusIcon = () => {
    switch (checkoutDetails.status) {
      case OrderStatus.PENDING:
        return (
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-yellow-100 dark:bg-yellow-900/30">
            <Clock3 className="h-9 w-9 text-yellow-600" />
          </div>
        );

      case OrderStatus.PAID:
        return (
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-green-100 dark:bg-green-900/30">
            <CircleCheckBig className="h-9 w-9 text-green-600" />
          </div>
        );

      case OrderStatus.CANCELLED:
        return (
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-red-100 dark:bg-red-900/30">
            <CircleX className="h-9 w-9 text-red-600" />
          </div>
        );

      default:
        return null;
    }
  };
  const renderStatusContent = () => {
    switch (checkoutDetails.status) {
      case OrderStatus.PENDING:
        return (
          <div className="space-y-3">
            <h1>Đặt hàng thành công!</h1>
            <p className="text-base font-normal text-muted-foreground">
              Vui lòng hoàn tất thanh toán để Admin có thể xác nhận đơn hàng.
            </p>
          </div>
        );

      case OrderStatus.PAID:
        return (
          <div className="space-y-3">
            <h1>Thanh toán thành công!</h1>
            <p className="text-base font-normal text-muted-foreground">
              Đơn hàng của bạn đã được xác nhận. Bạn có thể bắt đầu học ngay.
            </p>
            <Button className="font-heading px-6 py-3 bg-black text-white rounded-lg">
              <Link href="/study">Bắt đầu học</Link>
            </Button>
          </div>
        );

      case OrderStatus.CANCELLED:
        return (
          <div className="space-y-3">
            <h1>Đơn hàng đã bị hủy</h1>
            <p className="text-base font-normal text-muted-foreground">
              Đơn hàng này không còn hiệu lực.
            </p>
            <p className="text-base font-normal text-muted-foreground">
              Nếu bạn cho rằng đây là nhầm lẫn, vui lòng liên hệ Admin để được
              hỗ trợ.
            </p>
            <span className="font-semibold text-foreground">
              Facebook: LuanMinh
            </span>
          </div>
        );

      default:
        return null;
    }
  };
  return (
    <div className="container max-w-2xl mx-auto py-10 px-4">
      <div className="rounded-2xl border bg-background shadow-sm p-8 space-y-6">
        <div className="flex flex-col items-center text-center space-y-3">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-green-100 dark:bg-green-900/30">
            {renderStatusIcon()}
          </div>

          <div className="text-3xl font-bold">{renderStatusContent()}</div>
          <p className="text-muted-foreground leading-relaxed">
            Cảm ơn bạn đã đặt mua khóa học{" "}
            <span className="font-semibold text-foreground">
              {checkoutDetails.course.title}
            </span>
            .
          </p>
        </div>

        <div className="rounded-xl border border-blue-200 bg-blue-50 dark:bg-blue-950/30 dark:border-blue-900 p-4 text-center space-y-2">
          <p className="text-sm text-muted-foreground">Nội dung chuyển khoản</p>

          <div className="flex items-center justify-center gap-2">
            <span className="text-xl font-bold tracking-wider">
              {checkoutDetails.code}
            </span>

            <button
              onClick={() =>
                handleCopy(checkoutDetails.code, "transfer-content")
              }
              className="rounded-md p-2 hover:bg-blue-200 dark:hover:bg-blue-900 transition"
            >
              {copiedField === "transfer-content" ? (
                <Check className="h-5 w-5 text-green-600" />
              ) : (
                <Copy className="h-5 w-5 text-muted-foreground" />
              )}
            </button>
          </div>

          <p className="text-sm text-muted-foreground">
            Vui lòng ghi đúng nội dung này để hệ thống xác nhận đơn hàng.
          </p>
        </div>

        <div className="rounded-xl border overflow-hidden">
          <div className="bg-muted px-4 py-3 font-semibold">
            Thông tin chuyển khoản
          </div>

          <div className="divide-y">
            {/* Số tài khoản */}
            <div className="flex justify-between px-4 py-3 items-center">
              <span className="text-muted-foreground">Số tài khoản</span>

              <div className="flex items-center gap-2">
                <span className="font-semibold">105003175318</span>

                <button
                  onClick={() => handleCopy("105003175318", "bank-account")}
                  className="rounded-md p-2 hover:bg-muted transition"
                >
                  {copiedField === "bank-account" ? (
                    <Check className="h-4 w-4 text-green-600" />
                  ) : (
                    <Copy className="h-4 w-4 text-muted-foreground" />
                  )}
                </button>
              </div>
            </div>

            {/* Tên tài khoản */}
            <div className="flex justify-between px-4 py-3">
              <span className="text-muted-foreground">Tên tài khoản</span>
              <span className="font-semibold">Vo Minh Luan</span>
            </div>

            {/* Ngân hàng */}
            <div className="flex justify-between px-4 py-3">
              <span className="text-muted-foreground">Ngân hàng</span>
              <span className="font-semibold">VietinBank</span>
            </div>

            {/* Giá gốc */}
            <div className="flex justify-between px-4 py-3">
              <span className="text-muted-foreground">Giá gốc</span>
              <span className="font-medium">
                {formatPrice(checkoutDetails.originalPrice)}
              </span>
            </div>

            {/* Giá khuyến mãi */}
            {checkoutDetails.salePrice < checkoutDetails.originalPrice && (
              <div className="flex justify-between px-4 py-3">
                <span className="text-muted-foreground">Giá khuyến mãi</span>
                <span className="font-medium">
                  {formatPrice(checkoutDetails.salePrice)}
                </span>
              </div>
            )}

            {/* Coupon */}
            {checkoutDetails.voucher && (
              <div className="flex justify-between px-4 py-3 items-center gap-3">
                <div>
                  <span className="text-muted-foreground block">
                    Mã giảm giá
                  </span>
                  <span className="text-sm font-semibold text-primary">
                    {checkoutDetails.voucher.code}
                  </span>
                </div>

                <span className="text-sm font-medium text-muted-foreground">
                  {checkoutDetails.voucher.type === "percent"
                    ? `Giảm ${checkoutDetails.voucher.value}%`
                    : `Giảm ${formatPrice(checkoutDetails.voucher.value)}`}
                </span>
              </div>
            )}

            {/* Số tiền giảm */}
            {checkoutDetails.discount > 0 && (
              <div className="flex justify-between px-4 py-3">
                <span className="text-green-600">Số tiền được giảm</span>
                <span className="font-semibold text-green-600">
                  -{formatPrice(checkoutDetails.discount)}
                </span>
              </div>
            )}

            {/* Tổng thanh toán */}
            <div className="flex justify-between px-4 py-4 items-center bg-muted/40">
              <span className="font-semibold">Tổng thanh toán</span>

              <span className="text-xl font-bold text-red-500">
                {formatPrice(checkoutDetails.total)}
              </span>
            </div>
          </div>
        </div>

        <div className="rounded-xl bg-muted/50 p-4 text-sm text-muted-foreground">
          Sau khi chuyển khoản thành công, hệ thống sẽ xác nhận đơn hàng. Nếu
          cần hỗ trợ, vui lòng liên hệ{" "}
          <span className="font-semibold text-foreground">
            Facebook: LuanMinh
          </span>
          .
        </div>
      </div>
    </div>
  );
}
