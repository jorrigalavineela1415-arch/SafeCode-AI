import {
  ArcElement,
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Filler,
  Legend,
  LineElement,
  LinearScale,
  PointElement,
  Tooltip,
} from 'chart.js';

ChartJS.register(
  ArcElement,
  BarElement,
  CategoryScale,
  LinearScale,
  LineElement,
  PointElement,
  Tooltip,
  Legend,
  Filler
);

ChartJS.defaults.font.family = "Inter, ui-sans-serif, system-ui, -apple-system, 'Segoe UI', sans-serif";
ChartJS.defaults.font.size = 11;
ChartJS.defaults.color = '#64748B';
ChartJS.defaults.animation.duration = 550;

export function setChartAnimationDuration(ms) {
  ChartJS.defaults.animation.duration = ms;
}

export const CHART_COLORS = {
  blue: '#2563EB',
  blueSoft: '#93C5FD',
  lightBlue: '#3B82F6',
  green: '#16A34A',
  amber: '#D97706',
  red: '#DC2626',
  orange: '#EA580C',
  violet: '#7C3AED',
  slate: '#94A3B8',
  grid: '#EEF2F6',
};

export const tooltipOptions = {
  backgroundColor: '#0F172A',
  titleColor: '#FFFFFF',
  bodyColor: '#E2E8F0',
  padding: 10,
  cornerRadius: 8,
  boxPadding: 5,
  titleFont: { weight: '600', size: 12 },
  bodyFont: { size: 12 },
  boxWidth: 8,
  boxHeight: 8,
  usePointStyle: true,
};

export const legendOptions = {
  position: 'bottom',
  align: 'start',
  labels: {
    usePointStyle: true,
    pointStyle: 'circle',
    boxWidth: 6,
    boxHeight: 6,
    padding: 16,
    color: '#475569',
    font: { size: 11, weight: '500' },
  },
};

export const xAxis = {
  grid: { display: false },
  border: { display: false },
  ticks: { color: '#94A3B8', padding: 6, maxRotation: 0, autoSkipPadding: 12 },
};

export const yAxis = {
  beginAtZero: true,
  grid: { color: CHART_COLORS.grid },
  border: { display: false },
  ticks: { color: '#94A3B8', padding: 8, precision: 0 },
  borderDash: [4, 4],
};

export const baseChartOptions = {
  responsive: true,
  maintainAspectRatio: false,
  interaction: { mode: 'index', intersect: false },
  plugins: { legend: legendOptions, tooltip: tooltipOptions },
};
