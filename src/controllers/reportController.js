
import { requireAdmin } from "@/middleware/adminAuth";
import { getReports } from "@/services/admin/report.service";
import {
  successResponse,
  errorResponse,
} from "@/utils/api-response";

export async function fetchReports(request) {
  try {
    const auth = await requireAdmin();
    if (auth.error) return auth.error;

    const { searchParams } = new URL(request.url);

    const result = await getReports(auth.supabase, {
      from: searchParams.get("from") || "",
      to: searchParams.get("to") || "",
    });

    return successResponse(result, "Reports fetched successfully");
  } catch (error) {
    console.error("REPORTS ERROR:", error);
    return errorResponse(error.message || "Unable to fetch reports", 500);
  }
}
