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

const polarToCartesian = (cx, cy, r, angle) => {
  const rad = ((angle - 90) * Math.PI) / 180;
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
};

const describeDonutArc = (cx, cy, outerR, innerR, startAngle, endAngle) => {
  const sweep = endAngle - startAngle;
  if (sweep <= 0) return '';
  if (sweep >= 359.999) {
    const outerTop = polarToCartesian(cx, cy, outerR, 0);
    const outerMid = polarToCartesian(cx, cy, outerR, 180);
    const innerTop = polarToCartesian(cx, cy, innerR, 0);
    const innerMid = polarToCartesian(cx, cy, innerR, 180);
    return [
      `M ${outerTop.x} ${outerTop.y}`,
      `A ${outerR} ${outerR} 0 1 1 ${outerMid.x} ${outerMid.y}`,
      `A ${outerR} ${outerR} 0 1 1 ${outerTop.x} ${outerTop.y}`,
      `M ${innerTop.x} ${innerTop.y}`,
      `A ${innerR} ${innerR} 0 1 0 ${innerMid.x} ${innerMid.y}`,
      `A ${innerR} ${innerR} 0 1 0 ${innerTop.x} ${innerTop.y}`,
    ].join(' ');
  }
  const outerStart = polarToCartesian(cx, cy, outerR, endAngle);
  const outerEnd = polarToCartesian(cx, cy, outerR, startAngle);
  const innerStart = polarToCartesian(cx, cy, innerR, startAngle);
  const innerEnd = polarToCartesian(cx, cy, innerR, endAngle);
  const largeArc = sweep > 180 ? 1 : 0;
  return [
    `M ${outerStart.x} ${outerStart.y}`,
    `A ${outerR} ${outerR} 0 ${largeArc} 0 ${outerEnd.x} ${outerEnd.y}`,
    `L ${innerStart.x} ${innerStart.y}`,
    `A ${innerR} ${innerR} 0 ${largeArc} 1 ${innerEnd.x} ${innerEnd.y}`,
    'Z',
  ].join(' ');
};

export default function DashboardPage({ products, orders, users, currentTime, onViewProducts }) {
  const [salesPeriod, setSalesPeriod] = useState('1 week');
<<<<<<< HEAD
  const [hoveredSegment, setHoveredSegment] = useState(null);
  const [lineHoverIndex, setLineHoverIndex] = useState(null);
=======
  const [hoveredOrderStatus, setHoveredOrderStatus] = useState(null);
>>>>>>> 9f4e3e7 (refactor)

  const [olderOrders, newerOrders] = splitOldNew(orders);
  const [olderUsers, newerUsers] = splitOldNew(users);
  const sumAmounts = (list) =>
    list.reduce(
      (total, order) => total + (order.status === 'Cancelled' ? 0 : Number(order.totalAmount) || 0),
      0,
    );

  const currentYear = new Date(currentTime).getFullYear();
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
<<<<<<< HEAD
  const chartMax = Math.max(0, ...thisYearSales, ...lastYearSales);
  const chartPoint = (index, value) => ({
    x: 50 + (index * 660) / 11,
    y: 158 - (value / (chartMax || 1)) * 124,
  });
  const salesPath = (values) =>
    values
      .map((value, index) => {
        const { x, y } = chartPoint(index, value);
        return `${index === 0 ? 'M' : 'L'}${x} ${y}`;
      })
      .join(' ');
  const lineTooltipLeft =
    lineHoverIndex === null
      ? 0
      : Math.min(Math.max((chartPoint(lineHoverIndex, 0).x / 720) * 100, 14), 86);
=======
  const chartMax = Math.max(1, ...thisYearSales, ...lastYearSales);
  const chartY = (value) => 158 - (value / chartMax) * 124;
  const chartX = (index) => 50 + (index * 660) / 11;
  const salesPath = (values) =>
    values.map((value, index) => `${index === 0 ? 'M' : 'L'}${chartX(index)} ${chartY(value)}`).join(' ');
>>>>>>> 9f4e3e7 (refactor)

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
    count: orders.filter((order) => order.status === status.name).length,
  }));
<<<<<<< HEAD
  const orderSegments = orderStatusCounts
    .filter((status) => status.count > 0)
    .map((status, index, list) => {
      const percent = orders.length ? (status.count / orders.length) * 100 : 0;
      const offset = list
        .slice(0, index)
        .reduce(
          (total, previous) => total + (orders.length ? (previous.count / orders.length) * 100 : 0),
          0,
        );
      return { ...status, percent, offset };
    });
