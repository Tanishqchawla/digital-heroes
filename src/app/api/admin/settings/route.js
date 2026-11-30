import {
  getAdminSettings,
  updateAdminSettings,
} from "@/controllers/settingsController";

export async function GET() {
  return getAdminSettings();
}

export async function PUT(request) {
  return updateAdminSettings(request);
}