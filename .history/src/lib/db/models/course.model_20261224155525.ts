import { CourseStatus } from "@/types/course";
import { HydratedDocument, model, models, Schema, Types } from "mongoose";
import { LectureWithLessonsType } from "./lecture.model";

// khoá học
type BaseModel = {
  _id: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
};
export type CourseWithLecturesType = Omit<CourseTypeModel, "lectures"> & {
  lectures: LectureWithLessonsType[];
};
export type CourseTypeModel = BaseModel & {
  title: string;
  slug: string;
  image?: string;
  intro_url?: string;
  desc?: string;
  price?: number;
  sale_price?: number;
  status: CourseStatus;
  author: Types.ObjectId;
  lectures: Types.ObjectId[];
  ratingAverage: number;
  ratingCount: number;
  views: number;
  info?: {
    requirements?: string[];
    benefits?: string[];
    qa?: {
      question?: string;
      answer?: string;
    }[];
  };
  _destroy?: boolean;
};

const courseSchema = new Schema(
  {
    title: {
      type: String,
      required: true,
    },
    slug: {
      type: String,
      required: true,
    },
    image: {
      type: String,
    },
    intro_url: {
      type: String,
    },
    desc: {
      type: String,
    },
    price: {
      type: Number,
    },
    sale_price: {
      type: Number,
    },
    status: {
      type: String,
      enum: Object.values(CourseStatus),
      default: CourseStatus.PENDING,
    },
    author: {
      type: Types.ObjectId,
      ref: "User",
      required: true,
    },
    lectures: [
      {
        type: Types.ObjectId,
        ref: "Lecture",
      },
    ],
    ratingAverage: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },
    ratingCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    views: {
      type: Number,
      default: 0,
    },
    info: {
      requirements: {
        type: [String],
      },
      benefits: {
        type: [String],
      },
      qa: [
        {
          question: {
            type: String,
          },
          answer: {
            type: String,
          },
        },
      ],
    },
    _destroy: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  },
);

export type CourseSchemaType = HydratedDocument<CourseTypeModel>;

export const Course =
  models.Course || model<CourseTypeModel>("Course", courseSchema);
