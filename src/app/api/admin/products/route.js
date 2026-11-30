
import {
  listProducts,
  createNewProduct,
  listProductDivisions,
} from "@/controllers/productController";

export async function GET(request) {
  if (new URL(request.url).searchParams.get("resource") === "divisions") {
    return listProductDivisions();
  }

  return listProducts(request);
}

export async function POST(request) {
  return createNewProduct(request);
}
