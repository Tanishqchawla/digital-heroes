
import { requireAdmin } from "@/middleware/adminAuth";
import {
  getAllPayments,
  getPaymentById,
  updatePaymentStatus,
} from "@/services/admin/payment.service";
import {
  successResponse,
  errorResponse,
} from "@/utils/api-response";

export async function listPayments(request) {
  try {
    const auth = await requireAdmin();
    if (auth.error) return auth.error;

    const { searchParams } = new URL(request.url);

    const result = await getAllPayments(auth.supabase, {
      search: searchParams.get("search") || "",
      status: searchParams.get("status") || "",
      page: searchParams.get("page") || 1,
      limit: searchParams.get("limit") || 10,
    });

    return successResponse(result, "Payments fetched successfully");
  } catch (error) {
    console.error("LIST PAYMENTS ERROR:", error);
    return errorResponse(error.message || "Unable to fetch payments", 500);
  }
}

export async function getPayment(request, context) {
  try {
    const auth = await requireAdmin();
    if (auth.error) return auth.error;

    const { id } = await context.params;
    const result = await getPaymentById(auth.supabase, id);

    return successResponse(result, "Payment fetched successfully");
  } catch (error) {
    console.error("GET PAYMENT ERROR:", error);
    return errorResponse(error.message || "Unable to fetch payment", 500);
  }
}

export async function editPaymentStatus(request, context) {
  try {
    const auth = await requireAdmin();
    if (auth.error) return auth.error;

    const { id } = await context.params;
    const body = await request.json();

    if (!body.status) {
      return errorResponse("Payment status is required", 400);
    }

    const result = await updatePaymentStatus(auth.supabase, id, body);

    return successResponse(result, "Payment status updated successfully");
  } catch (error) {
    console.error("UPDATE PAYMENT ERROR:", error);
    return errorResponse(error.message || "Unable to update payment", 500);
  }
}
