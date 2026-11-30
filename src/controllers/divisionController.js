
import {
  getAllDivisions,
  getDivisionById,
  createDivision as createDivisionService,
  updateDivision as updateDivisionService,
  deleteDivision as deleteDivisionService,
} from "@/services/admin/division.service";

import { requireAdmin } from "@/middleware/adminAuth";
import {
  successResponse,
  errorResponse,
} from "@/utils/api-response";

export async function listDivisions(request) {
  const auth = await requireAdmin();
  if (!auth.authorized) return auth.response;

  try {
    const { searchParams } = new URL(request.url);

    const result = await getAllDivisions(auth.supabase, {
      search: searchParams.get("search") || "",
      status: searchParams.get("status") || "",
      page: searchParams.get("page"),
      limit: searchParams.get("limit"),
    });

    return successResponse(result, "Divisions fetched successfully.");
  } catch (error) {
    console.error("List divisions error:", error);
    return errorResponse(error.message || "Failed to fetch divisions.", 400);
  }
}

export async function createDivision(request) {
  const auth = await requireAdmin();
  if (!auth.authorized) return auth.response;

  try {
    const body = await request.json();

    if (!body.name || typeof body.name !== "string") {
      return errorResponse("Division name is required.", 422);
    }

    if (!body.slug || typeof body.slug !== "string") {
      return errorResponse("Division slug is required.", 422);
    }

    if (typeof body.is_active !== "undefined" &&
        typeof body.is_active !== "boolean") {
      return errorResponse("is_active must be a boolean.", 422);
    }

    const data = await createDivisionService(auth.supabase, body);

    return successResponse(data, "Division created successfully.", 201);
  } catch (error) {
    console.error("Create division error:", error);
    return errorResponse(error.message || "Failed to create division.", 400);
  }
}

export async function getDivision(request, context) {
  const auth = await requireAdmin();
  if (!auth.authorized) return auth.response;

  try {
    const { id } = await context.params;

    const data = await getDivisionById(auth.supabase, id);

    return successResponse(data, "Division fetched successfully.");
  } catch (error) {
    console.error("Get division error:", error);
    return errorResponse(error.message || "Division not found.", 404);
  }
}

export async function updateDivision(request, context) {
  const auth = await requireAdmin();
  if (!auth.authorized) return auth.response;

  try {
    const { id } = await context.params;
    const body = await request.json();

    if (body.name !== undefined &&
        (typeof body.name !== "string" || !body.name.trim())) {
      return errorResponse("Invalid division name.", 422);
    }

    if (body.slug !== undefined &&
        (typeof body.slug !== "string" || !body.slug.trim())) {
      return errorResponse("Invalid division slug.", 422);
    }

    if (body.is_active !== undefined &&
        typeof body.is_active !== "boolean") {
      return errorResponse("is_active must be a boolean.", 422);
    }

    const data = await updateDivisionService(auth.supabase, id, body);

    return successResponse(data, "Division updated successfully.");
  } catch (error) {
    console.error("Update division error:", error);
    return errorResponse(error.message || "Failed to update division.", 400);
  }
}

export async function removeDivision(request, context) {
  const auth = await requireAdmin();
  if (!auth.authorized) return auth.response;

  try {
    const { id } = await context.params;

    const data = await deleteDivisionService(auth.supabase, id);

    return successResponse(data, "Division deleted successfully.");
  } catch (error) {
    console.error("Delete division error:", error);
    return errorResponse(error.message || "Failed to delete division.", 400);
  }
}
