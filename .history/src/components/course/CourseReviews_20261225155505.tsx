"use client";

import { getCourseReviews } from "@/actions/review/get-course-reviews";
import { useEffect, useState } from "react";
import { Star } from "lucide-react";

type CourseReview = {
  _id: string;
  rating: number;
  content?: string;
  createdAt: string;
  user: {
    name?: string;
    username: string;
    avatar?: string;
  };
};

type Pagination = {
  currentPage: number;
  pageSize: number;
  totalReviews: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
};

type CourseReviewsProps = {
  courseId: string;
  ratingAverage: number;
  ratingCount: number;
};

const CourseReviews = ({
  courseId,
  ratingAverage,
  ratingCount,
}: CourseReviewsProps) => {
  const [reviews, setReviews] = useState<CourseReview[]>([]);
  const [pagination, setPagination] = useState<Pagination | null>(null);
  const [page, setPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchReviews = async () => {
      try {
        setIsLoading(true);
        setError("");

        const result = await getCourseReviews({
          courseId,
          page,
          pageSize: 5,
        });

        if (!result.success) {
          setError("Không thể tải danh sách đánh giá.");
          return;
        }

        setReviews(result.reviews);
        setPagination(result.pagination);
      } catch (error) {
        console.error("Lỗi lấy đánh giá:", error);
        setError("Đã xảy ra lỗi khi tải đánh giá.");
      } finally {
        setIsLoading(false);
      }
    };

    fetchReviews();
  }, [courseId, page]);

  const renderStars = (rating: number) => {
    return (
      <div className="flex items-center gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            size={16}
            className={
              star <= rating
                ? "fill-yellow-400 text-yellow-400"
                : "text-muted-foreground"
            }
          />
        ))}
      </div>
    );
  };

  return (
    <section className="mt-10 space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Đánh giá khóa học</h2>

        <div className="mt-4 flex items-center gap-3">
          <span className="text-4xl font-bold">{ratingAverage.toFixed(1)}</span>

          <div className="space-y-1">
            {renderStars(Math.round(ratingAverage))}
            <p className="text-sm text-muted-foreground">
              {ratingCount} lượt đánh giá
            </p>
          </div>
        </div>
      </div>

      {isLoading ? (
        <p className="text-muted-foreground">Đang tải đánh giá...</p>
      ) : error ? (
        <p className="text-sm text-destructive">{error}</p>
      ) : reviews.length === 0 ? (
        <p className="text-muted-foreground">Khóa học chưa có đánh giá nào.</p>
      ) : (
        <div className="space-y-5">
          {reviews.map((review) => {
            const displayName = review.user.name || review.user.username;

            return (
              <div key={review._id} className="border-b border-border pb-5">
                <div className="flex items-start gap-3">
                  <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-muted font-semibold">
                    {displayName.charAt(0).toUpperCase()}
                  </div>

                  <div className="min-w-0 flex-1 space-y-2">
                    <div>
                      <p className="font-semibold">{displayName}</p>

                      <div className="flex flex-wrap items-center gap-3">
                        {renderStars(review.rating)}

                        <span className="text-xs text-muted-foreground">
                          {new Date(review.createdAt).toLocaleDateString(
                            "vi-VN",
                          )}
                        </span>
                      </div>
                    </div>

                    {review.content && (
                      <p className="text-sm leading-relaxed text-muted-foreground">
                        {review.content}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {pagination && pagination.totalPages > 1 && (
        <div className="flex items-center justify-between">
          <button
            type="button"
            disabled={!pagination.hasPreviousPage || isLoading}
            onClick={() => setPage((prev) => prev - 1)}
            className="rounded-lg border border-border px-4 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-50"
          >
            Trang trước
          </button>

          <span className="text-sm text-muted-foreground">
            Trang {pagination.currentPage} / {pagination.totalPages}
          </span>

          <button
            type="button"
            disabled={!pagination.hasNextPage || isLoading}
            onClick={() => setPage((prev) => prev + 1)}
            className="rounded-lg border border-border px-4 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-50"
          >
            Trang sau
          </button>
        </div>
      )}
    </section>
  );
};

export default CourseReviews;
