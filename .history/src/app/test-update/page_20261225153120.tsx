"use client";

import { getCourseReviews } from "@/actions/review/get-course-reviews";
import { updateReview } from "@/actions/review/update-review";
import { useState } from "react";

export default function TestReviewPage() {
  const [courseId, setCourseId] = useState("");
  const [rating, setRating] = useState(5);
  const [content, setContent] = useState("");
  const [reviewId, setreviewId] = useState("");
  const [result, setResult] = useState("");

  const handleTest = async () => {
    const res = await updateReview({
      rating,
      reviewId,
      content,
    });

    setResult(JSON.stringify(res, null, 2));
  };
const result = await getCourseReviews({
  courseId: "ID_KHOA_HOC",
  page: 1,
  pageSize: 10,
});

console.log(result);
  return (
    <div className="mx-auto max-w-xl space-y-4 p-6">
      <h1 className="text-xl font-bold">Test Review Backend</h1>

      <input
        className="w-full rounded border p-2"
        placeholder="Nhập Course ID"
        value={courseId}
        onChange={(e) => setCourseId(e.target.value)}
      />
      <input
        className="w-full rounded border p-2"
        placeholder="Nhập reviewId ID"
        value={reviewId}
        onChange={(e) => setreviewId(e.target.value)}
      />
      <select
        className="w-full rounded border p-2"
        value={rating}
        onChange={(e) => setRating(Number(e.target.value))}
      >
        {[1, 2, 3, 4, 5, 6].map((star) => (
          <option key={star} value={star}>
            {star} sao
          </option>
        ))}
      </select>

      <textarea
        className="w-full rounded border p-2"
        placeholder="Nội dung đánh giá"
        value={content}
        onChange={(e) => setContent(e.target.value)}
      />

      <button
        className="rounded bg-blue-600 px-4 py-2 text-white"
        onClick={handleTest}
      >
        Thử tạo đánh giá
      </button>

      <pre className="whitespace-pre-wrap rounded bg-gray-100 p-4 text-sm">
        {result}
      </pre>
    </div>
  );
}
