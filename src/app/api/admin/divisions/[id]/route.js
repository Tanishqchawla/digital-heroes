
import {
  getDivision,
  updateDivision,
  removeDivision,
} from "@/controllers/divisionController";

export async function GET(request, context) {
  return getDivision(request, context);
}

export async function PUT(request, context) {
  return updateDivision(request, context);
}

export async function PATCH(request, context) {
  return updateDivision(request, context);
}

export async function DELETE(request, context) {
  return removeDivision(request, context);
}
