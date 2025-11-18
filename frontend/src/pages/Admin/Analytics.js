import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { BarChart3, TrendingUp, Users, AlertTriangle, MapPin, Clock, Download, Calendar } from 'lucide-react';
import StatsCard from '../../components/Admin/StatsCard';

const Analytics = () => {
  const [dateRange, setDateRange] = useState('7d');
  const [reportType, setReportType] = useState('overview');

  const statsData = [
    {
      title: 'Total SOS Triggers',
      value: '1,247',
      icon: AlertTriangle,
      change: 12.5,
      changeType: 'negative',
      color: 'red'
    },
    {
      title: 'Average Response Time',
      value: '3.2 min',
      icon: Clock,
      change: 8.3,
      changeType: 'positive',
      color: 'green'
    },
    {
      title: 'Active Users',
      value: '8,942',
      icon: Users,
      change: 15.2,
      changeType: 'positive',
      color: 'blue'
    },
    {
      title: 'Unsafe Areas Reported',
      value: '156',
      icon: MapPin,
      change: 5.7,
      changeType: 'negative',
      color: 'yellow'
    }
  ];

  const incidentTrends = [
    { day: 'Mon', incidents: 45 },
    { day: 'Tue', incidents: 52 },
    { day: 'Wed', incidents: 38 },
    { day: 'Thu', incidents: 61 },
    { day: 'Fri', incidents: 73 },
    { day: 'Sat', incidents: 89 },
    { day: 'Sun', incidents: 67 }
  ];

  const topUnsafeAreas = [
    { area: 'Downtown Market', reports: 34, severity: 'High' },
    { area: 'University Campus', reports: 28, severity: 'Medium' },
    { area: 'Metro Station Area', reports: 23, severity: 'High' },
    { area: 'Park Avenue', reports: 19, severity: 'Low' },
    { area: 'Shopping Complex', reports: 15, severity: 'Medium' }
  ];

  const responseTimeData = [
    { time: '< 2 min', count: 423, percentage: 34 },
    { time: '2-5 min', count: 567, percentage: 45 },
    { time: '5-10 min', count: 189, percentage: 15 },
    { time: '> 10 min', count: 68, percentage: 6 }
  ];

  const getSeverityColor = (severity) => {
    switch (severity) {
      case 'High': return 'text-red-600 bg-red-100';
      case 'Medium': return 'text-yellow-600 bg-yellow-100';
      case 'Low': return 'text-green-600 bg-green-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const exportReport = () => {
    const reportData = {
      dateRange,
      reportType,
      stats: statsData,
      trends: incidentTrends,
      unsafeAreas: topUnsafeAreas,
      responseTime: responseTimeData,
      generatedAt: new Date().toISOString()
    };
    
    const blob = new Blob([JSON.stringify(reportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `analytics-report-${dateRange}.json`;
    a.click();
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-6"
    >
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Analytics & Reports</h1>
          <p className="text-gray-600 mt-2">Comprehensive insights and statistics for decision-making</p>
        </div>
        <div className="flex items-center space-x-4">
          <select
            value={dateRange}
            onChange={(e) => setDateRange(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
          >
            <option value="7d">Last 7 days</option>
            <option value="30d">Last 30 days</option>
            <option value="90d">Last 3 months</option>
            <option value="1y">Last year</option>
          </select>
          <button
            onClick={exportReport}
            className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            <Download size={16} className="mr-2" />
            Export Report
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statsData.map((stat, index) => (
          <StatsCard key={index} {...stat} />
        ))}
      </div>

      {/* Charts and Analytics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Incident Trends */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white rounded-lg shadow-md p-6"
        >
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-gray-900">Weekly Incident Trends</h3>
            <TrendingUp className="text-blue-600" size={20} />
          </div>
          <div className="space-y-4">
            {incidentTrends.map((trend, index) => (
              <div key={index} className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-600 w-12">{trend.day}</span>
                <div className="flex-1 mx-4">
                  <div className="bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-blue-600 h-2 rounded-full"
                      style={{ width: `${(trend.incidents / 100) * 100}%` }}
                    />
                  </div>
                </div>
                <span className="text-sm font-semibold text-gray-900 w-8">{trend.incidents}</span>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Response Time Distribution */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white rounded-lg shadow-md p-6"
        >
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-gray-900">Response Time Distribution</h3>
            <Clock className="text-green-600" size={20} />
          </div>
          <div className="space-y-4">
            {responseTimeData.map((data, index) => (
              <div key={index} className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-600 w-16">{data.time}</span>
                <div className="flex-1 mx-4">
                  <div className="bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-green-600 h-2 rounded-full"
                      style={{ width: `${data.percentage}%` }}
                    />
                  </div>
                </div>
                <span className="text-sm font-semibold text-gray-900 w-12">{data.count}</span>
                <span className="text-xs text-gray-500 w-8">{data.percentage}%</span>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Top Unsafe Areas */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="bg-white rounded-lg shadow-md p-6"
      >
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-gray-900">Most Reported Unsafe Areas</h3>
          <MapPin className="text-red-600" size={20} />
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="text-left py-3 px-4 font-semibold text-gray-700">Area</th>
                <th className="text-left py-3 px-4 font-semibold text-gray-700">Reports</th>
                <th className="text-left py-3 px-4 font-semibold text-gray-700">Severity</th>
                <th className="text-left py-3 px-4 font-semibold text-gray-700">Trend</th>
              </tr>
            </thead>
            <tbody>
              {topUnsafeAreas.map((area, index) => (
                <tr key={index} className="border-b border-gray-100 hover:bg-gray-50">
                  <td className="py-3 px-4 text-gray-900">{area.area}</td>
                  <td className="py-3 px-4 text-gray-900 font-semibold">{area.reports}</td>
                  <td className="py-3 px-4">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getSeverityColor(area.severity)}`}>
                      {area.severity}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex items-center">
                      <TrendingUp size={16} className="text-red-500 mr-1" />
                      <span className="text-sm text-red-600">+{Math.floor(Math.random() * 20)}%</span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </motion.div>

      {/* Report Generation */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="bg-white rounded-lg shadow-md p-6"
      >
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Generate Custom Report</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Report Type</label>
            <select
              value={reportType}
              onChange={(e) => setReportType(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            >
              <option value="overview">Overview Report</option>
              <option value="incidents">Incident Analysis</option>
              <option value="users">User Activity</option>
              <option value="areas">Area Safety Report</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Date Range</label>
            <input
              type="date"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div className="flex items-end">
            <button className="w-full flex items-center justify-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
              <BarChart3 size={16} className="mr-2" />
              Generate Report
            </button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};

export default Analytics;