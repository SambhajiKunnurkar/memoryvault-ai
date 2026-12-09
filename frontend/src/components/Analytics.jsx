import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  BarElement,
} from "chart.js";
import { Doughnut, Bar } from "react-chartjs-2";

ChartJS.register(
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  BarElement
);

function Analytics({ memories }) {
  if (!memories || memories.length === 0) return null;

  // Count memories by category
  const categoryCounts = {};
  memories.forEach((m) => {
    const cat = m.category || "Personal";
    categoryCounts[cat] = (categoryCounts[cat] || 0) + 1;
  });

  // Count memories by type
  const typeCounts = {};
  memories.forEach((m) => {
    const t = m.type || "note";
    typeCounts[t] = (typeCounts[t] || 0) + 1;
  });

  const categoryData = {
    labels: Object.keys(categoryCounts),
    datasets: [
      {
        data: Object.values(categoryCounts),
        backgroundColor: [
          "#6366f1",
          "#0ea5e9",
          "#10b981",
          "#f59e0b",
          "#ec4899",
          "#8b5cf6",
          "#14b8a6",
          "#f43f5e",
        ],
        borderWidth: 0,
      },
    ],
  };

  const typeData = {
    labels: Object.keys(typeCounts).map((t) => t.toUpperCase()),
    datasets: [
      {
        label: "Count",
        data: Object.values(typeCounts),
        backgroundColor: "#6366f1",
        borderRadius: 6,
      },
    ],
  };

  const chartOptions = {
    plugins: {
      legend: {
        labels: { color: "#cbd5e1", font: { size: 11 } },
      },
    },
    scales: {
      x: { ticks: { color: "#94a3b8" }, grid: { display: false } },
      y: { ticks: { color: "#94a3b8", stepSize: 1 }, grid: { color: "#1e293b" } },
    },
  };

  return (
    <div className="max-w-5xl mx-auto mt-6 grid grid-cols-1 md:grid-cols-3 gap-6">
      {/* Total Memories Card */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 flex flex-col justify-center items-center text-center">
        <p className="text-slate-400 text-sm">Total Memories</p>
        <p className="text-5xl font-bold text-indigo-400 mt-2">{memories.length}</p>
        <p className="text-xs text-slate-500 mt-2">
          Across {Object.keys(categoryCounts).length} categories
        </p>
      </div>

      {/* Category Breakdown Doughnut Chart */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex flex-col items-center">
        <h3 className="text-sm font-semibold text-slate-300 mb-3">
          Category Breakdown
        </h3>
        <div className="w-44 h-44">
          <Doughnut
            data={categoryData}
            options={{
              plugins: {
                legend: {
                  position: "bottom",
                  labels: { color: "#cbd5e1", boxWidth: 10, font: { size: 10 } },
                },
              },
            }}
          />
        </div>
      </div>

      {/* Content Types Bar Chart */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
        <h3 className="text-sm font-semibold text-slate-300 mb-3">
          Memory Types
        </h3>
        <Bar data={typeData} options={chartOptions} />
      </div>
    </div>
  );
}

export default Analytics;