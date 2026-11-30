
import { listPayments } from "@/controllers/paymentController";

export async function GET(request) {
  return listPayments(request);
}
