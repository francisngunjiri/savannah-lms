import React, { useState, useEffect, useCallback } from 'react';
import { SyncQueueItem, ApiLog } from '@/types';
import apiService from '@/lib/api';
import { AlertCircle, BarChart3, Server, RefreshCw } from 'lucide-react';

export const AdminDashboardPage: React.FC = () => {
  const [syncQueue, setSyncQueue] = useState<SyncQueueItem[]>([]);
  const [apiLogs, setApiLogs] = useState<ApiLog[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  const loadAdminData = useCallback(async () => {
    setIsLoading(true);
    setError('');
    try {
      const [queueData, logsData] = await Promise.all([
        apiService.getSyncQueueStatus(),
        apiService.getSlowApiLogs(),
      ]);
      setSyncQueue(queueData || []);
      setApiLogs(logsData || []);
    } catch (err) {
      setError('Failed to load admin data');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAdminData();
  }, [loadAdminData]);

  const pendingSyncCount = syncQueue.filter((item) => item.status === 'pending').length;
  const failedSyncCount = syncQueue.filter((item) => item.status === 'failed').length;
  const avgResponseTime =
    apiLogs.length > 0
      ? Math.round(
          apiLogs.reduce((sum, log) => sum + (log.response_time_ms || 0), 0) / apiLogs.length
        )
      : 0;

  return (
    <div className="p-6">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Admin Dashboard</h1>

      {error && (
        <div className="mb-6 bg-red-50 border border-red-200 rounded-lg p-4 text-red-700 flex gap-3">
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          {error}
        </div>
      )}

      {isLoading ? (
        <div className="flex justify-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
        </div>
      ) : (
        <div className="space-y-8">
          {/* System Health Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white rounded-lg shadow-lg p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-sm font-medium">Pending Sync Tasks</p>
                  <p className="text-4xl font-bold text-yellow-600 mt-2">{pendingSyncCount}</p>
                </div>
                <RefreshCw className="w-12 h-12 text-yellow-600 opacity-20" />
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-lg p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-sm font-medium">Failed Sync Tasks</p>
                  <p className="text-4xl font-bold text-red-600 mt-2">{failedSyncCount}</p>
                </div>
                <AlertCircle className="w-12 h-12 text-red-600 opacity-20" />
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-lg p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-sm font-medium">Avg API Response</p>
                  <p className="text-4xl font-bold text-blue-600 mt-2">{avgResponseTime}ms</p>
                </div>
                <Server className="w-12 h-12 text-blue-600 opacity-20" />
              </div>
            </div>
          </div>

          {/* Refresh Button */}
          <button
            onClick={loadAdminData}
            className="flex items-center gap-2 bg-purple-600 hover:bg-purple-700 text-white px-6 py-3 rounded-lg font-semibold transition"
          >
            <RefreshCw className="w-5 h-5" />
            Refresh Data
          </button>

          {/* Sync Queue Table */}
          <div className="bg-white rounded-lg shadow-lg overflow-hidden">
            <div className="p-6 border-b border-gray-200">
              <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                <RefreshCw className="w-6 h-6" />
                Offline Sync Queue
              </h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">
                      Entity Type
                    </th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">
                      Action
                    </th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">
                      Attempts
                    </th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">
                      Created
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {syncQueue.length > 0 ? (
                    syncQueue.map((item) => (
                      <tr key={item.id} className="border-b border-gray-200 hover:bg-gray-50">
                        <td className="px-6 py-4 text-sm text-gray-900">{item.entity_type}</td>
                        <td className="px-6 py-4 text-sm text-gray-600">
                          <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded text-xs font-semibold">
                            {item.action}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-sm">
                          <span
                            className={`px-3 py-1 rounded-full text-xs font-semibold ${
                              item.status === 'synced'
                                ? 'bg-green-100 text-green-700'
                                : item.status === 'pending'
                                ? 'bg-yellow-100 text-yellow-700'
                                : 'bg-red-100 text-red-700'
                            }`}
                          >
                            {item.status.charAt(0).toUpperCase() + item.status.slice(1)}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-600">{item.sync_attempts}</td>
                        <td className="px-6 py-4 text-sm text-gray-600">
                          {new Date(item.created_at).toLocaleDateString()}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={5} className="px-6 py-4 text-center text-gray-600">
                        No sync queue items
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* API Performance Logs */}
          <div className="bg-white rounded-lg shadow-lg overflow-hidden">
            <div className="p-6 border-b border-gray-200">
              <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                <BarChart3 className="w-6 h-6" />
                Slow API Calls (Performance Logs)
              </h2>
              <p className="text-gray-600 text-sm mt-1">Calls exceeding 1000ms response time</p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">
                      Endpoint
                    </th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">
                      Method
                    </th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">
                      Response Time
                    </th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">
                      Timestamp
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {apiLogs.length > 0 ? (
                    apiLogs.map((log) => (
                      <tr key={log.id} className="border-b border-gray-200 hover:bg-gray-50">
                        <td className="px-6 py-4 text-sm font-mono text-gray-900">
                          {log.endpoint}
                        </td>
                        <td className="px-6 py-4 text-sm">
                          <span
                            className={`px-2 py-1 rounded text-xs font-semibold ${
                              log.method === 'GET'
                                ? 'bg-blue-100 text-blue-700'
                                : log.method === 'POST'
                                ? 'bg-green-100 text-green-700'
                                : log.method === 'PUT'
                                ? 'bg-yellow-100 text-yellow-700'
                                : 'bg-red-100 text-red-700'
                            }`}
                          >
                            {log.method}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-sm">
                          <span className="font-mono font-semibold text-red-600">
                            {log.response_time_ms}ms
                          </span>
                        </td>
                        <td className="px-6 py-4 text-sm">
                          <span className="font-mono">Success</span>
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-600">
                          {new Date(log.created_at).toLocaleString()}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={5} className="px-6 py-4 text-center text-gray-600">
                        No slow API calls - good performance!
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
