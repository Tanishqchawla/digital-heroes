
const PRODUCTION_STATUSES = [
  "queued",
  "prepress",
  "printing",
  "finishing",
  "quality_check",
  "completed",
];

export async function getAllProductionJobs(supabase, filters = {}) {
  const page = Math.max(1, Number(filters.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(filters.limit) || 10));
  const from = (page - 1) * limit;

  let query = supabase
    .from("production_jobs")
    .select("*", { count: "exact" })
    .order("created_at", { ascending: false })
    .range(from, from + limit - 1);

  if (filters.status) query = query.eq("status", filters.status);

  const { data, error, count } = await query;
  if (error) throw error;

  const jobs = data || [];
  const orderIds = [...new Set(jobs.map((job) => job.order_id).filter(Boolean))];
  const assignedIds = [...new Set(jobs.map((job) => job.assigned_to).filter(Boolean))];

  const [ordersResult, profilesResult] = await Promise.all([
    orderIds.length
      ? supabase.from("orders").select("*").in("id", orderIds)
      : Promise.resolve({ data: [], error: null }),

    assignedIds.length
      ? supabase.from("profiles").select("id, full_name, phone").in("id", assignedIds)
      : Promise.resolve({ data: [], error: null }),
  ]);

  if (ordersResult.error) throw ordersResult.error;
  if (profilesResult.error) throw profilesResult.error;

  const orders = ordersResult.data || [];
  const orderCustomerIds = [
    ...new Set(orders.map((order) => order.customer_id).filter(Boolean)),
  ];

  let customers = [];

  if (orderCustomerIds.length) {
    const { data, error: customerError } = await supabase
      .from("profiles")
      .select("id, full_name, phone")
      .in("id", orderCustomerIds);

    if (customerError) throw customerError;
    customers = data || [];
  }

  const orderMap = Object.fromEntries(orders.map((order) => [order.id, order]));
  const profileMap = Object.fromEntries(
    (profilesResult.data || []).map((profile) => [profile.id, profile])
  );
  const customerMap = Object.fromEntries(
    customers.map((customer) => [customer.id, customer])
  );

  const search = String(filters.search || "").trim().toLowerCase();

  let result = jobs.map((job) => {
    const order = orderMap[job.order_id] || null;

    return {
      ...job,
      order,
      customer: order ? customerMap[order.customer_id] || null : null,
      assignee: profileMap[job.assigned_to] || null,
    };
  });

  if (search) {
    result = result.filter((job) =>
      [
        job.order?.order_number,
        job.customer?.full_name,
        job.assignee?.full_name,
        job.status,
        job.notes,
      ]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(search))
    );
  }

  return {
    jobs: result,
    pagination: {
      page,
      limit,
      total: count || 0,
      totalPages: Math.ceil((count || 0) / limit),
    },
  };
}

export async function getProductionJobById(supabase, id) {
  const { data: job, error } = await supabase
    .from("production_jobs")
    .select("*")
    .eq("id", id)
    .single();

  if (error) throw error;

  const [orderResult, assigneeResult] = await Promise.all([
    supabase.from("orders").select("*").eq("id", job.order_id).maybeSingle(),

    job.assigned_to
      ? supabase
          .from("profiles")
          .select("id, full_name, phone")
          .eq("id", job.assigned_to)
          .maybeSingle()
      : Promise.resolve({ data: null, error: null }),
  ]);

  if (orderResult.error) throw orderResult.error;
  if (assigneeResult.error) throw assigneeResult.error;

  let customer = null;

  if (orderResult.data?.customer_id) {
    const { data, error: customerError } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", orderResult.data.customer_id)
      .maybeSingle();

    if (customerError) throw customerError;
    customer = data;
  }

  const { data: proofs, error: proofsError } = await supabase
    .from("proofs")
    .select("*")
    .eq("order_id", job.order_id)
    .order("version", { ascending: false });

  if (proofsError) throw proofsError;

  return {
    ...job,
    order: orderResult.data,
    customer,
    assignee: assigneeResult.data,
    proofs: proofs || [],
  };
}

