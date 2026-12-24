import { HydratedDocument, model, models, Schema, Types } from "mongoose";

// Kiểu dữ liệu đánh giá khóa học
export type ReviewTypeModel = {
  _id: Types.ObjectId;
  course: Types.ObjectId;
  user: Types.ObjectId;
  rating: number;
  content?: string;
  _destroy: boolean;
  createdAt: Date;
  updatedAt: Date;
};

const reviewSchema = new Schema<ReviewTypeModel>(
  {
    course: {
      type: Schema.Types.ObjectId,
      ref: "Course",
      required: true,
    },

    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    rating: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
    },

    content: {
      type: String,
      trim: true,
      maxlength: 1000,
      default: "",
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

// Mỗi người chỉ có một đánh giá cho một khóa học
reviewSchema.index({ course: 1, user: 1 }, { unique: true });

export type ReviewSchemaType = HydratedDocument<ReviewTypeModel>;

export const Review =
  models.Review || model<ReviewTypeModel>("Review", reviewSchema);
