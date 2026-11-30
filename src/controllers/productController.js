
import { requireAdmin } from "@/middleware/adminAuth";
import {
  getAllProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  getActiveDivisions,
} from "@/services/admin/product.service";

import {
  successResponse,
  errorResponse,
} from "@/utils/api-response";

export async function listProducts(request) {
  const auth = await requireAdmin();
  if (!auth.authorized) return auth.response;

  try {
    const { searchParams } = new URL(request.url);

    const page = Math.max(1, Number(searchParams.get("page")) || 1);
    const limit = Math.min(100, Math.max(1, Number(searchParams.get("limit")) || 10));

    const result = await getAllProducts(auth.supabase, {
      search: searchParams.get("search") || "",
      divisionId: searchParams.get("division_id") || "",
      status: searchParams.get("status") || "",
      page,
      limit,
    });

    return successResponse(result, "Products fetched successfully.");
  } catch (error) {
    console.error("List products:", error);
    return errorResponse(error.message || "Unable to fetch products.");
  }
}

export async function getProduct(request, context) {
  try {
    const auth = await requireAdmin();
    if (auth.error) return auth.error;

    const { id } = await context.params;

    const product = await getProductById(auth.supabase, id);

    return successResponse(product, "Product fetched successfully");
  } catch (error) {
    console.error("GET PRODUCT ERROR:", error);
    return errorResponse(error.message || "Unable to fetch product", 500);
  }
}

export async function createNewProduct(request) {
  const auth = await requireAdmin();
  if (!auth.authorized) return auth.response;

  try {
    const body = await request.json();

    if (!body.name?.trim() || !body.slug?.trim()) {
      return errorResponse("Product name and slug are required.", 400);
    }

    if (!body.division_id) {
      return errorResponse("Please select a division.", 400);
    }

    if (body.base_price === undefined || Number(body.base_price) < 0) {
      return errorResponse("Please enter a valid base price.", 400);
    }

    const product = await createProduct(auth.supabase, body);

    return successResponse({ product }, "Product created successfully.", 201);
  } catch (error) {
    console.error("Create product:", error);
    return errorResponse(error.message || "Unable to create product.");
  }
}

export async function editProduct(request, context) {
  const auth = await requireAdmin();
  if (!auth.authorized) return auth.response;

  try {
    const { id } = await context.params;
    const body = await request.json();

    if (body.name !== undefined && !body.name.trim()) {
      return errorResponse("Product name cannot be empty.", 400);
    }

    const product = await updateProduct(auth.supabase, id, body);

    return successResponse({ product }, "Product updated successfully.");
  } catch (error) {
    console.error("Update product:", error);
    return errorResponse(error.message || "Unable to update product.");
  }
}

export async function removeProduct(request, context) {
  const auth = await requireAdmin();
  if (!auth.authorized) return auth.response;

  try {
    const { id } = await context.params;
    await deleteProduct(auth.supabase, id);

    return successResponse(null, "Product deleted successfully.");
  } catch (error) {
    console.error("Delete product:", error);
    return errorResponse(
      error.message || "Unable to delete product. It may have linked records."
    );
  }
}

export async function listProductDivisions() {
  const auth = await requireAdmin();
  if (!auth.authorized) return auth.response;

  try {
    const divisions = await getActiveDivisions(auth.supabase);
    return successResponse({ divisions });
  } catch (error) {
    console.error("Product divisions:", error);
    return errorResponse(error.message || "Unable to fetch divisions.");
  }
}
