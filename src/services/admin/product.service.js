
export async function getAllProducts(supabase, filters = {}) {
  const {
    search = "",
    divisionId = "",
    status = "",
    page = 1,
    limit = 10,
  } = filters;

  const from = (page - 1) * limit;
  const to = from + limit - 1;

  let query = supabase
    .from("products")
    .select("*", { count: "exact" })
    .order("created_at", { ascending: false })
    .range(from, to);

  if (search.trim()) {
    query = query.ilike("name", `%${search.trim()}%`);
  }

  if (divisionId) {
    query = query.eq("division_id", divisionId);
  }

  if (status === "active") query = query.eq("is_active", true);
  if (status === "inactive") query = query.eq("is_active", false);

  const { data, error, count } = await query;

  if (error) throw error;

  const divisionIds = [
    ...new Set((data || []).map((p) => p.division_id).filter(Boolean)),
  ];

  let divisions = [];

  if (divisionIds.length) {
    const { data: divisionData, error: divisionError } = await supabase
      .from("divisions")
      .select("id, name")
      .in("id", divisionIds);

    if (divisionError) throw divisionError;
    divisions = divisionData || [];
  }

  const divisionMap = Object.fromEntries(
    divisions.map((division) => [division.id, division])
  );

  return {
    products: (data || []).map((product) => ({
      ...product,
      division: divisionMap[product.division_id] || null,
    })),
    count: count || 0,
    page,
    limit,
    totalPages: Math.max(1, Math.ceil((count || 0) / limit)),
  };
}


export async function getProductById(supabase, id) {
  // Fetch product
  const { data: product, error: productError } = await supabase
    .from("products")
    .select("*")
    .eq("id", id)
    .single();

  if (productError) throw productError;

  // Fetch division, options and pricing rules separately
  const [
    divisionResult,
    optionsResult,
    pricingResult,
  ] = await Promise.all([
    supabase
      .from("divisions")
      .select("id, name")
      .eq("id", product.division_id)
      .maybeSingle(),

    supabase
      .from("product_options")
      .select("*")
      .eq("product_id", id),

    supabase
      .from("pricing_rules")
      .select("*")
      .eq("product_id", id),
  ]);

  if (divisionResult.error) throw divisionResult.error;
  if (optionsResult.error) throw optionsResult.error;
  if (pricingResult.error) throw pricingResult.error;

  // Return complete product details
  return {
    ...product,
    division: divisionResult.data || null,
    product_options: optionsResult.data || [],
    pricing_rules: pricingResult.data || [],
  };
}

export async function createProduct(supabase, payload) {
  const { data, error } = await supabase
    .from("products")
    .insert({
      division_id: payload.division_id,
      name: payload.name,
      slug: payload.slug,
      description: payload.description || null,
      base_price: Number(payload.base_price) || 0,
      image_url: payload.image_url || null,
      is_active: payload.is_active ?? true,
    })
    .select("*")
    .single();

  if (error) throw error;
  return data;
}

export async function updateProduct(supabase, id, payload) {
  const allowedFields = [
    "division_id",
    "name",
    "slug",
    "description",
    "base_price",
    "image_url",
    "is_active",
  ];

  const updates = {};

  for (const field of allowedFields) {
    if (Object.prototype.hasOwnProperty.call(payload, field)) {
      updates[field] =
        field === "base_price" ? Number(payload[field]) : payload[field];
    }
  }

  updates.updated_at = new Date().toISOString();

  const { data, error } = await supabase
    .from("products")
    .update(updates)
    .eq("id", id)
    .select("*")
    .single();

  if (error) throw error;
  return data;
}

export async function deleteProduct(supabase, id) {
  const { data, error } = await supabase
    .from("products")
    .delete()
    .eq("id", id)
    .select("id")
    .single();

  if (error) throw error;
  return data;
}

export async function getActiveDivisions(supabase) {
  const { data, error } = await supabase
    .from("divisions")
    .select("id, name")
    .eq("is_active", true)
    .order("name");

  if (error) throw error;
  return data || [];
}
