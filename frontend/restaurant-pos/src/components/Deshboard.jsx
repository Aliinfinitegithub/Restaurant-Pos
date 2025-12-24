import React from "react";
import {
  Users,
  ShoppingCart,
  DollarSign,
  CreditCard,
} from "lucide-react";
import { Sparklines, SparklinesLine } from "react-sparklines";
import "./Deshboard.css";

const Deshboard = () => {
  const metrics = [
    { title: "Total Customers", value: "4,832", icon: <Users size={26} />, color: "blue", progress: 75 },
    { title: "Total Orders", value: "1,245", icon: <ShoppingCart size={26} />, color: "green", progress: 60 },
    { title: "Revenue", value: "$58,420", icon: <DollarSign size={26} />, color: "yellow", progress: 80 },
    { title: "Expenses", value: "$14,982", icon: <CreditCard size={26} />, color: "red", progress: 40 },
  ];

  const recentOrders = [
    { id: "#1001", customer: "John Doe", amount: "$320", status: "Completed", date: "Oct 12, 2025" },
    { id: "#1002", customer: "Emma Stone", amount: "$280", status: "Pending", date: "Oct 13, 2025" },
    { id: "#1003", customer: "Michael Smith", amount: "$150", status: "Cancelled", date: "Oct 14, 2025" },
  ];

  const customerOverview = [
    { label: "New Customers", value: "+320", color: "green", sparkline: [5, 10, 5, 20, 8, 15] },
    { label: "Returning", value: "+178", color: "blue", sparkline: [3, 8, 6, 10, 5, 12] },
    { label: "Churned", value: "-24", color: "red", sparkline: [1, 2, 1, 3, 0, 2] },
  ];

  return (
    <div className="pc-container">
      <div className="pc-content">

        {/* Page Title */}
        <div className="mb-8">
          <h2 className="text-3xl font-bold tracking-tight text-gray-800">Dashboard Overview</h2>
          <p className="text-gray-500 mt-1">Your business summary at a glance.</p>
        </div>

        {/* Metric Cards */}
        <div className="grid grid-cols-12 gap-6">
          {metrics.map((metric, i) => (
            <div key={i} className="col-span-12 sm:col-span-6 lg:col-span-3">
              <div className="card hover:shadow-lg transition-all duration-300 rounded-xl">
                <div className="card-body flex flex-col justify-between">
                  <div className="flex justify-between items-center">
                    <div>
                      <h6 className="text-gray-600">{metric.title}</h6>
                      <h3 className="font-bold text-xl mt-1">{metric.value}</h3>
                    </div>
                    <div className={`p-3 rounded-lg bg-${metric.color}-100 text-${metric.color}-600`}>
                      {metric.icon}
                    </div>
                  </div>

                  {/* Progress Bar */}
                  <div className="w-full mt-3 h-2 bg-gray-200 rounded-full overflow-hidden">
                    <div
                      className={`h-2 rounded-full bg-${metric.color}-500`}
                      style={{ width: `${metric.progress}%`, transition: "width 0.5s" }}
                    ></div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Sales + Expense */}
        <div className="grid grid-cols-12 gap-6 mt-10">

          {/* Sales Chart */}
          <div className="col-span-12 lg:col-span-8">
            <div className="card rounded-xl">
              <div className="card-header flex justify-between items-center">
                <h5 className="font-semibold">Sales Overview</h5>
                <button className="btn-link">View Report</button>
              </div>

              <div className="card-body">
                <p className="text-gray-600 mb-2">Sales performance in the last 6 months</p>

                <div className="w-full bg-gray-200 rounded-full h-3">
                  <div className="h-3 bg-green-500 rounded-full w-[75%] transition-all duration-500"></div>
                </div>

                <h3 className="text-xl font-bold mt-3">
                  $8,638.32 <span className="text-green-600 text-sm">+12%</span>
                </h3>
              </div>
            </div>
          </div>

          {/* Expense */}
          <div className="col-span-12 lg:col-span-4">
            <div className="card rounded-xl">
              <div className="card-header">
                <h5 className="font-semibold">Expense Report</h5>
              </div>

              <div className="card-body">
                <ul className="space-y-3">
                  <li className="flex justify-between">
                    Marketing <span className="text-red-600 font-semibold">-$1,245</span>
                  </li>
                  <li className="flex justify-between">
                    Supplies <span className="text-red-600 font-semibold">-$2,130</span>
                  </li>
                  <li className="flex justify-between">
                    Software <span className="text-red-600 font-semibold">-$895</span>
                  </li>
                  <li className="flex justify-between font-semibold text-gray-800">
                    Total <span>-$4,270</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>

        </div>

        {/* Customer + Orders */}
        <div className="grid grid-cols-12 gap-6 mt-10">

          {/* Customer Overview */}
          <div className="col-span-12 lg:col-span-4">
            <div className="card rounded-xl">
              <div className="card-header flex justify-between">
                <h5 className="font-semibold">Customer Overview</h5>
                <span className="text-xs text-gray-500">Last 30 days</span>
              </div>

              <div className="card-body">
                <ul className="space-y-3">
                  {customerOverview.map((c, i) => (
                    <li key={i} className="flex flex-col">
                      <div className="flex justify-between">
                        <span>{c.label}</span>
                        <span className={`text-${c.color}-600 font-semibold`}>{c.value}</span>
                      </div>
                      {/* Mini Sparkline */}
                      <Sparklines data={c.sparkline} width={100} height={20}>
                        <SparklinesLine color={`#${c.color === 'green' ? '22c55e' : c.color === 'blue' ? '2563eb' : 'ef4444'}`} style={{ fill: "none" }} />
                      </Sparklines>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* Recent Orders */}
          <div className="col-span-12 lg:col-span-8">
            <div className="card rounded-xl">
              <div className="card-header flex justify-between items-center">
                <h5 className="font-semibold">Recent Orders</h5>
                <button className="btn-link">View All</button>
              </div>

              <div className="card-body overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="py-3 text-left">Order ID</th>
                      <th className="text-left">Customer</th>
                      <th className="text-left">Amount</th>
                      <th className="text-left">Status</th>
                      <th className="text-left">Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentOrders.map((o, i) => (
                      <tr
                        key={i}
                        className="border-b hover:bg-blue-50 transform hover:translate-x-1 transition-all duration-300"
                      >
                        <td className="py-3">{o.id}</td>
                        <td>{o.customer}</td>
                        <td>{o.amount}</td>
                        <td>
                          <span className={`px-2 py-1 rounded-full text-xs ${
                            o.status === "Completed" ? "bg-green-100 text-green-700" :
                            o.status === "Pending" ? "bg-yellow-100 text-yellow-700" :
                            "bg-red-100 text-red-700"
                          }`}>
                            {o.status}
                          </span>
                        </td>
                        <td>{o.date}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

            </div>
          </div>

        </div>

      </div>
    </div>
  );
};

export default Deshboard;
