
import {
  listDesigns,
  createNewDesign,
} from "@/controllers/designController";

export async function GET(request) {
  return listDesigns(request);
}

export async function POST(request) {
  return createNewDesign(request);
}