=======
  const totalOrders = orders.length;
  const chartStatuses = orderStatusCounts.filter((status) => status.count > 0);
  let chartAngle = 0;
  const chartArcs = chartStatuses.map((status) => {
    const startAngle = chartAngle;
    const sweep = (status.count / totalOrders) * 360;
    chartAngle += sweep;
    return {
      ...status,
      percent: totalOrders ? ((status.count / totalOrders) * 100).toFixed(1) : '0.0',
      path: describeDonutArc(80, 80, 72, 48, startAngle, startAngle + sweep),
    };
  });
  const hoveredStatus = chartArcs.find((status) => status.name === hoveredOrderStatus) || null;
>>>>>>> 9f4e3e7 (refactor)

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
<<<<<<< HEAD
                <span className="h-1.5 w-1.5 rounded-full bg-indigo-500" />
                {currentYear - 1}
              </span>
              <span className="flex items-center gap-1">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                {currentYear}
=======
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                {currentYear - 0}
>>>>>>> 9f4e3e7 (refactor)
              </span>
            
              <span className="rounded-md bg-slate-100 px-2.5 py-1 font-medium">2Y</span>
            </div>
          </div>
          <div className="relative h-[230px] w-full">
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
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                vectorEffect="non-scaling-stroke"
              />
              <path
                d={salesPath(thisYearSales)}
                fill="none"
                stroke="#16a34a"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                vectorEffect="non-scaling-stroke"
              />
<<<<<<< HEAD
              {lineHoverIndex !== null && (
                <>
                  <line
                    x1={chartPoint(lineHoverIndex, 0).x}
                    y1="28"
                    x2={chartPoint(lineHoverIndex, 0).x}
                    y2="162"
                    stroke="#cbd5e1"
                    strokeDasharray="3 4"
                    vectorEffect="non-scaling-stroke"
                  />
                  <circle
                    cx={chartPoint(lineHoverIndex, lastYearSales[lineHoverIndex]).x}
                    cy={chartPoint(lineHoverIndex, lastYearSales[lineHoverIndex]).y}
                    r="3.5"
                    fill="#6258ff"
                    stroke="#fff"
                    strokeWidth="1.5"
                    vectorEffect="non-scaling-stroke"
                  />
                  <circle
                    cx={chartPoint(lineHoverIndex, thisYearSales[lineHoverIndex]).x}
                    cy={chartPoint(lineHoverIndex, thisYearSales[lineHoverIndex]).y}
                    r="3.5"
                    fill="#16a34a"
                    stroke="#fff"
                    strokeWidth="1.5"
                    vectorEffect="non-scaling-stroke"
                  />
                </>
              )}
=======
              {lastYearSales.map((value, index) => (
                <circle key={`last-${index}`} cx={chartX(index)} cy={chartY(value)} r="3" fill="#6258ff">
                  <title>{`${MONTHS[index]} ${currentYear - 1}: ${money(value)}`}</title>
                </circle>
              ))}
              {thisYearSales.map((value, index) => (
                <circle key={`this-${index}`} cx={chartX(index)} cy={chartY(value)} r="3" fill="#16a34a">
                  <title>{`${MONTHS[index]} ${currentYear}: ${money(value)}`}</title>
                </circle>
              ))}
>>>>>>> 9f4e3e7 (refactor)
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
              {MONTHS.map((month, index) => (
                <rect
                  key={`hover-${month}`}
                  x={chartPoint(index, 0).x - 30}
                  y="20"
                  width="60"
                  height="152"
                  fill="transparent"
                  onMouseEnter={() => setLineHoverIndex(index)}
                  onMouseLeave={() => setLineHoverIndex(null)}
                />
              ))}
            </svg>
            {lineHoverIndex !== null && (
              <div
                className="pointer-events-none absolute top-1 z-10 w-36 -translate-x-1/2 rounded-lg border border-slate-200 bg-white px-3 py-2 shadow-lg"
                style={{ left: `${lineTooltipLeft}%` }}
              >
                <p className="text-xs font-semibold text-slate-700">{MONTHS[lineHoverIndex]}</p>
                <div className="mt-1 space-y-0.5">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="flex items-center gap-1.5 text-slate-500">
                      <span className="h-2 w-2 rounded-sm bg-indigo-500" />
                      {currentYear - 1}
                    </span>
                    <span className="font-medium text-slate-700">
                      {compactMoney(lastYearSales[lineHoverIndex])}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="flex items-center gap-1.5 text-slate-500">
                      <span className="h-2 w-2 rounded-sm bg-emerald-500" />
                      {currentYear}
                    </span>
                    <span className="font-medium text-slate-700">
                      {compactMoney(thisYearSales[lineHoverIndex])}
                    </span>
                  </div>
                </div>
              </div>
            )}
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
              <svg
                viewBox="0 0 160 160"
                role="img"
