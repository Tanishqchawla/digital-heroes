
import { listCustomers } from "@/controllers/customerController";

export async function GET(request) {
  return listCustomers(request);
}
