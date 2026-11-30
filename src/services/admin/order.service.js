
export async function getAllOrders(supabase, filters = {}) {
  const {
    search = "",
    status = "",
    paymentStatus = "",
    page = 1,
    limit = 10,
  } = filters;

  const from = (page - 1) * limit;
  const to = from + limit - 1;

  let query = supabase
    .from("orders")
    .select("*", { count: "exact" })
    .order("created_at", { ascending: false })
    .range(from, to);

  if (status) query = query.eq("status", status);

  if (paymentStatus) {
    query = query.eq("payment_status", paymentStatus);
  }

  if (search.trim()) {
    query = query.ilike("order_number", `%${search.trim()}%`);
  }

  const { data: orders, error, count } = await query;

  if (error) throw error;

  const customerIds = [
    ...new Set((orders || []).map((o) => o.customer_id).filter(Boolean)),
  ];

  let customers = [];

  if (customerIds.length) {
    const { data, error: customerError } = await supabase
      .from("profiles")
      .select("*")
      .in("id", customerIds);

    if (customerError) throw customerError;
    customers = data || [];
  }

  const customerMap = Object.fromEntries(
    customers.map((customer) => [customer.id, customer])
  );

  return {
    orders: (orders || []).map((order) => ({
      ...order,
      customer: customerMap[order.customer_id] || null,
    })),
    count: count || 0,
    page,
    limit,
    totalPages: Math.max(1, Math.ceil((count || 0) / limit)),
  };
}

export async function getOrderById(supabase, id) {
  const { data: order, error } = await supabase
    .from("orders")
    .select("*")
    .eq("id", id)
    .single();

  if (error) throw error;

  const [
    { data: customer, error: customerError },
    { data: items, error: itemsError },
    { data: payments, error: paymentsError },
  ] = await Promise.all([
    order.customer_id
      ? supabase.from("profiles").select("*").eq("id", order.customer_id).maybeSingle()
      : Promise.resolve({ data: null, error: null }),

    supabase.from("order_items").select("*").eq("order_id", id),

    supabase.from("payments").select("*").eq("order_id", id),
  ]);

  if (customerError) throw customerError;
  if (itemsError) throw itemsError;
  if (paymentsError) throw paymentsError;

  const productIds = [
    ...new Set((items || []).map((item) => item.product_id).filter(Boolean)),
  ];

  const designIds = [
    ...new Set((items || []).map((item) => item.design_id).filter(Boolean)),
  ];

  const [{ data: products, error: productError }, { data: designs, error: designError }] =
    await Promise.all([
      productIds.length
        ? supabase.from("products").select("*").in("id", productIds)
        : Promise.resolve({ data: [], error: null }),

      designIds.length
        ? supabase.from("designs").select("*").in("id", designIds)
        : Promise.resolve({ data: [], error: null }),
    ]);

  if (productError) throw productError;
  if (designError) throw designError;

  const productMap = Object.fromEntries(
    (products || []).map((product) => [product.id, product])
  );

  const designMap = Object.fromEntries(
    (designs || []).map((design) => [design.id, design])
  );

  return {
    ...order,
    customer,
    items: (items || []).map((item) => ({
      ...item,
      product: productMap[item.product_id] || null,
      design: designMap[item.design_id] || null,
    })),
    payments: payments || [],
  };
}

export async function updateOrder(supabase, id, payload) {
  const allowedFields = [
    "status",
    "payment_status",
    "shipping_address",
    "notes",
  ];

  const updates = {};

  allowedFields.forEach((field) => {
    if (Object.prototype.hasOwnProperty.call(payload, field)) {
      updates[field] = payload[field];
    }
  });

  if (!Object.keys(updates).length) {
    throw new Error("No valid fields provided.");
  }

  updates.updated_at = new Date().toISOString();

  const { data, error } = await supabase
    .from("orders")
    .update(updates)
    .eq("id", id)
    .select("*")
    .single();

  if (error) throw error;
  return data;
}

export async function deleteOrder(supabase, id) {
  const { data, error } = await supabase
    .from("orders")
    .delete()
    .eq("id", id)
    .select("*")
    .single();

  if (error) throw error;
  return data;
}
