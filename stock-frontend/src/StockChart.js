import React from "react";
import {
  Chart as ChartJS,
  LineElement,
  BarElement,
  CategoryScale,
  LinearScale,
  PointElement,
  Filler,
  Tooltip,
  Legend
} from "chart.js";
import { Line, Bar } from "react-chartjs-2";

ChartJS.register(LineElement, BarElement, CategoryScale, LinearScale, PointElement, Filler, Tooltip, Legend);

function StockChart({ data, type = "line", title = "Stock Trend", color = "rgba(75,192,192,1)", bgColor = "rgba(75,192,192,0.2)" }) {
  const chartData = {
    labels: data.map(item => item.ds || item.Date), // supporting different time field names just in case
    datasets: [
      {
        label: title,
        data: data.map(item => item.y || item.Close),
        borderColor: color,
        backgroundColor: bgColor,
        fill: type === "area",
        borderWidth: 2,
        pointRadius: type === "scatter" ? 4 : 2,
        pointHoverRadius: 6,
        tension: 0.3 // Smooth curves for lines
      }
    ]
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: true,
        labels: {
          color: "rgba(255, 255, 255, 0.8)",
          font: { family: "'Inter', sans-serif" }
        }
      },
      tooltip: {
        mode: 'index',
        intersect: false,
        backgroundColor: 'rgba(0, 0, 0, 0.7)',
        titleColor: '#fff',
        bodyColor: '#fff',
        borderColor: 'rgba(255, 255, 255, 0.2)',
        borderWidth: 1
      }
    },
    scales: {
      x: {
        grid: { color: "rgba(255, 255, 255, 0.1)" },
        ticks: { color: "rgba(255, 255, 255, 0.6)" }
      },
      y: {
        grid: { color: "rgba(255, 255, 255, 0.1)" },
        ticks: { color: "rgba(255, 255, 255, 0.6)" }
      }
    }
  };

  const renderChart = () => {
    switch(type) {
      case "bar":
        return <Bar data={chartData} options={options} />;
      case "area":
      case "line":
      default:
        return <Line data={chartData} options={options} />;
    }
  };

  return (
    <div style={{ position: "relative", height: "300px", width: "100%" }}>
      {renderChart()}
    </div>
  );
}

export default StockChart;