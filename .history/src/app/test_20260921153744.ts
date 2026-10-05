import { ConnectToDatabase, Course, Order } from "@/lib/db";
import dotenv from "dotenv";
import mongoose from "mongoose";
dotenv.config({ path: ".env.local" }); // hoặc ".env.local"

console.log("MONGODB_URL =", process.env.MONGODB_URL); // ← xem nó in ra gì
async function migrateCourseTitle() {
  try {
    // 1. Kết nối database (nếu chưa kết nối)
    await ConnectToDatabase();

    // 2. Lấy tất cả đơn hàng chưa có courseTitle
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
      // 3. Tìm course tương ứng
      const course = await Course.findById(order.course);

      if (course) {
        // Course còn tồn tại → lấy title
        order.courseTitle = course.title;
        await order.save();
        updated++;
      } else {
        // Course đã bị xóa → gán giá trị mặc định
        order.courseTitle = "Khóa học đã bị xóa";
        await order.save();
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

// Chạy hàm
migrateCourseTitle();
