
import {
  listDivisions,
  createDivision,
} from "@/controllers/divisionController";

export async function GET(request) {
  return listDivisions(request);
}

export async function POST(request) {
  return createDivision(request);
}
