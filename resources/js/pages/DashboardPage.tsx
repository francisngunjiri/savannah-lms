import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useNavigate } from 'react-router-dom';
import { Users, BookOpen, DollarSign, BarChart3 } from 'lucide-react';
import { DashboardStats } from '@/types';
import apiService from '@/lib/api';

export const DashboardPage: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const loadStats = useCallback(async () => {
    try {
      if (user?.role === 'admin' && user.id) {
        // Assuming school_id is 1 for demo
        const data = await apiService.getSchoolStats(1);
        setStats(data);
      }
    } catch (error) {
      console.error('Failed to load stats:', error);
    } finally {
      setIsLoading(false);
    }
  }, [user?.role, user?.id]);

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    loadStats();
  }, [user, navigate, loadStats]);

  return (
    <div>
      {isLoading ? (
        <div className="flex items-center justify-center h-full min-h-[50vh]">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      ) : (
        <div>
          {/* Stats Grid */}
          {stats && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              <StatCard
                title="Total Students"
                value={stats.total_students || 0}
                icon={Users}
              />
              <StatCard
                title="Total Classes"
                value={stats.total_classes || 0}
                icon={BookOpen}
              />
              <StatCard
                title="Outstanding Fees"
                value={`KES ${stats.outstanding_fees_total || 0}`}
                icon={DollarSign}
              />
              <StatCard
                title="Avg Performance"
                value={`${stats.average_performance || 0}%`}
                icon={BarChart3}
              />
            </div>
          )}

          {/* Role-specific content */}
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">
              Welcome, {user?.name}!
            </h2>
                <p className="text-gray-600">
                  You are logged in as a <span className="font-semibold capitalize">{user?.role ?? 'user'}</span>.
                </p>

            {user?.role === 'teacher' && (
              <div className="mt-6 space-y-4">
                <button className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-lg font-semibold transition">
                  Create Assessment
                </button>
                <button className="w-full bg-purple-600 hover:bg-purple-700 text-white py-3 rounded-lg font-semibold transition">
                  Generate Quiz (AI)
                </button>
              </div>
            )}

            {user?.role === 'guardian' && (
              <div className="mt-6 space-y-4">
                <button className="w-full bg-green-600 hover:bg-green-700 text-white py-3 rounded-lg font-semibold transition">
                  View Student Progress
                </button>
                <button className="w-full bg-orange-600 hover:bg-orange-700 text-white py-3 rounded-lg font-semibold transition">
                  Pay Fees
                </button>
              </div>
            )}

            {user?.role === 'admin' && (
              <div className="mt-6 space-y-4">
                <button className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-3 rounded-lg font-semibold transition">
                  Manage Schools
                </button>
                <button className="w-full bg-red-600 hover:bg-red-700 text-white py-3 rounded-lg font-semibold transition">
                  View Reports
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

interface StatCardProps {
  title: string;
  value: string | number;
  icon: React.ComponentType<{ className?: string }>;
}

const StatCard: React.FC<StatCardProps> = ({ title, value, icon: Icon }) => {
  return (
    <div className="bg-white rounded-lg shadow p-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-gray-600 text-sm font-medium">{title}</p>
          <p className="text-3xl font-bold text-gray-900 mt-2">{value}</p>
        </div>
        <Icon className="w-12 h-12 text-blue-600 opacity-20" />
      </div>
    </div>
  );
};
