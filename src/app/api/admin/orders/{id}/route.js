
import {
  getOrder,
  editOrder,
  removeOrder,
} from "@/controllers/orderController";

export async function GET(request, context) {
  return getOrder(request, context);
}

export async function PATCH(request, context) {
  return editOrder(request, context);
}

export async function DELETE(request, context) {
  return removeOrder(request, context);
}
