
import { fetchReports } from "@/controllers/reportController";

export async function GET(request) {
  return fetchReports(request);
}