<<<<<<< HEAD
                aria-label={`Order report: ${orders.length} total orders`}
                className="h-full w-full -rotate-90"
              >
                {orderSegments.length > 0 ? (
                  orderSegments.map((segment) => {
                    const isHovered = hoveredSegment?.name === segment.name;
                    const visiblePercent = Math.max(segment.percent - 0.6, 0);
                    return (
                      <circle
                        key={segment.name}
                        cx="80"
                        cy="80"
                        r="60"
                        fill="none"
                        stroke={segment.color}
                        strokeWidth={isHovered ? 26 : 22}
                        pathLength="100"
                        strokeDasharray={`${visiblePercent} ${100 - visiblePercent}`}
                        strokeDashoffset={-segment.offset}
                        className="cursor-pointer transition-[stroke-width] duration-150"
                        onMouseEnter={() => setHoveredSegment(segment)}
                        onMouseLeave={() => setHoveredSegment(null)}
                      />
                    );
                  })
                ) : (
                  <circle cx="80" cy="80" r="60" fill="none" stroke="#e2e8f0" strokeWidth="22" />
                )}
              </svg>
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-xl font-bold text-slate-800">{orders.length.toLocaleString()}</span>
                <span className="text-xs text-slate-400">total orders</span>
=======
                aria-label={`Order report: ${totalOrders} total orders`}
                className="h-full w-full"
              >
                {chartArcs.length > 0 ? (
                  chartArcs.map((status) => (
                    <path
                      key={status.name}
                      d={status.path}
                      fill={status.color}
                      fillRule="evenodd"
                      className="cursor-pointer transition-opacity"
                      opacity={hoveredStatus && hoveredStatus.name !== status.name ? 0.45 : 1}
                      onMouseEnter={() => setHoveredOrderStatus(status.name)}
                      onMouseLeave={() => setHoveredOrderStatus(null)}
                    >
                      <title>{`${status.name}: ${status.percent}%`}</title>
                    </path>
                  ))
                ) : (
                  <circle cx="80" cy="80" r="60" fill="none" stroke="#e2e8f0" strokeWidth="24" />
                )}
              </svg>
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-4 text-center">
                {hoveredStatus ? (
                  <>
                    <span className="text-xs font-medium text-slate-500">{hoveredStatus.name}</span>
                    <span className="text-xl font-bold text-slate-800">{hoveredStatus.percent}%</span>
                    <span className="text-[11px] text-slate-400">{hoveredStatus.count} orders</span>
                  </>
                ) : (
                  <>
                    <span className="text-xl font-bold text-slate-800">{totalOrders.toLocaleString()}</span>
                    <span className="text-xs text-slate-400">total orders</span>
                  </>
                )}
>>>>>>> 9f4e3e7 (refactor)
              </div>
              {hoveredSegment && (
                <div className="pointer-events-none absolute left-1/2 top-0 z-10 w-32 -translate-x-1/2 -translate-y-[110%] rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-left shadow-lg">
                  <div className="flex items-center gap-1.5">
                    <span
                      className="h-2 w-2 rounded-sm"
                      style={{ backgroundColor: hoveredSegment.color }}
                    />
                    <span className="text-xs font-semibold text-slate-700">{hoveredSegment.name}</span>
                  </div>
                  <p className="mt-0.5 text-xs text-slate-500">
                    {hoveredSegment.percent.toFixed(1)}% · {hoveredSegment.count} orders
                  </p>
                </div>
              )}
            </div>
          </div>
<<<<<<< HEAD
          <p className="text-xs text-slate-400"></p>
=======
          <p className="text-xs text-slate-400">Hover a chart segment to see status and percentage.</p>
>>>>>>> 9f4e3e7 (refactor)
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
                      <button
                        type="button"
                        onClick={() => onViewProducts?.()}
                        className="text-[11px] text-slate-400 hover:text-slate-600 flex items-center gap-0.5 mt-0.5"
                      >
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