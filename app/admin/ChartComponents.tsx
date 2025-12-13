"use client";
import { Bar, Doughnut } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
} from 'chart.js';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
);

type BarChartData = {
  labels: string[];
  values: number[];
};

type DoughnutChartData = {
  labels: string[];
  values: number[];
};

export function TaskCompletionBar({ data }: { data: BarChartData }) {
  const chartData = {
    labels: data.labels,
    datasets: [
      {
        label: 'Tasks Completed',
        data: data.values,
        backgroundColor: [
          'rgba(37, 99, 235, 0.85)', // theme primary (blue-600)
          'rgba(16, 185, 129, 0.85)', // theme success (emerald-500)
          'rgba(251, 191, 36, 0.85)', // theme warning (yellow-400)
          'rgba(239, 68, 68, 0.85)', // theme error (red-500)
          'rgba(168, 85, 247, 0.85)', // theme accent (purple-500)
          'rgba(59, 130, 246, 0.85)', // theme info (blue-500)
        ],
        borderRadius: 6,
      },
    ],
  };
  return <Bar data={chartData} options={{ responsive: true, plugins: { legend: { display: false } } }} />;
}

export function ReportStatusDoughnut({ data }: { data: DoughnutChartData }) {
  const total = data.values.reduce((sum, v) => sum + v, 0);
  const chartData = {
    labels: data.labels.map((label, i) => {
      const count = data.values[i];
      const percent = total > 0 ? ((count / total) * 100).toFixed(1) : '0.0';
      return `${label}: ${count} (${percent}%)`;
    }),
    datasets: [
      {
        data: data.values,
        backgroundColor: [
          'rgba(37, 99, 235, 0.85)', // theme primary (blue-600) - Approved
          'rgba(251, 191, 36, 0.85)', // theme warning (yellow-400) - Pending
          'rgba(239, 68, 68, 0.85)', // theme error (red-500) - Rejected
        ],
        borderWidth: 2,
        borderColor: [
          'rgba(30, 64, 175, 1)', // blue-800
          'rgba(202, 138, 4, 1)', // yellow-700
          'rgba(153, 27, 27, 1)', // red-800
        ],
      },
    ],
  };
  // Detect dark mode for text color
  const isDark = typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  const textColor = isDark ? '#e5e7eb' : '#1e293b'; // Tailwind slate-200 or slate-800

  const options = {
    responsive: true,
    cutout: '70%',
    plugins: {
      legend: {
        display: true,
        position: 'bottom' as const,
        labels: {
          color: textColor,
          generateLabels: (chart: any) => {
            const ds = chart.data.datasets[0];
            return chart.data.labels.map((label: string, i: number) => ({
              text: label,
              fillStyle: ds.backgroundColor[i],
              strokeStyle: ds.backgroundColor[i],
              fontColor: textColor,
              index: i,
            }));
          },
        },
      },
      tooltip: {
        bodyColor: textColor,
        titleColor: textColor,
        callbacks: {
          label: function(context: any) {
            const label = context.label || '';
            const value = context.parsed;
            const percent = total > 0 ? ((value / total) * 100).toFixed(1) : '0.0';
            return `${label}`;
          },
        },
      },
    },
  };
  return <Doughnut data={chartData} options={options} />;
}
