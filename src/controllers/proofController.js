
import { requireAdmin } from "@/middleware/adminAuth";
import {
  getAllProofs,
  getProofById,
  getProofFormOptions,
  createProof,
  updateProof,
  deleteProof,
} from "@/services/admin/proof.service";
import {
  successResponse,
  errorResponse,
} from "@/utils/api-response";

export async function listProofs(request) {
  try {
    const auth = await requireAdmin();
    if (auth.error) return auth.error;

    const { searchParams } = new URL(request.url);

    const result = await getAllProofs(auth.supabase, {
      search: searchParams.get("search") || "",
      status: searchParams.get("status") || "",
      page: searchParams.get("page") || 1,
      limit: searchParams.get("limit") || 10,
    });

    return successResponse(result, "Proofs fetched successfully");
  } catch (error) {
    console.error("LIST PROOFS ERROR:", error);
    return errorResponse(error.message || "Unable to fetch proofs", 500);
  }
}

export async function proofOptions() {
  try {
    const auth = await requireAdmin();
    if (auth.error) return auth.error;

    const result = await getProofFormOptions(auth.supabase);
    return successResponse(result, "Proof options fetched successfully");
  } catch (error) {
    console.error("PROOF OPTIONS ERROR:", error);
    return errorResponse(error.message || "Unable to fetch orders", 500);
  }
}

export async function getProof(request, context) {
  try {
    const auth = await requireAdmin();
    if (auth.error) return auth.error;

    const { id } = await context.params;
    const result = await getProofById(auth.supabase, id);

    return successResponse(result, "Proof fetched successfully");
  } catch (error) {
    console.error("GET PROOF ERROR:", error);
    return errorResponse(error.message || "Unable to fetch proof", 500);
  }
}

export async function createNewProof(request) {
  try {
    const auth = await requireAdmin();
    if (auth.error) return auth.error;

    const body = await request.json();

    if (!body.order_id) {
      return errorResponse("Please select an order", 400);
    }

    if (!body.artwork_url && !body.preview_url) {
      return errorResponse("Upload artwork or preview image", 400);
    }

    const result = await createProof(auth.supabase, body);
    return successResponse(result, "Proof created successfully", 201);
  } catch (error) {
    console.error("CREATE PROOF ERROR:", error);
    return errorResponse(error.message || "Unable to create proof", 500);
  }
}

export async function editProof(request, context) {
  try {
    const auth = await requireAdmin();
    if (auth.error) return auth.error;

    const { id } = await context.params;
    const body = await request.json();

    if (
      body.status &&
      !["pending", "approved", "changes_requested"].includes(body.status)
    ) {
      return errorResponse("Invalid proof status", 400);
    }

    const result = await updateProof(auth.supabase, id, body);
    return successResponse(result, "Proof updated successfully");
  } catch (error) {
    console.error("UPDATE PROOF ERROR:", error);
    return errorResponse(error.message || "Unable to update proof", 500);
  }
}

export async function removeProof(request, context) {
  try {
    const auth = await requireAdmin();
    if (auth.error) return auth.error;

    const { id } = await context.params;
    await deleteProof(auth.supabase, id);

    return successResponse({ id }, "Proof deleted successfully");
  } catch (error) {
    console.error("DELETE PROOF ERROR:", error);
    return errorResponse(error.message || "Unable to delete proof", 500);
  }
}
