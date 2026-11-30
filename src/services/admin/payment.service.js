
export async function getAllPayments(supabase, filters = {}) {
  const page = Math.max(1, Number(filters.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(filters.limit) || 10));
  const from = (page - 1) * limit;

  let query = supabase
    .from("payments")
    .select("*", { count: "exact" })
    .order("created_at", { ascending: false })
    .range(from, from + limit - 1);

  if (filters.status) {
    query = query.eq("status", filters.status);
  }

  const { data, error, count } = await query;
  if (error) throw error;

  const payments = data || [];

  const orderIds = [...new Set(payments.map((p) => p.order_id).filter(Boolean))];
  const customerIds = [...new Set(payments.map((p) => p.customer_id).filter(Boolean))];

  const [ordersResult, customersResult] = await Promise.all([
    orderIds.length
      ? supabase.from("orders").select("*").in("id", orderIds)
      : Promise.resolve({ data: [], error: null }),

    customerIds.length
      ? supabase
          .from("profiles")
          .select("id, full_name, phone")
          .in("id", customerIds)
      : Promise.resolve({ data: [], error: null }),
  ]);

  if (ordersResult.error) throw ordersResult.error;
  if (customersResult.error) throw customersResult.error;

  const orderMap = Object.fromEntries(
    (ordersResult.data || []).map((order) => [order.id, order])
  );

  const customerMap = Object.fromEntries(
    (customersResult.data || []).map((customer) => [customer.id, customer])
  );

  let enriched = payments.map((payment) => ({
    ...payment,
    order: orderMap[payment.order_id] || null,
    customer: customerMap[payment.customer_id] || null,
  }));

  const search = String(filters.search || "").trim().toLowerCase();

  if (search) {
    enriched = enriched.filter((payment) =>
      [
        payment.order?.order_number,
        payment.customer?.full_name,
        payment.customer?.phone,
        payment.transaction_id,
        payment.payment_id,
        payment.status,
        payment.payment_method,
        payment.method,
      ]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(search))
    );
  }

  return {
    payments: enriched,
    pagination: {
      page,
      limit,
      total: count || 0,
      totalPages: Math.ceil((count || 0) / limit),
    },
  };
}

export async function getPaymentById(supabase, id) {
  const { data: payment, error } = await supabase
    .from("payments")
    .select("*")
    .eq("id", id)
    .single();

  if (error) throw error;

  let order = null;
  let customer = null;

  if (payment.order_id) {
    const { data, error: orderError } = await supabase
      .from("orders")
      .select("*")
      .eq("id", payment.order_id)
      .maybeSingle();

    if (orderError) throw orderError;
    order = data;
  }

  const customerId = payment.customer_id || order?.customer_id;

  if (customerId) {
    const { data, error: customerError } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", customerId)
      .maybeSingle();

    if (customerError) throw customerError;
    customer = data;
  }

  return { ...payment, order, customer };
}

export async function updatePaymentStatus(supabase, id, payload) {
  const allowedStatuses = ["pending", "paid", "failed", "refunded"];

  if (!allowedStatuses.includes(payload.status)) {
    throw new Error("Invalid payment status");
  }

  const { data, error } = await supabase
    .from("payments")
    .update({ status: payload.status })
    .eq("id", id)
    .select("*")
    .single();

  if (error) throw error;

  return data;
}
