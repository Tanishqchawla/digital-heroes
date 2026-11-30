import { requireAdmin } from "@/middleware/adminAuth";
import { successResponse, errorResponse } from "@/utils/api-response";
import {
  getSettings,
  saveSettings,
} from "@/services/admin/settings.service";

export async function getAdminSettings() {
  try {
    await requireAdmin();

    const settings = await getSettings();
    return successResponse(settings, "Settings fetched successfully");
  } catch (error) {
    return errorResponse(error.message || "Failed to fetch settings", 500);
  }
}

export async function updateAdminSettings(request) {
  try {
    const user = await requireAdmin();
    const body = await request.json();

    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return errorResponse("Invalid settings data", 400);
    }

    const settings = await saveSettings(body, user?.id);
    return successResponse(settings, "Settings updated successfully");
  } catch (error) {
    return errorResponse(error.message || "Failed to update settings", 500);
  }
}