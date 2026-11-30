
import {
  getCustomer,
  editCustomer,
} from "@/controllers/customerController";

export async function GET(request, context) {
  return getCustomer(request, context);
}

export async function PATCH(request, context) {
  return editCustomer(request, context);
}
