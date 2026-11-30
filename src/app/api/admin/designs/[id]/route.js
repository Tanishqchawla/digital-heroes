
import {
  getDesign,
  editDesign,
  removeDesign,
} from "@/controllers/designController";

export async function GET(request, context) {
  return getDesign(request, context);
}

export async function PUT(request, context) {
  return editDesign(request, context);
}

export async function PATCH(request, context) {
  return editDesign(request, context);
}

export async function DELETE(request, context) {
  return removeDesign(request, context);
}
