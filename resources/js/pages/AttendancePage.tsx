import React, { useState, useEffect } from 'react';
import { AttendanceRecord } from '@/types';
import apiService from '@/lib/api';
import { useAuth } from '@/hooks/useAuth';
import { CheckCircle, AlertCircle, Calendar } from 'lucide-react';

export const AttendancePage: React.FC = () => {
  const { user } = useAuth();
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [showMarkForm, setShowMarkForm] = useState(false);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [formData, setFormData] = useState({
    student_id: 1,
    status: 'present',
    remarks: '',
  });

  useEffect(() => {
    loadAttendance();
  }, []);

  const loadAttendance = async () => {
    setIsLoading(true);
    setError('');
    try {
      // For students: get their own attendance
      // For teachers: get attendance for their classes
      const data = await apiService.getStudentAttendance(1); // student_id or class_id
      setAttendance(data || []);
    } catch (err) {
      setError('Failed to load attendance data');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleMarkAttendance = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    try {
      await apiService.markAttendance({
        class_id: 1,
        students: [
          {
            id: formData.student_id,
            status: formData.status,
          },
        ],
      });
      alert('Attendance marked successfully');
      loadAttendance();
      setShowMarkForm(false);
      setFormData({ student_id: 1, status: 'present', remarks: '' });
    } catch (err) {
      setError('Failed to mark attendance');
      console.error(err);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'present':
        return 'bg-green-100 text-green-700';
      case 'absent':
        return 'bg-red-100 text-red-700';
      case 'late':
        return 'bg-yellow-100 text-yellow-700';
      default:
        return 'bg-gray-100 text-gray-700';
    }
  };

  const presentCount = attendance.filter((a) => a.status === 'present').length;
  const absentCount = attendance.filter((a) => a.status === 'absent').length;
  const lateCount = attendance.filter((a) => a.status === 'late').length;
  const attendanceRate =
    attendance.length > 0
      ? Math.round(
          ((presentCount + lateCount * 0.5) / attendance.length) * 100
        )
      : 0;

  return (
    <div className="p-6">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Attendance Management</h1>

      {error && (
        <div className="mb-6 bg-red-50 border border-red-200 rounded-lg p-4 text-red-700 flex gap-3">
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          {error}
        </div>
      )}

      {isLoading ? (
        <div className="flex justify-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      ) : (
        <div className="space-y-8">
          {/* Summary Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-white rounded-lg shadow-lg p-4">
              <p className="text-gray-600 text-sm font-medium">Present</p>
              <p className="text-2xl font-bold text-green-600 mt-2">{presentCount}</p>
            </div>
            <div className="bg-white rounded-lg shadow-lg p-4">
              <p className="text-gray-600 text-sm font-medium">Absent</p>
              <p className="text-2xl font-bold text-red-600 mt-2">{absentCount}</p>
            </div>
            <div className="bg-white rounded-lg shadow-lg p-4">
              <p className="text-gray-600 text-sm font-medium">Late</p>
              <p className="text-2xl font-bold text-yellow-600 mt-2">{lateCount}</p>
            </div>
            <div className="bg-white rounded-lg shadow-lg p-4">
              <p className="text-gray-600 text-sm font-medium">Attendance Rate</p>
              <p className="text-2xl font-bold text-blue-600 mt-2">{attendanceRate}%</p>
            </div>
          </div>

          {/* Mark Attendance Button */}
          {user?.role === 'teacher' && (
            <button
              onClick={() => setShowMarkForm(true)}
              className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-semibold transition"
            >
              <Calendar className="w-5 h-5" />
              Mark Attendance
            </button>
          )}

          {/* Mark Attendance Form */}
          {showMarkForm && (
            <div className="bg-white rounded-lg shadow-lg p-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Mark Attendance</h2>
              <form onSubmit={handleMarkAttendance} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Date</label>
                  <input
                    type="date"
                    value={selectedDate}
                    onChange={(e) => setSelectedDate(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Student ID
                  </label>
                  <input
                    type="number"
                    value={formData.student_id}
                    onChange={(e) =>
                      setFormData({ ...formData, student_id: parseInt(e.target.value) })
                    }
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="present">Present</option>
                    <option value="absent">Absent</option>
                    <option value="late">Late</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Remarks</label>
                  <textarea
                    value={formData.remarks}
                    onChange={(e) => setFormData({ ...formData, remarks: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Optional remarks"
                    rows={3}
                  />
                </div>

                <div className="flex gap-4">
                  <button
                    type="submit"
                    className="flex-1 bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg font-semibold transition flex items-center justify-center gap-2"
                  >
                    <CheckCircle className="w-5 h-5" />
                    Save Attendance
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowMarkForm(false)}
                    className="bg-gray-300 hover:bg-gray-400 text-gray-900 px-6 py-2 rounded-lg font-semibold transition"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Attendance Table */}
          <div className="bg-white rounded-lg shadow-lg overflow-hidden">
            <div className="p-6 border-b border-gray-200">
              <h2 className="text-xl font-bold text-gray-900">Attendance Record</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">
                      Date
                    </th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">
                      Student
                    </th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">
                      Remarks
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {attendance.length > 0 ? (
                    attendance.map((record) => (
                      <tr key={record.id} className="border-b border-gray-200 hover:bg-gray-50">
                        <td className="px-6 py-4 text-sm text-gray-900">
                          {new Date(record.date).toLocaleDateString()}
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-600">Student {record.student_id}</td>
                        <td className="px-6 py-4 text-sm">
                          <span
                            className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(
                              record.status
                            )}`}
                          >
                            {record.status.charAt(0).toUpperCase() + record.status.slice(1)}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-600">
                          {record.guardian_notified ? 'Guardian notified' : '-'}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={4} className="px-6 py-4 text-center text-gray-600">
                        No attendance records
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
