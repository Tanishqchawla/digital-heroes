
import { requireAdmin } from "@/middleware/adminAuth";
import {
  getAllCustomers,
  getCustomerById,
  updateCustomer,
} from "@/services/admin/customer.service";
import {
  successResponse,
  errorResponse,
} from "@/utils/api-response";

export async function listCustomers(request) {
  try {
    const auth = await requireAdmin();
    if (auth.error) return auth.error;

    const { searchParams } = new URL(request.url);

    const result = await getAllCustomers(auth.supabase, {
      search: searchParams.get("search") || "",
      role: searchParams.get("role") || "",
      page: Number(searchParams.get("page") || 1),
      limit: Number(searchParams.get("limit") || 10),
    });

    return successResponse(result, "Customers fetched successfully");
  } catch (error) {
    console.error("LIST CUSTOMERS ERROR:", error);
    return errorResponse(error.message || "Unable to fetch customers", 500);
  }
}

export async function getCustomer(request, context) {
  try {
    const auth = await requireAdmin();
    if (auth.error) return auth.error;

    const { id } = await context.params;

    const customer = await getCustomerById(auth.supabase, id);

    return successResponse(customer, "Customer fetched successfully");
  } catch (error) {
    console.error("GET CUSTOMER ERROR:", error);
    return errorResponse(error.message || "Unable to fetch customer", 500);
  }
}

export async function editCustomer(request, context) {
  try {
    const auth = await requireAdmin();
    if (auth.error) return auth.error;

    const { id } = await context.params;
    const body = await request.json();

    if (
      body.full_name !== undefined &&
      !String(body.full_name).trim()
    ) {
      return errorResponse("Customer name cannot be empty", 400);
    }

    const customer = await updateCustomer(auth.supabase, id, body);

    return successResponse(customer, "Customer updated successfully");
  } catch (error) {
    console.error("UPDATE CUSTOMER ERROR:", error);
    return errorResponse(error.message || "Unable to update customer", 500);
  }
}
