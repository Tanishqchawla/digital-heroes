
import {
  getProductionJob,
  editProductionJob,
  removeProductionJob,
} from "@/controllers/productionController";

export async function GET(request, context) {
  return getProductionJob(request, context);
}

export async function PATCH(request, context) {
  return editProductionJob(request, context);
}

export async function PUT(request, context) {
  return editProductionJob(request, context);
}

export async function DELETE(request, context) {
  return removeProductionJob(request, context);
}
