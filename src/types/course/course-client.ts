import { CourseStatus } from "./course-status.enum";

export type CourseClient = {
  _id: string;
  title: string;
  slug: string;
  image?: string;
  intro_url?: string;
  desc?: string;
  price?: number;
  sale_price?: number;
  status?: CourseStatus;
  views?: number;
  // Thông tin đánh giá
  ratingAverage?: number;
  ratingCount?: number;
  lectures?: {
    _id: string;
    title: string;

    lessons?: {
      _id: string;
      title: string;
      duration?: number;
      preview?: boolean;
      type?: string;
    }[];
  }[];

  info?: {
    requirements?: string[];
    benefits?: string[];
  };
};
