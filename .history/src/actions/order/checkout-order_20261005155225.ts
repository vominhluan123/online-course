import { ConnectToDatabase, Order } from "@/lib/db";

export async function getCheckout(code: string) {
  try {
    await ConnectToDatabase();
    const checkout = await Order.findOne({
      code,
    })
      .populate({
        path: "course",
        select: "title",
      })
      .populate({
        path: "voucher",
        select: "code type value",
      });
    if (!checkout) {
      return null;
    }
    return JSON.parse(JSON.stringify(checkout));
  } catch (error) {
    console.log(error);
  }
}
