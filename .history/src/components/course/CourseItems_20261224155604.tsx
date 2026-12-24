import { CourseWithLecturesType } from "@/lib/db";
import Image from "next/image";
import Link from "next/link";
import { IconStar } from "../icons";

const CourseItems = ({ course }: { course: CourseWithLecturesType }) => {
  const CourseInfo = [
   const CourseInfo = [
  {
    title: `${course.ratingAverage.toFixed(1)} (${course.ratingCount})`,
    icon: (className?: string) => <IconStar className={className} />,
  },
];
  ];
  const price = course.price;
  const salePrice = course.sale_price;

  const hasDiscount =
    typeof price === "number" &&
    typeof salePrice === "number" &&
    salePrice > 0 &&
    salePrice < price;
  // Tổng thời lượng khóa học (phút)
  const totalDuration =
    course.lectures?.reduce(
      (total, lecture) =>
        total +
        (lecture.lessons?.reduce(
          (lessonTotal, lesson) => lessonTotal + (lesson.duration || 0),
          0,
        ) || 0),
      0,
    ) || 0;

  // Định dạng thời lượng
  const formatDuration = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;

    if (hours === 0) return `${remainingMinutes} phút`;
    if (remainingMinutes === 0) return `${hours} giờ`;

    return `${hours} giờ ${remainingMinutes} phút`;
  };
  const formatPrice = (value?: number) =>
    value === undefined ? "0" : value.toLocaleString("vi-VN") + " VNĐ";
  return (
    <article className="group flex h-full min-w-0 flex-col overflow-hidden rounded-xl border border-border bg-card text-card-foreground shadow-sm transition-shadow duration-200 hover:shadow-md">
      <Link
        href={`/course/${course.slug}`}
        className="relative block aspect-video overflow-hidden"
      >
        <Image
          src={
            course.image
              ? `${course.image}?v=${course.updatedAt}`
              : "/no-image.png"
          }
          fill
          alt={"image-course"}
          className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          loading="eager"
          sizes="(max-width: 768px) 100vw,
       (max-width: 1024px) 50vw,
       33vw"
          suppressHydrationWarning
          unoptimized
        />
        {/* <span className="absolute right-3 top-3 bg-accent text-accent-foreground rounded-full px-3 py-1 text-xs">
          new
        </span> */}
      </Link>
      <div className="flex min-w-0 flex-1 flex-col p-4 sm:p-5">
        <div className="mb-5 flex min-w-0 flex-1 flex-col gap-3 sm:mb-6">
          <h3 className="line-clamp-2 min-h-[3rem] font-heading text-base font-bold leading-6 text-primary sm:text-lg">
            {course.title}
          </h3>
          <div className="flex items-center gap-2 self-start">
            {CourseInfo.map((item, index) => (
              <div
                className="flex items-center gap-1 rounded-full bg-accent px-3 py-1 text-sm text-accent-foreground"
                key={index}
              >
                {item.icon("size-4")}
                <span>{item.title}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="mt-auto flex flex-col gap-4 border-t border-border pt-4 sm:gap-5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-muted px-3 py-1.5 text-xs text-muted-foreground sm:text-sm">
              {formatDuration(totalDuration)}
            </span>
            <span className="rounded-full bg-muted px-3 py-1.5 text-xs text-muted-foreground sm:text-sm">
              {course.views || 0} lượt xem
            </span>
          </div>
          <div className="flex min-w-0 flex-wrap items-baseline gap-x-2 gap-y-1">
            <span className="font-heading text-lg font-bold text-primary sm:text-xl">
              {formatPrice(hasDiscount ? salePrice : price)}
            </span>
            {hasDiscount && (
              <>
                <span className="text-xs text-muted-foreground line-through sm:text-sm">
                  {formatPrice(price)}
                </span>

                <span className="rounded bg-accent px-2 py-0.5 text-xs text-accent-foreground">
                  -{Math.floor(((price - salePrice) / price) * 100)}%
                </span>
              </>
            )}
          </div>
        </div>
        <Link
          href={`/course/${course.slug}`}
          className="mt-5 flex h-11 w-full items-center justify-center rounded-lg bg-primary font-heading font-semibold text-primary-foreground transition-colors hover:bg-primary/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 sm:mt-6 sm:h-12"
        >
          Xem chi tiết
        </Link>
      </div>
    </article>
  );
};

export default CourseItems;
