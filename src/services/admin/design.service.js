
export async function getAllDesigns(supabase, filters = {}) {
  const {
    search = "",
    status = "",
    page = 1,
    limit = 10,
  } = filters;

  const currentPage = Math.max(1, Number(page) || 1);
  const pageLimit = Math.min(100, Math.max(1, Number(limit) || 10));
  const from = (currentPage - 1) * pageLimit;

  let query = supabase
    .from("designs")
    .select("*", { count: "exact" })
    .order("created_at", { ascending: false })
    .range(from, from + pageLimit - 1);

  if (search) {
    query = query.ilike("name", `%${search}%`);
  }

  if (status) {
    query = query.eq("status", status);
  }

  const { data, error, count } = await query;
  if (error) throw error;

  const designs = data || [];
  const customerIds = [...new Set(designs.map((d) => d.customer_id).filter(Boolean))];
  const productIds = [...new Set(designs.map((d) => d.product_id).filter(Boolean))];

  const [customersResult, productsResult] = await Promise.all([
    customerIds.length
      ? supabase.from("profiles").select("id, full_name, phone").in("id", customerIds)
      : Promise.resolve({ data: [], error: null }),
    productIds.length
      ? supabase.from("products").select("id, name").in("id", productIds)
      : Promise.resolve({ data: [], error: null }),
  ]);

  if (customersResult.error) throw customersResult.error;
  if (productsResult.error) throw productsResult.error;

  const customerMap = Object.fromEntries(
    (customersResult.data || []).map((item) => [item.id, item])
  );

  const productMap = Object.fromEntries(
    (productsResult.data || []).map((item) => [item.id, item])
  );

  return {
    designs: designs.map((design) => ({
      ...design,
      customer: customerMap[design.customer_id] || null,
      product: productMap[design.product_id] || null,
    })),
    pagination: {
      page: currentPage,
      limit: pageLimit,
      total: count || 0,
      totalPages: Math.ceil((count || 0) / pageLimit),
    },
  };
}

export async function getDesignById(supabase, id) {
  const { data: design, error } = await supabase
    .from("designs")
    .select("*")
    .eq("id", id)
    .single();

  if (error) throw error;

  const [customerResult, productResult, orderItemsResult] = await Promise.all([
    design.customer_id
      ? supabase.from("profiles").select("*").eq("id", design.customer_id).maybeSingle()
      : Promise.resolve({ data: null, error: null }),

    design.product_id
      ? supabase.from("products").select("*").eq("id", design.product_id).maybeSingle()
      : Promise.resolve({ data: null, error: null }),

    supabase.from("order_items").select("*").eq("design_id", id),
  ]);

  if (customerResult.error) throw customerResult.error;
  if (productResult.error) throw productResult.error;
  if (orderItemsResult.error) throw orderItemsResult.error;

  return {
    ...design,
    customer: customerResult.data,
    product: productResult.data,
    order_items: orderItemsResult.data || [],
  };
}

export async function getDesignFormOptions(supabase) {
  const [customersResult, productsResult] = await Promise.all([
    supabase
      .from("profiles")
      .select("id, full_name, phone")
      .order("full_name", { ascending: true })
      .limit(500),

    supabase
      .from("products")
      .select("id, name")
      .order("name", { ascending: true })
      .limit(500),
  ]);

  if (customersResult.error) throw customersResult.error;
  if (productsResult.error) throw productsResult.error;

  return {
    customers: customersResult.data || [],
    products: productsResult.data || [],
  };
}

export async function createDesign(supabase, payload) {
  const { data, error } = await supabase
    .from("designs")
    .insert({
      customer_id: payload.customer_id,
      product_id: payload.product_id || null,
      name: payload.name.trim(),
      artwork_url: payload.artwork_url || null,
      preview_url: payload.preview_url || null,
      design_data: payload.design_data || {},
      status: payload.status || "draft",
    })
    .select("*")
    .single();

  if (error) throw error;
  return data;
}

export async function updateDesign(supabase, id, payload) {
  const updateData = {};

  const allowedFields = [
    "customer_id",
    "product_id",
    "name",
    "artwork_url",
    "preview_url",
    "design_data",
    "status",
  ];

  allowedFields.forEach((field) => {
    if (payload[field] !== undefined) {
      updateData[field] = payload[field];
    }
  });

  if (updateData.name !== undefined) {
    updateData.name = updateData.name.trim();
  }

  const { data, error } = await supabase
    .from("designs")
    .update(updateData)
    .eq("id", id)
    .select("*")
    .single();

  if (error) throw error;
  return data;
}

export async function deleteDesign(supabase, id) {
  const { error } = await supabase
    .from("designs")
    .delete()
    .eq("id", id);

  if (error) throw error;
  return true;
}
