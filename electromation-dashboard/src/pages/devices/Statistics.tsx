import { Bolt } from 'lucide-react';
import Header from '../../components/Header';
import { useSelector } from 'react-redux';
import type { RootState } from '../../store/store';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Tooltip,
} from 'chart.js';
import { Bar } from 'react-chartjs-2';

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip);

export default function Statistics() {
  const statistics = useSelector((state: RootState) => state.app.statistics);
  
  const totalKwh = Math.round(statistics.reduce((a, b) => a + b, 0) * 0.45);

  const chartData = {
    labels: ['M', 'T', 'W', 'T', 'F', 'S', 'S'],
    datasets: [
      {
        data: statistics,
        backgroundColor: (context: any) => {
          const val = context.raw || 0;
          return val > 80 ? '#3b82f6' : '#e2e8f0';
        },
        borderRadius: 8,
        borderSkipped: false,
        barPercentage: 0.6,
      }
    ]
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    scales: {
      y: { display: false, min: 0, max: 120 },
      x: { 
        grid: { display: false }, 
        border: { display: false },
        ticks: { color: '#94a3b8', font: { size: 12, family: 'sans-serif' } }
      }
    },
    plugins: { legend: { display: false } },
    animation: {
      duration: 500,
    }
  };

  return (
    <div className="flex flex-col min-h-screen animate-in slide-in-from-right-2 duration-300 pb-32 md:pb-10 bg-[#EEF0F8]">
      <Header title="Statistics" />
      <div className="max-w-3xl md:mx-auto md:px-10 md:w-full">

      <div className="mx-6 mt-8 mb-6 flex items-center justify-between">
        <div>
          <h2 className="text-[2rem] font-bold text-gray-900 tracking-tight leading-none mb-1">{totalKwh} kWh</h2>
          <p className="text-gray-500 text-sm font-medium">Electricity Usage</p>
        </div>
        <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center text-orange-500">
          <Bolt size={24} strokeWidth={2.5} />
        </div>
      </div>

      <div className="mx-6 bg-white rounded-[24px] shadow-[0_4px_20px_rgba(0,0,0,0.04)] p-6">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-gray-900 font-semibold text-lg">Weekly Usage</h3>
          <span className="text-sm font-medium text-blue-600 bg-blue-50 px-3 py-1 rounded-full">This Week</span>
        </div>

        <div className="h-[180px] md:h-[260px] w-full mb-4">
          <Bar data={chartData} options={chartOptions} />
        </div>
      </div>
      </div>
    </div>
  );
}
