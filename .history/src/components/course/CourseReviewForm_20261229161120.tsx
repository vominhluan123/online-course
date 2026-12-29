"use client";

import { createReview } from "@/actions/review/create-review";
import { getMyReview } from "@/actions/review/get-my-review";
import { updateReview } from "@/actions/review/update-review";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { MessageSquareText, Star } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

type CourseReviewFormProps = {
  courseId: string;
};

const CourseReviewForm = ({ courseId }: CourseReviewFormProps) => {
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [content, setContent] = useState("");

  const [reviewId, setReviewId] = useState<string | null>(null);
  const [canReview, setCanReview] = useState(false);

  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loadError, setLoadError] = useState("");

  // Lấy đánh giá hiện tại và kiểm tra quyền đánh giá
  useEffect(() => {
    let isMounted = true;

    const fetchMyReview = async () => {
      try {
        setIsLoading(true);
        setLoadError("");

        const result = await getMyReview({ courseId });

        if (!isMounted) return;

        if (!result.success) {
          setLoadError(result.message || "Không thể tải thông tin đánh giá.");
          return;
        }

        setCanReview(result.canReview);

        if (result.review) {
          setReviewId(result.review._id.toString());
          setRating(result.review.rating);
          setContent(result.review.content || "");
        }
      } catch (error) {
        console.error("Lỗi lấy đánh giá:", error);

        if (isMounted) {
          setLoadError("Đã xảy ra lỗi khi tải thông tin đánh giá.");
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    fetchMyReview();

    return () => {
      isMounted = false;
    };
  }, [courseId]);

  // Gửi hoặc cập nhật đánh giá
  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!canReview || isSubmitting) return;

    try {
      setIsSubmitting(true);

      const result = reviewId
        ? await updateReview({
            reviewId,
            rating,
            content,
          })
        : await createReview({
            courseId,
            rating,
            content,
          });

      if (!result.success) {
        toast.error(result.message || "Không thể lưu đánh giá.");
        return;
      }

      // Lưu ID để những lần gửi tiếp theo chuyển sang cập nhật
      setReviewId(result.review._id.toString());

      toast.success(result.message);
    } catch (error) {
      console.error("Lỗi gửi đánh giá:", error);
      toast.error("Đã xảy ra lỗi. Vui lòng thử lại.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Skeleton khi đang tải dữ liệu
  if (isLoading) {
    return (
      <section className="animate-pulse rounded-xl border border-border bg-card p-5 sm:p-6">
        <div className="h-5 w-48 rounded bg-muted" />
        <div className="mt-5 flex gap-2">
          {[1, 2, 3, 4, 5].map((item) => (
            <div key={item} className="size-8 rounded bg-muted" />
          ))}
        </div>
        <div className="mt-5 h-28 rounded-lg bg-muted" />
        <div className="mt-4 h-10 w-32 rounded-lg bg-muted" />
      </section>
    );
  }

  // Lỗi khi tải dữ liệu
  if (loadError) {
    return (
      <section className="rounded-xl border border-border bg-card p-5 sm:p-6">
        <p className="text-sm text-destructive">{loadError}</p>
      </section>
    );
  }

  // Không đủ điều kiện đánh giá
  if (!canReview) {
    return (
      <section className="rounded-xl border border-border bg-card p-5 text-card-foreground sm:p-6">
        <div className="flex items-start gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
            <MessageSquareText className="size-5" />
          </span>
          <div>
            <h2 className="text-base font-semibold">Đánh giá khóa học</h2>
            <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
              Bạn cần thanh toán khóa học thành công để có thể gửi đánh giá.
            </p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="rounded-xl border border-border bg-card p-5 text-card-foreground sm:p-6">
      <div className="flex items-center justify-center gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
          <MessageSquareText className="size-5" />
        </span>
        <div>
          <h2 className="text-base font-semibold sm:text-lg">
            {reviewId ? "Chỉnh sửa đánh giá" : "Đánh giá khóa học"}
          </h2>

          <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
            Chia sẻ cảm nhận của bạn về khóa học này.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="mt-6 space-y-6">
        {/* Chọn số sao */}
        <div>
          <p className="mb-2 text-sm font-medium">Mức độ hài lòng của bạn</p>

          <div className="flex w-fit items-center gap-1 rounded-lg border border-border bg-background px-2 py-1.5 sm:gap-2">
            {[1, 2, 3, 4, 5].map((star) => {
              const activeRating = hoverRating || rating;
              const isActive = star <= activeRating;

              return (
                <button
                  key={star}
                  type="button"
                  aria-label={`${star} sao`}
                  onClick={() => setRating(star)}
                  onMouseEnter={() => setHoverRating(star)}
                  onMouseLeave={() => setHoverRating(0)}
                  className="rounded-md p-1.5 transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <Star
                    className={
                      isActive
                        ? "size-6 fill-amber-400 text-amber-500"
                        : "size-6 text-muted-foreground/50"
                    }
                  />
                </button>
              );
            })}
          </div>

          <p className="mt-2 text-xs text-muted-foreground">
            Bạn đã chọn {rating}/5 sao
          </p>
        </div>

        {/* Nội dung đánh giá */}
        <div>
          <div className="mb-2 flex items-center justify-between gap-2">
            <label htmlFor="review-content" className="text-sm font-medium">
              Nội dung đánh giá
              <span className="ml-1 font-normal text-muted-foreground">
                (Không bắt buộc)
              </span>
            </label>

            <span className="text-xs text-muted-foreground">
              {content.length}/1000
            </span>
          </div>

          <Textarea
            id="review-content"
            value={content}
            onChange={(event) => setContent(event.target.value)}
            placeholder="Bạn cảm thấy khóa học này như thế nào?"
            maxLength={1000}
            rows={4}
            className="min-h-32 w-full rounded-lg bg-background leading-relaxed placeholder:text-muted-foreground/70 focus-visible:ring-2 resize-none"
          />
        </div>

        {/* Nút gửi đánh giá */}
        <Button
          type="submit"
          disabled={isSubmitting}
          className="h-10 w-full px-4 sm:w-auto"
        >
          {isSubmitting
            ? "Đang lưu đánh giá..."
            : reviewId
              ? "Cập nhật đánh giá"
              : "Gửi đánh giá"}
        </Button>
      </form>
    </section>
  );
};

export default CourseReviewForm;
