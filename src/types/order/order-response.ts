import { OrderStatus } from "./order-status.enum";

export type OrderResponse = {
  _id: string;
  code: string;
  course: {
    _id: string;
    title: string;
  } | null;
  courseTitle: string;
  user: {
    _id: string;
    email: string;
  } | null;
  userEmail: string;
  originalPrice: number;
  salePrice: number;
  discount: number;
  total: number;
  voucher?: {
    code: string;
    type: "percent" | "amount";
    value: number;
  } | null;
  status: OrderStatus;
  createdAt: string;
};
