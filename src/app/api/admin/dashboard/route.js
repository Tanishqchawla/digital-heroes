
import { requireAdmin } from "@/middleware/adminAuth";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { successResponse, errorResponse } from "@/utils/api-response";

const paidStatuses = ["paid", "completed", "success"];

function getMonthKey(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}

export async function GET() {
  try {
    await requireAdmin();

    const supabase = await createSupabaseServerClient();

    // Get actual logged-in Supabase user
    const {
      data: { user: authUser },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !authUser) {
      throw new Error("Unable to identify logged-in user");
    }

    const now = new Date();
    const currentMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const previousMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const previousMonthEnd = new Date(
      now.getFullYear(),
      now.getMonth(),
      0,
      23,
      59,
      59
    );

    const [
      ordersResult,
      customersResult,
      proofsResult,
      productionResult,
      profileResult,
    ] = await Promise.all([
      supabase
        .from("orders")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(5000),

      supabase
        .from("profiles")
        .select("id", { count: "exact", head: true })
        .eq("role", "customer"),

      supabase
        .from("proofs")
        .select("id, status"),

      supabase
        .from("production_jobs")
        .select("id, status"),

      supabase
        .from("profiles")
        .select("full_name, role")
        .eq("id", authUser.id)
        .maybeSingle(),
    ]);

    if (ordersResult.error) throw ordersResult.error;
    if (customersResult.error) throw customersResult.error;
    if (proofsResult.error) throw proofsResult.error;
    if (productionResult.error) throw productionResult.error;
    if (profileResult.error) throw profileResult.error;

    const orders = ordersResult.data || [];
    const proofs = proofsResult.data || [];
    const jobs = productionResult.data || [];

    const isPaid = (order) =>
      paidStatuses.includes(
        String(order.payment_status || "").toLowerCase()
      );

    const currentMonthOrders = orders.filter(
      (order) => new Date(order.created_at) >= currentMonth
    );

    const previousMonthOrders = orders.filter((order) => {
      const date = new Date(order.created_at);
      return date >= previousMonth && date <= previousMonthEnd;
    });

    const currentRevenue = currentMonthOrders
      .filter(isPaid)
      .reduce(
        (sum, order) => sum + Number(order.total_amount || 0),
        0
      );

    const previousRevenue = previousMonthOrders
      .filter(isPaid)
      .reduce(
        (sum, order) => sum + Number(order.total_amount || 0),
        0
      );

    const percentageChange = (current, previous) => {
      if (!previous) return current ? 100 : 0;
      return Number(
        (((current - previous) / previous) * 100).toFixed(1)
      );
    };

    const pendingProofs = proofs.filter((proof) =>
      ["pending", "changes_requested"].includes(
        String(proof.status || "").toLowerCase()
      )
    );

    const pendingOrders = orders.filter((order) =>
      ["pending", "processing", "confirmed"].includes(
        String(order.status || "").toLowerCase()
      )
    );

    // Monthly revenue for last 12 months
    const monthlyRevenue = [];

    for (let i = 11; i >= 0; i--) {
      const date = new Date(
        now.getFullYear(),
        now.getMonth() - i,
        1
      );

      const key = getMonthKey(date);

      const revenue = orders
        .filter((order) => {
          const orderDate = new Date(order.created_at);

          return (
            getMonthKey(orderDate) === key &&
            isPaid(order)
          );
        })
        .reduce(
          (sum, order) => sum + Number(order.total_amount || 0),
          0
        );

      monthlyRevenue.push({
        month: date.toLocaleDateString("en-IN", {
          month: "short",
        }),
        revenue,
      });
    }

    // Production stages
    const productionStages = [
      { key: "queued", label: "Queued" },
      { key: "prepress", label: "Prepress" },
      { key: "printing", label: "Printing" },
      { key: "finishing", label: "Finishing" },
      { key: "quality_check", label: "Quality check" },
      { key: "completed", label: "Completed" },
    ].map((stage) => ({
      ...stage,
      count: jobs.filter(
        (job) =>
          String(job.status || "").toLowerCase() === stage.key
      ).length,
    }));

    // Customer names for recent orders
    const customerIds = [
      ...new Set(
        orders.map((order) => order.customer_id).filter(Boolean)
      ),
    ];

    let customerMap = {};

    if (customerIds.length) {
      const { data: customerData, error: customerError } =
        await supabase
          .from("profiles")
          .select("id, full_name")
          .in("id", customerIds);

      if (customerError) throw customerError;

      customerMap = Object.fromEntries(
        (customerData || []).map((customer) => [
          customer.id,
          customer.full_name,
        ])
      );
    }

    const recentOrders = orders.slice(0, 8).map((order) => ({
      id: order.id,
      order_number: order.order_number,
      customer:
        customerMap[order.customer_id] || "Customer",
      amount: Number(order.total_amount || 0),
      status: order.status || "pending",
      payment_status: order.payment_status || "pending",
      created_at: order.created_at,
    }));

    // Actual admin profile
    const profile = profileResult.data;

    const admin = {
      name:
        profile?.full_name?.trim() ||
        authUser.user_metadata?.full_name ||
        authUser.user_metadata?.name ||
        authUser.email?.split("@")[0] ||
        "Admin",
      email: authUser.email || "",
      role: profile?.role || "admin",
    };

    return successResponse(
      {
        admin,

        stats: {
          totalOrders: ordersResult.count || orders.length,
          orderChange: percentageChange(
            currentMonthOrders.length,
            previousMonthOrders.length
          ),
          revenue: currentRevenue,
          revenueChange: percentageChange(
            currentRevenue,
            previousRevenue
          ),
          customers: customersResult.count || 0,
          pendingProofs: pendingProofs.length,
          urgentProofs: proofs.filter(
            (proof) => proof.status === "changes_requested"
          ).length,
          pendingOrders: pendingOrders.length,
        },

        monthlyRevenue,
        productionStages,
        recentOrders,

        notifications: {
          pendingOrders: pendingOrders.length,
          pendingProofs: pendingProofs.length,
        },
      },
      "Dashboard data fetched successfully"
    );
  } catch (error) {
    console.error("Dashboard API error:", error);

    return errorResponse(
      error.message || "Failed to load dashboard",
      500
    );
  }
}
