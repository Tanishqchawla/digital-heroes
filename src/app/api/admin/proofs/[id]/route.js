
import {
  getProof,
  editProof,
  removeProof,
} from "@/controllers/proofController";

export async function GET(request, context) {
  return getProof(request, context);
}

export async function PATCH(request, context) {
  return editProof(request, context);
}

export async function PUT(request, context) {
  return editProof(request, context);
}

export async function DELETE(request, context) {
  return removeProof(request, context);
}
