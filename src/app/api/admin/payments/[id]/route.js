
import {
  getPayment,
  editPaymentStatus,
} from "@/controllers/paymentController";

export async function GET(request, context) {
  return getPayment(request, context);
}

export async function PATCH(request, context) {
  return editPaymentStatus(request, context);
}
