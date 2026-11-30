
import { productionOptions } from "@/controllers/productionController";

export async function GET() {
  return productionOptions();
}
