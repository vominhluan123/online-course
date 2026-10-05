import { getCheckout } from "@/actions/order/checkout-order";
import CheckoutCard from "@/components/order/CheckoutCard";

const CheckOut = async ({ params }: { params: Promise<{ code: string }> }) => {
  const { code } = await params;
  const checkoutDetails = await getCheckout(code);
  console.log("🚀 ~ CheckOut ~ checkoutDetails:", checkoutDetails);
  if (!checkoutDetails) {
    return <div>Không tìm thấy đơn hàng.</div>;
  }

  return <CheckoutCard checkoutDetails={checkoutDetails} />;
};
export default CheckOut;
