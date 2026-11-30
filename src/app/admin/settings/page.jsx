"use client";

import { useEffect, useState } from "react";
import {
  Settings,
  Store,
  Globe,
  ShoppingBag,
  Bell,
  Palette,
  Save,
  Loader2,
} from "lucide-react";
import { useNotification } from "@/components/ui/notification-provider";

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

const sections = [
  { id: "store", label: "Store Profile", icon: Store },
  { id: "general", label: "General", icon: Globe },
  { id: "orders", label: "Order Settings", icon: ShoppingBag },
  { id: "notifications", label: "Notifications", icon: Bell },
  { id: "branding", label: "Branding", icon: Palette },
];

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState("store");
  const [settings, setSettings] = useState(defaultSettings);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const notification = useNotification();

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      setLoading(true);

      const response = await fetch("/api/admin/settings");
      const result = await response.json();

      if (!response.ok || result.success === false) {
        throw new Error(result.message || "Unable to load settings");
      }

      const data = result.data || result;
      setSettings({
        ...defaultSettings,
        ...data,
        store: { ...defaultSettings.store, ...data.store },
        general: { ...defaultSettings.general, ...data.general },
        orders: { ...defaultSettings.orders, ...data.orders },
        notifications: {
          ...defaultSettings.notifications,
          ...data.notifications,
        },
        branding: { ...defaultSettings.branding, ...data.branding },
      });
    } catch (error) {
      notification.error(error.message || "Failed to load settings");
    } finally {
      setLoading(false);
    }
  };

  const updateField = (section, field, value) => {
    setSettings((prev) => ({
      ...prev,
      [section]: {
        ...prev[section],
        [field]: value,
      },
    }));
  };

  const handleSave = async () => {
    try {
      setSaving(true);

      const response = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      });

      const result = await response.json();

      if (!response.ok || result.success === false) {
        throw new Error(result.message || "Unable to save settings");
      }

      notification.success("Settings saved successfully");
    } catch (error) {
      notification.error(error.message || "Failed to save settings");
    } finally {
      setSaving(false);
    }
  };

  const inputClass =
    "w-full rounded-xl border border-[#E6E8E1] bg-white px-4 py-3 text-sm text-[#171C16] outline-none transition focus:border-[#8AA93B]";

  const labelClass = "mb-2 block text-sm font-semibold text-[#30352D]";

  const renderInput = (section, field, label, placeholder = "", type = "text") => (
    <div>
      <label className={labelClass}>{label}</label>
      <input
        type={type}
        className={inputClass}
        value={settings[section][field] ?? ""}
        placeholder={placeholder}
        onChange={(e) => updateField(section, field, e.target.value)}
      />
    </div>
  );

  const renderSelect = (section, field, label, options) => (
    <div>
      <label className={labelClass}>{label}</label>
      <select
        className={inputClass}
        value={settings[section][field]}
        onChange={(e) => updateField(section, field, e.target.value)}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );

  const renderToggle = (section, field, label, description) => (
    <div className="flex items-center justify-between gap-4 border-b border-[#E6E8E1] py-4 last:border-0">
      <div>
        <p className="text-sm font-semibold text-[#171C16]">{label}</p>
        <p className="mt-1 text-xs text-[#777D72]">{description}</p>
      </div>

      <button
        type="button"
        onClick={() =>
          updateField(section, field, !settings[section][field])
        }
        className={`relative h-6 w-11 shrink-0 rounded-full transition ${
          settings[section][field] ? "bg-[#8AA93B]" : "bg-[#D5D8D0]"
        }`}
        aria-label={`Toggle ${label}`}
      >
        <span
          className={`absolute top-1 h-4 w-4 rounded-full bg-white transition ${
            settings[section][field] ? "left-6" : "left-1"
          }`}
        />
      </button>
    </div>
  );

  const renderSection = () => {
    switch (activeTab) {
      case "store":
        return (
          <div className="grid gap-5 md:grid-cols-2">
            {renderInput("store", "name", "Store Name", "Digital Heroes")}
            {renderInput("store", "email", "Support Email", "support@example.com", "email")}
            {renderInput("store", "phone", "Contact Number", "+91")}
            {renderInput("store", "website", "Website URL", "https://")}
            <div className="md:col-span-2">
              <label className={labelClass}>Store Address</label>
              <textarea
                rows={3}
                className={inputClass}
                value={settings.store.address}
                onChange={(e) => updateField("store", "address", e.target.value)}
                placeholder="Enter complete store address"
              />
            </div>
          </div>
        );

      case "general":
        return (
          <div className="grid gap-5 md:grid-cols-2">
            {renderSelect("general", "currency", "Default Currency", [
              { value: "INR", label: "INR - Indian Rupee (₹)" },
              { value: "USD", label: "USD - US Dollar ($)" },
              { value: "AED", label: "AED - UAE Dirham" },
            ])}
            {renderSelect("general", "timezone", "Timezone", [
              { value: "Asia/Kolkata", label: "India (Asia/Kolkata)" },
              { value: "Asia/Dubai", label: "Dubai (Asia/Dubai)" },
              { value: "UTC", label: "UTC" },
            ])}
            {renderSelect("general", "dateFormat", "Date Format", [
              { value: "DD/MM/YYYY", label: "DD/MM/YYYY" },
              { value: "MM/DD/YYYY", label: "MM/DD/YYYY" },
              { value: "YYYY-MM-DD", label: "YYYY-MM-DD" },
            ])}
          </div>
        );

      case "orders":
        return (
          <div className="space-y-5">
            {renderInput("orders", "orderPrefix", "Order Number Prefix", "DH")}
            {renderInput("orders", "taxPercent", "Default Tax (%)", "18", "number")}
            <div className="rounded-xl border border-[#E6E8E1] px-4">
              {renderToggle(
                "orders",
                "autoConfirm",
                "Automatically confirm orders",
                "Automatically confirm new orders after creation."
              )}
            </div>
          </div>
        );

      case "notifications":
        return (
          <div className="rounded-xl border border-[#E6E8E1] px-4">
            {renderToggle(
              "notifications",
              "orderEmail",
              "Order Notifications",
              "Receive notifications when a new order is placed."
            )}
            {renderToggle(
              "notifications",
              "paymentEmail",
              "Payment Notifications",
              "Receive notifications when payment status changes."
            )}
            {renderToggle(
              "notifications",
              "proofEmail",
              "Proof Approval Notifications",
              "Receive updates when customers approve or request changes."
            )}
            {renderToggle(
              "notifications",
              "productionEmail",
              "Production Notifications",
              "Receive updates when production stages change."
            )}
          </div>
        );

      case "branding":
        return (
          <div className="grid gap-5 md:grid-cols-2">
            {renderInput("branding", "logoUrl", "Logo URL", "https://")}
            <div>
              <label className={labelClass}>Primary Brand Color</label>
              <div className="flex items-center gap-3">
                <input
                  type="color"
                  value={settings.branding.primaryColor}
                  onChange={(e) =>
                    updateField("branding", "primaryColor", e.target.value)
                  }
                  className="h-12 w-16 cursor-pointer rounded-lg border border-[#E6E8E1] bg-white p-1"
                />
                <input
                  className={inputClass}
                  value={settings.branding.primaryColor}
                  onChange={(e) =>
                    updateField("branding", "primaryColor", e.target.value)
                  }
                />
              </div>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[350px] items-center justify-center">
        <Loader2 className="animate-spin text-[#8AA93B]" size={30} />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-sm text-[#777D72]">
            <Settings size={16} />
            Admin / Settings
          </div>
          <h1 className="mt-2 text-2xl font-bold text-[#171C16]">
            Settings
          </h1>
          <p className="mt-1 text-sm text-[#777D72]">
            Manage your store preferences and configuration.
          </p>
        </div>

        <button
          onClick={handleSave}
          disabled={saving}
          className="flex items-center gap-2 rounded-xl bg-[#171C16] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#30382B] disabled:opacity-60"
        >
          {saving ? (
            <Loader2 size={17} className="animate-spin" />
          ) : (
            <Save size={17} />
          )}
          {saving ? "Saving..." : "Save Changes"}
        </button>
      </div>

      <div className="grid items-start gap-5 lg:grid-cols-[250px_1fr]">
        <aside className="rounded-2xl border border-[#E6E8E1] bg-white p-3">
          <p className="px-3 py-2 text-xs font-bold uppercase tracking-wider text-[#92978C]">
            Configuration
          </p>

          <div className="space-y-1">
            {sections.map((section) => {
              const Icon = section.icon;
              const active = activeTab === section.id;

              return (
                <button
                  key={section.id}
                  onClick={() => setActiveTab(section.id)}
                  className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-semibold transition ${
                    active
                      ? "bg-[#F0F4E8] text-[#526C22]"
                      : "text-[#62685D] hover:bg-[#F7F7F4]"
                  }`}
                >
                  <Icon size={18} />
                  {section.label}
                </button>
              );
            })}
          </div>
        </aside>

        <section className="rounded-2xl border border-[#E6E8E1] bg-white">
          <div className="border-b border-[#E6E8E1] px-6 py-5">
            <h2 className="font-bold text-[#171C16]">
              {sections.find((item) => item.id === activeTab)?.label}
            </h2>
            <p className="mt-1 text-sm text-[#777D72]">
              Update your {sections.find((item) => item.id === activeTab)?.label.toLowerCase()} preferences.
            </p>
          </div>

          <div className="p-6">{renderSection()}</div>
        </section>
      </div>
    </div>
  );
}