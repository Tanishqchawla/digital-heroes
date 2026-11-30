
import { requireAdmin } from "@/middleware/adminAuth";
import {
  getAllOrders,
  getOrderById,
  updateOrder,
  deleteOrder,
} from "@/services/admin/order.service";
import {
  successResponse,
  errorResponse,
} from "@/utils/api-response";

const ORDER_STATUSES = [
  "quote",
  "order",
  "artwork",
  "proof",
  "production",
  "completed",
  "cancelled",
];

const PAYMENT_STATUSES = [
  "pending",
  "paid",
  "partially_paid",
  "failed",
  "refunded",
];

export async function listOrders(request) {
  const auth = await requireAdmin();
  if (!auth.authorized) return auth.response;

  try {
    const { searchParams } = new URL(request.url);

    const page = Math.max(1, Number(searchParams.get("page")) || 1);
    const limit = Math.min(
      100,
      Math.max(1, Number(searchParams.get("limit")) || 10)
    );

    const result = await getAllOrders(auth.supabase, {
      search: searchParams.get("search") || "",
      status: searchParams.get("status") || "",
      paymentStatus: searchParams.get("payment_status") || "",
      page,
      limit,
    });

    return successResponse(result, "Orders fetched successfully.");
  } catch (error) {
    console.error("List orders error:", error);
    return errorResponse(error.message || "Unable to fetch orders.", 500);
  }
}

export async function getOrder(request, context) {
  const auth = await requireAdmin();
  if (!auth.authorized) return auth.response;

  try {
    const { id } = await context.params;
    const order = await getOrderById(auth.supabase, id);

    return successResponse({ order }, "Order fetched successfully.");
  } catch (error) {
    console.error("Get order error:", error);
    return errorResponse(error.message || "Unable to fetch order.", 404);
  }
}

export async function editOrder(request, context) {
  const auth = await requireAdmin();
  if (!auth.authorized) return auth.response;

  try {
    const { id } = await context.params;
    const body = await request.json();

    if (
      body.status !== undefined &&
      !ORDER_STATUSES.includes(body.status)
    ) {
      return errorResponse("Invalid order status.", 400);
    }

    if (
      body.payment_status !== undefined &&
      !PAYMENT_STATUSES.includes(body.payment_status)
    ) {
      return errorResponse("Invalid payment status.", 400);
    }

    const order = await updateOrder(auth.supabase, id, body);

    return successResponse({ order }, "Order updated successfully.");
  } catch (error) {
    console.error("Update order error:", error);
    return errorResponse(error.message || "Unable to update order.", 500);
  }
}

export async function removeOrder(request, context) {
  const auth = await requireAdmin();
  if (!auth.authorized) return auth.response;

  try {
    const { id } = await context.params;
    await deleteOrder(auth.supabase, id);

    return successResponse(null, "Order deleted successfully.");
  } catch (error) {
    console.error("Delete order error:", error);
    return errorResponse(
      error.message || "Unable to delete order. It may have linked records.",
      500
    );
  }
}
