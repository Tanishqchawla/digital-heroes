
import { listOrders } from "@/controllers/orderController";

export async function GET(request) {
  return listOrders(request);
}
