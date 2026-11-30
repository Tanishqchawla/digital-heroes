
import { requireAdmin } from "@/middleware/adminAuth";
import {
  getAllDesigns,
  getDesignById,
  getDesignFormOptions,
  createDesign,
  updateDesign,
  deleteDesign,
} from "@/services/admin/design.service";
import {
  successResponse,
  errorResponse,
} from "@/utils/api-response";

export async function listDesigns(request) {
  try {
    const auth = await requireAdmin();
    if (auth.error) return auth.error;

    const { searchParams } = new URL(request.url);

    const result = await getAllDesigns(auth.supabase, {
      search: searchParams.get("search") || "",
      status: searchParams.get("status") || "",
      page: searchParams.get("page") || 1,
      limit: searchParams.get("limit") || 10,
    });

    return successResponse(result, "Designs fetched successfully");
  } catch (error) {
    console.error("LIST DESIGNS ERROR:", error);
    return errorResponse(error.message || "Unable to fetch designs", 500);
  }
}

export async function designFormOptions() {
  try {
    const auth = await requireAdmin();
    if (auth.error) return auth.error;

    const result = await getDesignFormOptions(auth.supabase);
    return successResponse(result, "Form options fetched successfully");
  } catch (error) {
    console.error("DESIGN OPTIONS ERROR:", error);
    return errorResponse(error.message || "Unable to fetch form options", 500);
  }
}

export async function getDesign(request, context) {
  try {
    const auth = await requireAdmin();
    if (auth.error) return auth.error;

    const { id } = await context.params;
    const result = await getDesignById(auth.supabase, id);

    return successResponse(result, "Design fetched successfully");
  } catch (error) {
    console.error("GET DESIGN ERROR:", error);
    return errorResponse(error.message || "Unable to fetch design", 500);
  }
}

export async function createNewDesign(request) {
  try {
    const auth = await requireAdmin();
    if (auth.error) return auth.error;

    const body = await request.json();

    if (!body.name?.trim()) {
      return errorResponse("Design name is required", 400);
    }

    if (!body.customer_id) {
      return errorResponse("Please select a customer", 400);
    }

    const validStatuses = ["draft", "submitted", "approved", "archived"];
    if (body.status && !validStatuses.includes(body.status)) {
      return errorResponse("Invalid design status", 400);
    }

    const result = await createDesign(auth.supabase, body);
    return successResponse(result, "Design created successfully", 201);
  } catch (error) {
    console.error("CREATE DESIGN ERROR:", error);
    return errorResponse(error.message || "Unable to create design", 500);
  }
}

export async function editDesign(request, context) {
  try {
    const auth = await requireAdmin();
    if (auth.error) return auth.error;

    const { id } = await context.params;
    const body = await request.json();

    if (body.name !== undefined && !body.name.trim()) {
      return errorResponse("Design name cannot be empty", 400);
    }

    const validStatuses = ["draft", "submitted", "approved", "archived"];
    if (body.status && !validStatuses.includes(body.status)) {
      return errorResponse("Invalid design status", 400);
    }

    const result = await updateDesign(auth.supabase, id, body);
    return successResponse(result, "Design updated successfully");
  } catch (error) {
    console.error("UPDATE DESIGN ERROR:", error);
    return errorResponse(error.message || "Unable to update design", 500);
  }
}

export async function removeDesign(request, context) {
  try {
    const auth = await requireAdmin();
    if (auth.error) return auth.error;

    const { id } = await context.params;
    await deleteDesign(auth.supabase, id);

    return successResponse({ id }, "Design deleted successfully");
  } catch (error) {
    console.error("DELETE DESIGN ERROR:", error);
    return errorResponse(error.message || "Unable to delete design", 500);
  }
}
