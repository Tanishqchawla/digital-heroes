
import { createSupabaseServerClient } from "@/lib/supabase/server";

const SETTINGS_ID = "00000000-0000-0000-0000-000000000001";

const defaultSettings = {
  store: {
    name: "Digital Heroes",
    email: "",
    phone: "",
    address: "",
    website: "",
  },
  general: {
    currency: "INR",
    timezone: "Asia/Kolkata",
    dateFormat: "DD/MM/YYYY",
  },
  orders: {
    orderPrefix: "DH",
    autoConfirm: false,
    taxPercent: 18,
  },
  notifications: {
    orderEmail: true,
    paymentEmail: true,
    proofEmail: true,
    productionEmail: false,
  },
  branding: {
    logoUrl: "",
    primaryColor: "#8AA93B",
  },
};

export async function getSettings() {
  const supabase = await createSupabaseServerClient();

  const { data, error } = await supabase
    .from("app_settings")
    .select("*")
    .eq("id", SETTINGS_ID)
    .maybeSingle();

  if (error) throw error;

  return data?.settings || defaultSettings;
}

export async function saveSettings(settings, userId) {
  const supabase = await createSupabaseServerClient();

  const { data, error } = await supabase
    .from("app_settings")
    .upsert(
      {
        id: SETTINGS_ID,
        settings,
        updated_by: userId || null,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "id" }
    )
    .select("*")
    .single();

  if (error) throw error;

  return data.settings;
}
