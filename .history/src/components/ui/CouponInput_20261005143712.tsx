"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useState } from "react";

type CouponInputProps = {
  onApply?: (code: string) => Promise<void>;
};

export function CouponInput({ onApply }: CouponInputProps) {
  const [code, setCode] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const handleApply = () => {
    const value = code.trim().toUpperCase();

    if (!value) return;

    onApply?.(value);
  };

  return (
    <div className="space-y-2">
      <div className="flex gap-2 items-center">
        <Input
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder="Nhập mã giảm giá"
          className="flex-1 uppercase"
        />

        <Button
          type="button"
          variant="custom"
          onClick={handleApply}
          disabled={!code.trim()}
        >
          Áp dụng
        </Button>
      </div>
    </div>
  );
}
