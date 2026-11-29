import { useState } from 'react';
import {
  TrendingUp,
  Download,
  Printer,
  Eye,
  ChevronRight,
} from 'lucide-react';
import { DEFAULT_AVATAR } from '../api.js';

const TODAY = new Date().toLocaleDateString('en-US', { day: 'numeric', month: 'long', year: 'numeric' });
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const money = (value) => `$${Number(value || 0).toLocaleString('en-US', { maximumFractionDigits: 2 })}`;
const compactMoney = (value) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', notation: 'compact', maximumFractionDigits: 1 }).format(value);

const ORDER_STATUSES = [
  { name: 'Pending', color: '#1B3C53' },
  { name: 'Processing', color: '#234C6A' },
  { name: 'Shipped', color: '#8b5cf6' },
  { name: 'Delivered', color: '#456882' },
];

const changePercent = (current, previous) =>
  previous ? (((current - previous) / previous) * 100).toFixed(1) : '0.0';

const splitOldNew = (items) => {
  const sorted = [...items].sort(
    (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
  );
  const midpoint = Math.floor(sorted.length / 2);
  return [sorted.slice(0, midpoint), sorted.slice(midpoint)];
};

export default function DashboardPage({ products, orders, users, currentTime }) {
  const [salesPeriod, setSalesPeriod] = useState('1 week');

  const [olderOrders, newerOrders] = splitOldNew(orders);
  const [olderUsers, newerUsers] = splitOldNew(users);
  const sumAmounts = (list) =>
    list.reduce(
      (total, order) => total + (order.status === 'Cancelled' ? 0 : Number(order.totalAmount) || 0),
      0,
    );

  const currentYear = new Date().getFullYear();
  const salesByYear = (year) => {
    const totals = Array(12).fill(0);
    orders.forEach((order) => {
      const date = new Date(order.createdAt);
      if (!Number.isNaN(date.getTime()) && date.getFullYear() === year && order.status !== 'Cancelled') {
        totals[date.getMonth()] += Number(order.totalAmount) || 0;
      }
    });
    return totals;
  };
  const thisYearSales = salesByYear(currentYear);
  const lastYearSales = salesByYear(currentYear - 1);
  const chartMax = Math.max(0, ...thisYearSales, ...lastYearSales);
  const salesPath = (values) =>
    values
      .map((value, index) => {
        const x = 50 + (index * 660) / 11;
        const y = 158 - (value / (chartMax || 1)) * 124;
        return `${index === 0 ? 'M' : 'L'}${x} ${y}`;
      })
      .join(' ');

  const stats = [
    {
      title: 'Total Sales',
      value: money(sumAmounts(orders)),
      change: `${changePercent(sumAmounts(newerOrders), sumAmounts(olderOrders))}%`,
      period: 'vs earlier orders',
      valueColor: 'text-emerald-600',
      changeColor: 'text-emerald-500',
    },
    {
      title: 'Total Order',
      value: orders.length.toLocaleString(),
      change: `${changePercent(newerOrders.length, olderOrders.length)}%`,
      period: 'vs earlier orders',
      valueColor: 'text-rose-500',
      changeColor: 'text-emerald-500',
    },
    {
      title: 'Total Customer',
      value: users.length.toLocaleString(),
      change: `${changePercent(newerUsers.length, olderUsers.length)}%`,
      period: 'vs earlier users',
      valueColor: 'text-emerald-600',
      changeColor: 'text-emerald-500',
    },
  ];

  const orderStatusCounts = ORDER_STATUSES.map((status) => ({
    ...status,
    count: orders.filter((order) =>
      status.name === 'Other'
        ? !ORDER_STATUSES.slice(0, -1).some((knownStatus) => knownStatus.name === order.status)
        : order.status === status.name,
    ).length,
  }));
  let chartOffset = 0;
  const chartSegments = orderStatusCounts
    .filter((status) => status.count > 0)
    .map((status) => {
      const start = chartOffset;
      chartOffset += (status.count / orders.length) * 100;
      return `${status.color} ${start}% ${chartOffset}%`;
    });
  const orderChartBackground = orders.length
    ? `conic-gradient(${chartSegments.join(', ')})`
    : 'conic-gradient(#e2e8f0 0% 100%)';

  const recentOrders = [...orders]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 5)
    .map((order) => ({
      orderNumber: String(order._id || '').slice(-8),
      date: order.createdAt ? new Date(order.createdAt).toLocaleDateString('en-US') : '—',
      product: order.items?.[0]?.product?.name || `${order.items?.length || 0} items`,
      customerName:
        order.customer?.profile?.displayName ||
        order.customer?.username ||
        order.customer?.email ||
        'Unknown customer',
      avatar: order.customer?.profile?.avatarUrl || DEFAULT_AVATAR,
      totalAmount: money(order.totalAmount),
      status: order.status || 'Pending',
    }));

  const periodDays = { '1 week': 7, '1 month': 30, '1 year': 365 }[salesPeriod];
  const periodStart = currentTime - periodDays * 24 * 60 * 60 * 1000;
  const salesByProduct = new Map();
  orders.forEach((order) => {
    const orderTime = new Date(order.createdAt).getTime();
    if (order.status === 'Cancelled' || Number.isNaN(orderTime) || orderTime < periodStart) return;

    order.items?.forEach((item) => {
      const productId = item.product?._id || item.product?.id || item.product;
      const quantity = Number(item.quantity);
      if (!productId || !Number.isFinite(quantity) || quantity <= 0) return;
      const id = String(productId);
      salesByProduct.set(id, (salesByProduct.get(id) || 0) + quantity);
    });
  });
  const topProducts = products
    .map((product) => ({ ...product, soldInPeriod: salesByProduct.get(String(product.id)) || 0 }))
    .filter((product) => product.soldInPeriod > 0)
    .sort((a, b) => b.soldInPeriod - a.soldInPeriod || b.sold - a.sold)
    .slice(0, 7);

  return (
    <div className="min-h-full bg-slate-50/50 p-4 font-sans text-slate-800 sm:p-8">
      {/* Top Header */}
      <div className="mb-8">
        <h1 className="page-heading">Welcome, Jeriana</h1>
        <p className="page-date">{TODAY}</p>
      </div>

      {/* Metrics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-8">
        {stats.map((stat, idx) => (
          <div key={idx} className="surface-card p-5">
            <h3 className="text-sm font-medium text-slate-500">{stat.title}</h3>
            
            <div className="flex items-center gap-1.5 mt-2 mb-3">
              <TrendingUp className={`w-3.5 h-3.5 ${stat.changeColor}`} />
              <span className={`text-xs font-semibold ${stat.changeColor}`}>
                ↑ {stat.change}
              </span>
              <span className="text-xs text-slate-400">{stat.period}</span>
            </div>

            <p className={`text-3xl font-bold  ${stat.valueColor} tracking-tight`}>
              {stat.value}
            </p>
          </div>
        ))}
      </div>

      {/* Sales charts */}
      <section className="mb-8 grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,2fr)_minmax(300px,1fr)]">
        <div className="surface-card p-5">
          <div className="mb-3 flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="section-heading">Overall Sales</h2>
              <p className="mt-1 text-xs text-slate-400">Monthly sales comparison</p>
            </div>
            <div className="flex items-center gap-3 text-xs text-slate-500">
              <span className="flex items-center gap-1">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                {currentYear - 1}
              </span>
              <span className="flex items-center gap-1">
                <span className="h-1.5 w-1.5 rounded-full bg-indigo-500" />
                {currentYear}
              </span>
              <span className="rounded-md bg-slate-100 px-2.5 py-1 font-medium">2Y</span>
            </div>
          </div>
          <div className="h-[230px] w-full">
            <svg
              viewBox="0 0 720 210"
              role="img"
              aria-label="Monthly sales comparison line chart"
              className="h-full w-full overflow-visible"
              preserveAspectRatio="none"
            >
              {[34, 74, 114, 154].map((y) => (
                <line key={y} x1="48" y1={y} x2="710" y2={y} stroke="#edf0f2" strokeDasharray="3 4" />
              ))}
              {[chartMax, (chartMax * 2) / 3, chartMax / 3, 0].map((value, index) => (
                <text key={index} x="2" y={38 + index * 40} fill="#8a959d" fontSize="10">
                  {compactMoney(value)}
                </text>
              ))}
              <path
                d={salesPath(lastYearSales)}
                fill="none"
                stroke="#6258ff"
                strokeWidth="2"
                vectorEffect="non-scaling-stroke"
              />
              <path
                d={salesPath(thisYearSales)}
                fill="none"
                stroke="#16a34a"
                strokeWidth="2"
                vectorEffect="non-scaling-stroke"
              />
              {MONTHS.map(
                (month, index) => (
                  <text
                    key={month}
                    x={54 + index * 59.5}
                    y="184"
                    fill="#8a959d"
                    fontSize="10"
                    textAnchor="middle"
                  >
                    {month}
                  </text>
                ),
              )}
            </svg>
          </div>
          <p className="mt-1 text-xs text-slate-400">Monthly sales from all orders; cancelled orders excluded.</p>
        </div>

        <div className="surface-card p-5">
          <div>
            <h2 className="section-heading">Order Report</h2>
            <p className="mt-1 text-xs text-slate-400">Delivery status from orders</p>
          </div>
          <div className="flex min-h-[230px] items-center justify-center">
            <div className="relative h-40 w-40 shrink-0">
              <div
                role="img"
                aria-label={`Order report: ${orders.length} total orders`}
                className="absolute inset-0 rounded-full"
                style={{
                  background: orderChartBackground,
                  mask: 'radial-gradient(farthest-side, transparent 66%, #000 67%)',
                  WebkitMask: 'radial-gradient(farthest-side, transparent 66%, #000 67%)',
                }}
              />
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-xl font-bold text-slate-800">{orders.length.toLocaleString()}</span>
                <span className="text-xs text-slate-400">total orders</span>
              </div>
            </div>
          </div>
          <p className="text-xs text-slate-400">Order status distribution from the API.</p>
        </div>
      </section>

      {/* Recent Orders Section */}
      <div className="surface-card p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="section-heading text-xl">Recent Order</h2>
        </div>

        {/* Orders Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="text-xs font-medium text-slate-400 border-b border-slate-100">
                <th className="pb-3 font-medium">Order Number</th>
                <th className="pb-3 font-medium">Date</th>
                <th className="pb-3 font-medium">Product</th>
                <th className="pb-3 font-medium">Customer</th>
                <th className="pb-3 font-medium">Total Amount</th>
                <th className="pb-3 font-medium">Status</th>
                <th className="pb-3 font-medium text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {recentOrders.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-sm text-slate-400">
                    No orders recorded yet.
                  </td>
                </tr>
              )}
              {recentOrders.map((order, idx) => (
                <tr
                  key={order.orderNumber}
                  className={`transition-colors hover:bg-slate-50/70 ${
                    idx === 0 ? 'bg-sky-50/70' : ''
                  }`}
                >
                  <td className="py-4 font-semibold text-slate-800">{order.orderNumber}</td>
                  <td className="py-4 text-slate-500">{order.date}</td>
                  <td className="py-4">
                    <div>
                      <p className="font-medium text-slate-700">{order.product}</p>
                      <button className="text-[11px] text-slate-400 hover:text-slate-600 flex items-center gap-0.5 mt-0.5">
                        See more <ChevronRight className="w-3 h-3" />
                      </button>
                    </div>
                  </td>
                  <td className="py-4">
                    <div className="flex items-center gap-2">
                      <img
                        src={order.avatar}
                        alt={order.customerName}
                        className="w-6 h-6 rounded-full object-cover"
                      />
                      <span className="font-medium text-slate-700">{order.customerName}</span>
                    </div>
                  </td>
                  <td className="py-4 font-semibold text-slate-800">{order.totalAmount}</td>
                  <td className="py-4">
                    <span className="text-base font-semibold text-slate-800">{order.status}</span>
                  </td>
                  <td className="py-4">
                    <div className="flex items-center justify-end gap-2 text-slate-400">
                      <button className="hover:text-slate-600 p-1">
                        <Download className="w-3.5 h-3.5" />
                      </button>
                      <button className="hover:text-slate-600 p-1">
                        <Printer className="w-3.5 h-3.5" />
                      </button>
                      <button className="hover:text-slate-600 p-1">
                        <Eye className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Top Selling Shoes */}
      <section className="surface-card mt-8 p-5 sm:p-6">
        <div className="mb-3 flex items-center justify-between gap-4">
          <h2 className="section-heading">Top Selling Shoes</h2>
          <label>
            <span className="sr-only">Sales period</span>
            <select
              value={salesPeriod}
              onChange={(event) => setSalesPeriod(event.target.value)}
              className="h-9 min-w-28 rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs text-slate-600 outline-none focus:ring-2 focus:ring-slate-300"
            >
              <option>1 week</option>
              <option>1 month</option>
              <option>1 year</option>
            </select>
          </label>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[420px] border-collapse text-left">
            <thead>
              <tr className="border-b border-slate-200 text-xs font-medium text-slate-700">
                <th scope="col" className="py-2 font-medium">Product</th>
                <th scope="col" className="w-28 py-2 text-left font-medium">Trend</th>
                <th scope="col" className="w-20 py-2 text-right font-medium">Sold ({salesPeriod})</th>
              </tr>
            </thead>
            <tbody className="text-sm text-slate-800">
              {topProducts.length === 0 && (
                <tr>
                  <td colSpan={3} className="py-8 text-center text-sm text-slate-400">
                    No products recorded yet.
                  </td>
                </tr>
              )}
              {topProducts.map((product) => {
                const trend = product.unitsSoldLast30Days > 0 ? 'Up' : 'Down';
                return (
                  <tr key={product.id} className="border-b border-slate-200 last:border-b-0">
                    <td className="py-2">
                      <span className="font-medium">{product.name}</span>
                    </td>
                    <td className={`py-2 font-medium ${trend === 'Up' ? 'text-emerald-600' : 'text-red-600'}`}>
                      {trend}
                    </td>
                    <td className="py-2 text-right font-semibold">{product.soldInPeriod}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}