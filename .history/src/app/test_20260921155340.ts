import dotenv from "dotenv";
dotenv.config({ path: ".env.local" }); // ← phải để trên cùng

import { ConnectToDatabase, Course, Order } from "@/lib/db";
import mongoose from "mongoose";

console.log("MONGODB_URL =", process.env.MONGODB_URL);

async function migrateCourseTitle() {
  try {
    await ConnectToDatabase();

    const orders = await Order.find({
      $or: [
        { courseTitle: { $exists: false } },
        { courseTitle: null },
        { courseTitle: "" },
      ],
    });

    console.log(`Tìm thấy ${orders.length} đơn hàng cần cập nhật...`);

    let updated = 0;
    let notFound = 0;

    for (const order of orders) {
      const course = await Course.findById(order.course);

      if (course) {
        // Course còn tồn tại → lấy title thật
        order.courseTitle = course.title;
        await order.save();
        updated++;
      } else {
        // Course đã bị xóa
        if (!order.courseTitle) {
          // Chỉ gán fallback khi chưa có title cũ
          order.courseTitle = "Khóa học không còn tồn tại";
          await order.save();
        }
        notFound++;
      }
    }
    console.log(`✅ Đã cập nhật: ${updated} đơn hàng`);
    console.log(`⚠️  Course đã bị xóa: ${notFound} đơn hàng`);
    console.log("Hoàn thành!");
  } catch (error) {
    console.error("Lỗi khi migrate:", error);
  } finally {
    await mongoose.disconnect();
  }
}

migrateCourseTitle();
