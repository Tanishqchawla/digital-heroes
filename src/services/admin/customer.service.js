
export async function getAllCustomers(supabase, filters = {}) {
  const {
    search = "",
    role = "",
    page = 1,
    limit = 10,
  } = filters;

  const from = (Number(page) - 1) * Number(limit);
  const to = from + Number(limit) - 1;

  let query = supabase
    .from("profiles")
    .select("*", { count: "exact" })
    .order("created_at", { ascending: false })
    .range(from, to);

  if (search) {
    query = query.or(
      `full_name.ilike.%${search}%,phone.ilike.%${search}%`
    );
  }

  if (role) {
    query = query.eq("role", role);
  }

  const { data, error, count } = await query;

  if (error) throw error;

  const customers = data || [];
  const ids = customers.map((customer) => customer.id);

  let orderCounts = {};

  if (ids.length) {
    const { data: orders, error: orderError } = await supabase
      .from("orders")
      .select("customer_id")
      .in("customer_id", ids);

    if (orderError) throw orderError;

    orderCounts = (orders || []).reduce((acc, order) => {
      acc[order.customer_id] = (acc[order.customer_id] || 0) + 1;
      return acc;
    }, {});
  }

  return {
    customers: customers.map((customer) => ({
      ...customer,
      total_orders: orderCounts[customer.id] || 0,
    })),
    pagination: {
      page: Number(page),
      limit: Number(limit),
      total: count || 0,
      totalPages: Math.ceil((count || 0) / Number(limit)),
    },
  };
}

export async function getCustomerById(supabase, id) {
  const { data: customer, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", id)
    .single();

  if (error) throw error;

  const { data: orders, error: ordersError } = await supabase
    .from("orders")
    .select("*")
    .eq("customer_id", id)
    .order("created_at", { ascending: false });

  if (ordersError) throw ordersError;

  return {
    ...customer,
    orders: orders || [],
    total_orders: (orders || []).length,
    total_spent: (orders || []).reduce(
      (sum, order) =>
        sum + (order.payment_status === "paid"
          ? Number(order.total_amount || 0)
          : 0),
      0
    ),
  };
}

export async function updateCustomer(supabase, id, payload) {
  const updateData = {};

  if (payload.full_name !== undefined) {
    updateData.full_name = payload.full_name.trim();
  }

  if (payload.phone !== undefined) {
    updateData.phone = payload.phone.trim();
  }

  // Only update role when explicitly supplied.
  if (payload.role !== undefined) {
    updateData.role = payload.role;
  }

  if (!Object.keys(updateData).length) {
    throw new Error("No customer details provided");
  }

  updateData.updated_at = new Date().toISOString();

  const { data, error } = await supabase
    .from("profiles")
    .update(updateData)
    .eq("id", id)
    .select("*")
    .single();

  if (error) throw error;

  return data;
}
    