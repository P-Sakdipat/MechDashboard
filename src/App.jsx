import React, { useState, useEffect } from 'react';
import Papa from 'papaparse';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';
import { Activity, AlertTriangle, CheckCircle, Settings, HardDrive, Cpu, Zap } from 'lucide-react';
import './index.css';

const COLORS = ['#10b981', '#ef4444']; // Normal, Failure
const FAILURE_COLORS = {
  'Heat Dissipation Failure': '#f59e0b',
  'Power Failure': '#8b5cf6',
  'Overstrain Failure': '#ec4899',
  'Tool Wear Failure': '#f43f5e',
  'Random Failures': '#64748b'
};

const CustomTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    return (
      <div className="custom-tooltip">
        <p className="label" style={{ color: payload[0].color, fontWeight: 'bold' }}>
          {`${payload[0].name} : ${payload[0].value}`}
        </p>
      </div>
    );
  }
  return null;
};

function App() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [metrics, setMetrics] = useState({
    total: 0,
    failed: 0,
    normal: 0
  });

  const [statusData, setStatusData] = useState([]);
  const [failureTypeData, setFailureTypeData] = useState([]);

  useEffect(() => {
    // Parse the CSV file stored in the public directory
    Papa.parse('/predictive_maintenance.csv', {
      download: true,
      header: true,
      complete: (results) => {
        const parsedData = results.data;
        
        // Filter out empty rows if any
        const validData = parsedData.filter(row => row['Failure Type'] && row['Failure Type'].trim() !== '');
        
        setData(validData);
        
        const total = validData.length;
        let failed = 0;
        let normal = 0;
        
        const failureCounts = {};

        validData.forEach(item => {
          const failureType = item['Failure Type'];
          if (failureType === 'No Failure') {
            normal++;
          } else {
            failed++;
            failureCounts[failureType] = (failureCounts[failureType] || 0) + 1;
          }
        });

        setMetrics({ total, normal, failed });

        setStatusData([
          { name: 'Normal Operation', value: normal },
          { name: 'Failure Detected', value: failed }
        ]);

        const failureChartData = Object.keys(failureCounts).map(key => ({
          name: key,
          value: failureCounts[key]
        })).sort((a, b) => b.value - a.value);

        setFailureTypeData(failureChartData);
        setLoading(false);
      },
      error: (error) => {
        console.error("Error fetching CSV data:", error);
        setLoading(false);
      }
    });
  }, []);

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Loading Machine Data...</p>
      </div>
    );
  }

  return (
    <div className="dashboard-container">
      <header className="dashboard-header">
        <div>
          <h1>Predictive Maintenance Dashboard</h1>
          <p>Real-time insights and failure classification</p>
        </div>
        <Settings className="text-muted" size={28} style={{ color: 'var(--text-muted)' }} />
      </header>

      {/* Overview Metrics */}
      <div className="metrics-grid">
        <div className="glass-card metric-item">
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
            <HardDrive color="var(--text-muted)" size={20} />
            <span className="metric-label">Total Machines</span>
          </div>
          <span className="metric-value">{metrics.total.toLocaleString()}</span>
        </div>
        
        <div className="glass-card metric-item">
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
            <CheckCircle color="var(--success)" size={20} />
            <span className="metric-label" style={{ color: 'var(--success)' }}>Normal Operations</span>
          </div>
          <span className="metric-value">{metrics.normal.toLocaleString()}</span>
        </div>

        <div className="glass-card metric-item">
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
            <AlertTriangle color="var(--danger)" size={20} />
            <span className="metric-label" style={{ color: 'var(--danger)' }}>Failures Detected</span>
          </div>
          <span className="metric-value">{metrics.failed.toLocaleString()}</span>
        </div>
        
        <div className="glass-card metric-item">
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
            <Activity color="var(--warning)" size={20} />
            <span className="metric-label" style={{ color: 'var(--warning)' }}>Failure Rate</span>
          </div>
          <span className="metric-value">{((metrics.failed / metrics.total) * 100).toFixed(2)}%</span>
        </div>
      </div>

      <div className="charts-grid">
        {/* Status Donut Chart */}
        <div className="glass-card">
          <h2 className="chart-header">
            <Activity size={24} /> Overall System Status
          </h2>
          <div className="chart-container">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={statusData}
                  cx="50%"
                  cy="50%"
                  innerRadius={80}
                  outerRadius={120}
                  paddingAngle={5}
                  dataKey="value"
                  stroke="none"
                >
                  {statusData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
                <Legend verticalAlign="bottom" height={36} iconType="circle" />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Failure Breakdown Donut Chart */}
        <div className="glass-card">
          <h2 className="chart-header">
            <AlertTriangle size={24} /> Failure Type Breakdown
          </h2>
          <div className="chart-container">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={failureTypeData}
                  cx="50%"
                  cy="50%"
                  innerRadius={80}
                  outerRadius={120}
                  paddingAngle={5}
                  dataKey="value"
                  stroke="none"
                >
                  {failureTypeData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={FAILURE_COLORS[entry.name] || '#8884d8'} />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
                <Legend verticalAlign="bottom" height={36} iconType="circle" />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