export async function getProductionFormOptions(supabase) {
  const [ordersResult, profilesResult, proofsResult] = await Promise.all([
    supabase
      .from("orders")
      .select("id, order_number, customer_id, status, created_at")
      .order("created_at", { ascending: false })
      .limit(500),

    supabase
      .from("profiles")
      .select("id, full_name, phone, role")
      .order("full_name", { ascending: true })
      .limit(500),

    supabase
      .from("proofs")
      .select("order_id")
      .eq("status", "approved"),
  ]);

  if (ordersResult.error) throw ordersResult.error;
  if (profilesResult.error) throw profilesResult.error;
  if (proofsResult.error) throw proofsResult.error;

  const approvedOrderIds = new Set(
    (proofsResult.data || []).map((proof) => proof.order_id)
  );

  const orders = (ordersResult.data || []).filter((order) =>
    approvedOrderIds.has(order.id)
  );

  const customerIds = [...new Set(orders.map((order) => order.customer_id).filter(Boolean))];

  let customers = [];

  if (customerIds.length) {
    const { data, error } = await supabase
      .from("profiles")
      .select("id, full_name, phone")
      .in("id", customerIds);

    if (error) throw error;
    customers = data || [];
  }

  const customerMap = Object.fromEntries(customers.map((c) => [c.id, c]));

  return {
    orders: orders.map((order) => ({
      ...order,
      customer: customerMap[order.customer_id] || null,
    })),
    assignees: profilesResult.data || [],
  };
}

export async function createProductionJob(supabase, payload) {
  // Ensure an approved proof exists for this order.
  const { data: approvedProof, error: proofError } = await supabase
    .from("proofs")
    .select("id")
    .eq("order_id", payload.order_id)
    .eq("status", "approved")
    .limit(1)
    .maybeSingle();

  if (proofError) throw proofError;
  if (!approvedProof) {
    throw new Error("An approved proof is required before production");
  }

  // Prevent accidental duplicate production jobs for the same order.
  const { data: existing, error: existingError } = await supabase
    .from("production_jobs")
    .select("id")
    .eq("order_id", payload.order_id)
    .limit(1)
    .maybeSingle();

  if (existingError) throw existingError;
  if (existing) throw new Error("A production job already exists for this order");

  const { data, error } = await supabase
    .from("production_jobs")
    .insert({
      order_id: payload.order_id,
      assigned_to: payload.assigned_to || null,
      status: "queued",
      production_file_url: payload.production_file_url || null,
      notes: payload.notes || null,
      started_at: null,
      completed_at: null,
    })
    .select("*")
    .single();

  if (error) throw error;
  return data;
}

export async function updateProductionJob(supabase, id, payload) {
  const updateData = {};

  if (payload.status !== undefined) {
    if (!PRODUCTION_STATUSES.includes(payload.status)) {
      throw new Error("Invalid production status");
    }

    updateData.status = payload.status;

    if (payload.status !== "queued") {
      const { data: current, error: currentError } = await supabase
        .from("production_jobs")
        .select("started_at")
        .eq("id", id)
        .single();

      if (currentError) throw currentError;

      updateData.started_at = current.started_at || new Date().toISOString();
    }

    updateData.completed_at =
      payload.status === "completed" ? new Date().toISOString() : null;
  }

  if (payload.assigned_to !== undefined) {
    updateData.assigned_to = payload.assigned_to || null;
  }

  if (payload.production_file_url !== undefined) {
    updateData.production_file_url = payload.production_file_url || null;
  }

  if (payload.notes !== undefined) {
    updateData.notes = payload.notes;
  }

  if (!Object.keys(updateData).length) {
    throw new Error("No changes provided");
  }

  updateData.updated_at = new Date().toISOString();

  const { data, error } = await supabase
    .from("production_jobs")
    .update(updateData)
    .eq("id", id)
    .select("*")
    .single();

  if (error) throw error;
  return data;
}

export async function deleteProductionJob(supabase, id) {
  const { error } = await supabase
    .from("production_jobs")
    .delete()
    .eq("id", id);

  if (error) throw error;
}
