
import {
  getProduct,
  editProduct,
  removeProduct,
} from "@/controllers/productController";

export async function GET(request, context) {
  return getProduct(request, context);
}

export async function PUT(request, context) {
  return editProduct(request, context);
}

export async function PATCH(request, context) {
  return editProduct(request, context);
}

export async function DELETE(request, context) {
  return removeProduct(request, context);
}
