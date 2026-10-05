import { getAllOrders } from "@/actions/order/get-order";
import { RefreshButton } from "@/components/ui/RefreshButton";
import { columns } from "./columns";
import { DataTable } from "./data-table";

const page = async () => {
  const orders = await getAllOrders();
  console.log("🚀 ~ page ~ orders:", orders);
  const data = orders.map((order) => ({
    _id: order._id.toString(),
    code: order.code,
    course: order.course
      ? order.course.title
      : order.courseTitle
        ? `${order.courseTitle} (đã bị xóa)`
        : "Khóa học đã bị xóa",
    courseId: order.course?._id.toString() ?? "",
    user: order.user
      ? order.user.email
      : order.userEmail
        ? `${order.userEmail} (đã bị xóa)`
        : "Người dùng đã bị xóa",
    userId: order.user?._id.toString() ?? "",
    originalPrice: order.originalPrice,
    salePrice: order.salePrice,
    discount: order.discount,
    total: order.total,
    voucherCode: order.voucher ?? "-",
    status: order.status,
    createdAt: order.createdAt,
    v
  }));

  if (!data.length) {
    return <h2>Chưa có đơn hàng</h2>;
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-end">
        <RefreshButton />
      </div>
      <DataTable columns={columns} data={data} searchKey="code" />
    </div>
  );
};

export default page;
