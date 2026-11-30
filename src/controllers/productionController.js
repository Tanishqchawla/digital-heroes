
import { requireAdmin } from "@/middleware/adminAuth";
import {
  getAllProductionJobs,
  getProductionJobById,
  getProductionFormOptions,
  createProductionJob,
  updateProductionJob,
  deleteProductionJob,
} from "@/services/admin/production.service";
import {
  successResponse,
  errorResponse,
} from "@/utils/api-response";

export async function listProductionJobs(request) {
  try {
    const auth = await requireAdmin();
    if (auth.error) return auth.error;

    const { searchParams } = new URL(request.url);

    const result = await getAllProductionJobs(auth.supabase, {
      search: searchParams.get("search") || "",
      status: searchParams.get("status") || "",
      page: searchParams.get("page") || 1,
      limit: searchParams.get("limit") || 10,
    });

    return successResponse(result, "Production jobs fetched successfully");
  } catch (error) {
    console.error("PRODUCTION LIST ERROR:", error);
    return errorResponse(error.message || "Unable to fetch production jobs", 500);
  }
}

export async function productionOptions() {
  try {
    const auth = await requireAdmin();
    if (auth.error) return auth.error;

    const result = await getProductionFormOptions(auth.supabase);
    return successResponse(result, "Production options fetched successfully");
  } catch (error) {
    console.error("PRODUCTION OPTIONS ERROR:", error);
    return errorResponse(error.message || "Unable to load production options", 500);
  }
}

export async function getProductionJob(request, context) {
  try {
    const auth = await requireAdmin();
    if (auth.error) return auth.error;

    const { id } = await context.params;
    const result = await getProductionJobById(auth.supabase, id);

    return successResponse(result, "Production job fetched successfully");
  } catch (error) {
    console.error("GET PRODUCTION JOB ERROR:", error);
    return errorResponse(error.message || "Unable to fetch production job", 500);
  }
}

export async function createNewProductionJob(request) {
  try {
    const auth = await requireAdmin();
    if (auth.error) return auth.error;

    const body = await request.json();

    if (!body.order_id) {
      return errorResponse("Please select an approved order", 400);
    }

    const result = await createProductionJob(auth.supabase, body);

    return successResponse(result, "Production job created successfully", 201);
  } catch (error) {
    console.error("CREATE PRODUCTION JOB ERROR:", error);
    return errorResponse(error.message || "Unable to create production job", 500);
  }
}

export async function editProductionJob(request, context) {
  try {
    const auth = await requireAdmin();
    if (auth.error) return auth.error;

    const { id } = await context.params;
    const body = await request.json();

    const result = await updateProductionJob(auth.supabase, id, body);

    return successResponse(result, "Production job updated successfully");
  } catch (error) {
    console.error("UPDATE PRODUCTION JOB ERROR:", error);
    return errorResponse(error.message || "Unable to update production job", 500);
  }
}

export async function removeProductionJob(request, context) {
  try {
    const auth = await requireAdmin();
    if (auth.error) return auth.error;

    const { id } = await context.params;
    await deleteProductionJob(auth.supabase, id);

    return successResponse({ id }, "Production job deleted successfully");
  } catch (error) {
    console.error("DELETE PRODUCTION JOB ERROR:", error);
    return errorResponse(error.message || "Unable to delete production job", 500);
  }
}
