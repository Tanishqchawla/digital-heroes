
const PROOF_STATUSES = ["pending", "approved", "changes_requested"];

export async function getAllProofs(supabase, filters = {}) {
  const page = Math.max(1, Number(filters.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(filters.limit) || 10));
  const from = (page - 1) * limit;

  let query = supabase
    .from("proofs")
    .select("*", { count: "exact" })
    .order("created_at", { ascending: false })
    .range(from, from + limit - 1);

  if (filters.status) query = query.eq("status", filters.status);

  const { data, error, count } = await query;
  if (error) throw error;

  const proofs = data || [];
  const orderIds = [...new Set(proofs.map((p) => p.order_id).filter(Boolean))];

  let orders = [];
  let customers = [];

  if (orderIds.length) {
    const { data: orderData, error: orderError } = await supabase
      .from("orders")
      .select("*")
      .in("id", orderIds);

    if (orderError) throw orderError;
    orders = orderData || [];

    const customerIds = [...new Set(orders.map((o) => o.customer_id).filter(Boolean))];

    if (customerIds.length) {
      const { data: customerData, error: customerError } = await supabase
        .from("profiles")
        .select("id, full_name, phone")
        .in("id", customerIds);

      if (customerError) throw customerError;
      customers = customerData || [];
    }
  }

  const orderMap = Object.fromEntries(orders.map((o) => [o.id, o]));
  const customerMap = Object.fromEntries(customers.map((c) => [c.id, c]));

  const enriched = proofs.map((proof) => {
    const order = orderMap[proof.order_id] || null;

    return {
      ...proof,
      order,
      customer: order ? customerMap[order.customer_id] || null : null,
    };
  });

  const search = String(filters.search || "").trim().toLowerCase();

  const filtered = search
    ? enriched.filter((proof) =>
        [
          proof.order?.order_number,
          proof.customer?.full_name,
          proof.customer?.phone,
          proof.status,
        ]
          .filter(Boolean)
          .some((value) => String(value).toLowerCase().includes(search))
      )
    : enriched;

  return {
    proofs: filtered,
    pagination: {
      page,
      limit,
      total: count || 0,
      totalPages: Math.ceil((count || 0) / limit),
    },
  };
}

export async function getProofById(supabase, id) {
  const { data: proof, error } = await supabase
    .from("proofs")
    .select("*")
    .eq("id", id)
    .single();

  if (error) throw error;

  const { data: order, error: orderError } = await supabase
    .from("orders")
    .select("*")
    .eq("id", proof.order_id)
    .maybeSingle();

  if (orderError) throw orderError;

  let customer = null;

  if (order?.customer_id) {
    const { data, error: customerError } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", order.customer_id)
      .maybeSingle();

    if (customerError) throw customerError;
    customer = data;
  }

  const { data: versions, error: versionsError } = await supabase
    .from("proofs")
    .select("*")
    .eq("order_id", proof.order_id)
    .order("version", { ascending: false });

  if (versionsError) throw versionsError;

  return {
    ...proof,
    order,
    customer,
    versions: versions || [],
  };
}

export async function getProofFormOptions(supabase) {
  const { data: orders, error } = await supabase
    .from("orders")
    .select("id, order_number, customer_id, status, created_at")
    .order("created_at", { ascending: false })
    .limit(500);

  if (error) throw error;

  const customerIds = [...new Set((orders || []).map((o) => o.customer_id).filter(Boolean))];

  let customers = [];

  if (customerIds.length) {
    const { data, error: customerError } = await supabase
      .from("profiles")
      .select("id, full_name, phone")
      .in("id", customerIds);

    if (customerError) throw customerError;
    customers = data || [];
  }

  const customerMap = Object.fromEntries(customers.map((c) => [c.id, c]));

  return {
    orders: (orders || []).map((order) => ({
      ...order,
      customer: customerMap[order.customer_id] || null,
    })),
  };
}

export async function createProof(supabase, payload) {
  const { data: latest, error: latestError } = await supabase
    .from("proofs")
    .select("version")
    .eq("order_id", payload.order_id)
    .order("version", { ascending: false })
    .limit(1);

  if (latestError) throw latestError;

  const nextVersion = (latest?.[0]?.version || 0) + 1;

  const { data, error } = await supabase
    .from("proofs")
    .insert({
      order_id: payload.order_id,
      version: nextVersion,
      artwork_url: payload.artwork_url || null,
      preview_url: payload.preview_url || null,
      status: "pending",
      customer_comment: null,
      approved_by: null,
      approved_at: null,
    })
    .select("*")
    .single();

  if (error) throw error;
  return data;
}

export async function updateProof(supabase, id, payload) {
  const updateData = {};

  if (payload.artwork_url !== undefined) updateData.artwork_url = payload.artwork_url;
  if (payload.preview_url !== undefined) updateData.preview_url = payload.preview_url;

  if (payload.status !== undefined) {
    if (!PROOF_STATUSES.includes(payload.status)) {
      throw new Error("Invalid proof status");
    }

    updateData.status = payload.status;

    if (payload.status === "approved") {
      const { data: authData, error: authError } = await supabase.auth.getUser();
      if (authError) throw authError;

      updateData.approved_by = authData.user?.id || null;
      updateData.approved_at = new Date().toISOString();
    } else {
      updateData.approved_by = null;
      updateData.approved_at = null;
    }
  }

  if (payload.customer_comment !== undefined) {
    updateData.customer_comment = payload.customer_comment;
  }

  if (!Object.keys(updateData).length) {
    throw new Error("No changes provided");
  }

  const { data, error } = await supabase
    .from("proofs")
    .update(updateData)
    .eq("id", id)
    .select("*")
    .single();

  if (error) throw error;
  return data;
}

export async function deleteProof(supabase, id) {
  const { error } = await supabase
    .from("proofs")
    .delete()
    .eq("id", id);

  if (error) throw error;
}
