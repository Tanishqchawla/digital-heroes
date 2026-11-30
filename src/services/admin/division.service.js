
export async function getAllDivisions(supabase, filters = {}) {
  let query = supabase
    .from("divisions")
    .select("*", { count: "exact" })
    .order("created_at", { ascending: false });

  if (filters.search) {
    query = query.ilike("name", `%${filters.search}%`);
  }

  if (filters.status === "active") {
    query = query.eq("is_active", true);
  }

  if (filters.status === "inactive") {
    query = query.eq("is_active", false);
  }

  if (filters.page && filters.limit) {
    const page = Math.max(1, Number(filters.page));
    const limit = Math.min(100, Math.max(1, Number(filters.limit)));
    const from = (page - 1) * limit;

    query = query.range(from, from + limit - 1);
  }

  const { data, error, count } = await query;

  if (error) throw error;

  return { divisions: data, count };
}

export async function getDivisionById(supabase, id) {
  const { data, error } = await supabase
    .from("divisions")
    .select("*")
    .eq("id", id)
    .single();

  if (error) throw error;

  return data;
}

export async function createDivision(supabase, payload) {
  const { data, error } = await supabase
    .from("divisions")
    .insert({
      name: payload.name.trim(),
      slug: payload.slug.trim().toLowerCase(),
      description: payload.description || null,
      is_active: payload.is_active ?? true,
    })
    .select()
    .single();

  if (error) throw error;

  return data;
}

export async function updateDivision(supabase, id, payload) {
  const updates = {};

  if (payload.name !== undefined) {
    updates.name = payload.name.trim();
  }

  if (payload.slug !== undefined) {
    updates.slug = payload.slug.trim().toLowerCase();
  }

  if (payload.description !== undefined) {
    updates.description = payload.description || null;
  }

  if (payload.is_active !== undefined) {
    updates.is_active = payload.is_active;
  }

  if (!Object.keys(updates).length) {
    throw new Error("No valid fields provided for update.");
  }

  const { data, error } = await supabase
    .from("divisions")
    .update(updates)
    .eq("id", id)
    .select()
    .single();

  if (error) throw error;

  return data;
}

export async function deleteDivision(supabase, id) {
  const { data, error } = await supabase
    .from("divisions")
    .delete()
    .eq("id", id)
    .select()
    .single();

  if (error) throw error;

  return data;
}
