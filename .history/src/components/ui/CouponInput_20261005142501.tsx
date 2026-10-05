"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type CouponInputProps = {
  onApply?: (code: string) => void;
};

export function CouponInput({ onApply }: CouponInputProps) {
  const [code, setCode] = useState("");

  const handleApply = () => {
    const value = code.trim().toUpperCase();

    if (!value) return;

    onApply?.(value);
  };

  return (
    <div className="space-y-2">
      <div className="flex gap-2">
        <Input
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder="Nhập mã giảm giá"
          className="flex-1"
        />

        <Button type="button" onClick={handleApply} disabled={!code.trim()}>
          Áp dụng
        </Button>
      </div>
    </div>
  );
}
