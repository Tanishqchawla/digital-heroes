
function getDateRange(filters = {}) {
  const to = filters.to
    ? new Date(`${filters.to}T23:59:59.999`)
    : new Date();

  const from = filters.from
    ? new Date(`${filters.from}T00:00:00.000`)
    : new Date(to.getFullYear(), to.getMonth(), 1);

  return { from: from.toISOString(), to: to.toISOString() };
}

function groupBy(items, keyGetter) {
  return items.reduce((result, item) => {
    const key = keyGetter(item);
    result[key] = (result[key] || 0) + 1;
    return result;
  }, {});
}

function money(value) {
  return Number(value || 0);
}

export async function getReports(supabase, filters = {}) {
  const { from, to } = getDateRange(filters);

  const [ordersResult, paymentsResult, productsResult, divisionsResult] =
    await Promise.all([
      supabase
        .from("orders")
        .select("*")
        .gte("created_at", from)
        .lte("created_at", to)
        .order("created_at", { ascending: true }),

      supabase
        .from("payments")
        .select("*")
        .gte("created_at", from)
        .lte("created_at", to),

      supabase
        .from("products")
        .select("id, name, division_id, base_price, is_active"),

      supabase
        .from("divisions")
        .select("id, name"),
    ]);

  if (ordersResult.error) throw ordersResult.error;
  if (paymentsResult.error) throw paymentsResult.error;
  if (productsResult.error) throw productsResult.error;
  if (divisionsResult.error) throw divisionsResult.error;

  const orders = ordersResult.data || [];
  const payments = paymentsResult.data || [];
  const products = productsResult.data || [];
  const divisions = divisionsResult.data || [];

  const paidOrders = orders.filter((order) =>
    ["paid", "completed", "success"].includes(
      String(order.payment_status || "").toLowerCase()
    )
  );

  const revenue = paidOrders.reduce(
    (sum, order) => sum + money(order.total_amount),
    0
  );

  const pendingOrders = orders.filter((order) =>
    ["pending", "processing", "confirmed"].includes(
      String(order.status || "").toLowerCase()
    )
  );

  const failedPayments = payments.filter((payment) =>
    String(payment.status || "").toLowerCase() === "failed"
  );

  const paymentRevenue = payments
    .filter((payment) =>
      ["paid", "completed", "success"].includes(
        String(payment.status || "").toLowerCase()
      )
    )
    .reduce(
      (sum, payment) =>
        sum + money(
          payment.amount ?? payment.total_amount ?? payment.paid_amount
        ),
      0
    );

  const dailyMap = {};

  orders.forEach((order) => {
    const date = order.created_at?.slice(0, 10);
    if (!date) return;

    if (!dailyMap[date]) {
      dailyMap[date] = { date, orders: 0, revenue: 0 };
    }

    dailyMap[date].orders += 1;

    if (
      ["paid", "completed", "success"].includes(
        String(order.payment_status || "").toLowerCase()
      )
    ) {
      dailyMap[date].revenue += money(order.total_amount);
    }
  });

  const statusCounts = groupBy(
    orders,
    (order) => order.status || "unknown"
  );

  const paymentStatusCounts = groupBy(
    payments,
    (payment) => payment.status || "unknown"
  );

  const divisionMap = Object.fromEntries(
    divisions.map((division) => [division.id, division.name])
  );

  const productsByDivision = products.reduce((result, product) => {
    const divisionName =
      divisionMap[product.division_id] || "Unassigned";

    result[divisionName] = (result[divisionName] || 0) + 1;
    return result;
  }, {});

  return {
    filters: { from, to },
    overview: {
      totalOrders: orders.length,
      paidOrders: paidOrders.length,
      pendingOrders: pendingOrders.length,
      totalRevenue: revenue,
      averageOrderValue: paidOrders.length
        ? revenue / paidOrders.length
        : 0,
      totalPayments: payments.length,
      successfulPayments: paymentStatusCounts.paid || 0,
      failedPayments: failedPayments.length,
      paymentRevenue,
      totalProducts: products.length,
      activeProducts: products.filter((p) => p.is_active).length,
      totalDivisions: divisions.length,
    },
    revenueTrend: Object.values(dailyMap).sort((a, b) =>
      a.date.localeCompare(b.date)
    ),
    orderStatus: Object.entries(statusCounts).map(([name, value]) => ({
      name,
      value,
    })),
    paymentStatus: Object.entries(paymentStatusCounts).map(
      ([name, value]) => ({ name, value })
    ),
    productsByDivision: Object.entries(productsByDivision).map(
      ([name, value]) => ({ name, value })
    ),
    recentOrders: orders.slice(-10).reverse(),
  };
}
