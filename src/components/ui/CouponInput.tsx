"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useState } from "react";

type CouponInputProps = {
  onApply?: (code: string) => Promise<void>;
  onCodeChange?: () => void;
};

export function CouponInput({ onApply, onCodeChange }: CouponInputProps) {
  const [code, setCode] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const handleApply = async () => {
    const value = code.trim().toUpperCase();
    if (!value) return;
    try {
      setIsLoading(true);
      setError("");
      await onApply?.(value);
    } catch (error) {
      setError("Mã giảm giá không hợp lệ");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex gap-2 items-center">
        <Input
          value={code}
          onChange={(e) => {
            setCode(e.target.value);
            setError("");
            onCodeChange?.();
          }}
          placeholder="Nhập mã giảm giá"
          className="flex-1"
        />

        <Button
          type="button"
          variant="custom"
          onClick={handleApply}
          disabled={!code.trim() || isLoading}
        >
          {isLoading ? "Đang kiểm tra..." : "Áp dụng"}
        </Button>
      </div>
      {error && <p className="text-sm text-destructive">{error}</p>}
    </div>
  );
}
