import React, { useState, useEffect } from 'react';
import { Assessment } from '@/types';
import apiService from '@/lib/api';
import { Plus, Edit2, Trash2, BookOpen } from 'lucide-react';

export const AssessmentsPage: React.FC = () => {
  const [assessments, setAssessments] = useState<Assessment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [selectedAssessment, setSelectedAssessment] = useState<Assessment | null>(null);
  const [formData, setFormData] = useState({
    class_id: 1,
    title: '',
    description: '',
    questions: [] as unknown[],
  });

  useEffect(() => {
    loadAssessments();
  }, []);

  const loadAssessments = async () => {
    setIsLoading(true);
    setError('');
    try {
      const data = await apiService.getAssessments();
      setAssessments(data || []);
    } catch (err) {
      setError('Failed to load assessments');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    try {
      if (selectedAssessment) {
        await apiService.updateAssessment(selectedAssessment.id, formData);
      } else {
        await apiService.createAssessment(formData);
      }
      loadAssessments();
      setShowForm(false);
      setSelectedAssessment(null);
      setFormData({
        class_id: 1,
        title: '',
        description: '',
        questions: [],
      });
    } catch (err) {
      setError('Failed to save assessment');
      console.error(err);
    }
  };

  const openForm = (assessment?: Assessment) => {
    if (assessment) {
      setSelectedAssessment(assessment);
      setFormData({
        class_id: assessment.class_id,
        title: assessment.title,
        description: assessment.description || '',
        questions: [],
      });
    } else {
      setSelectedAssessment(null);
      setFormData({
        class_id: 1,
        title: '',
        description: '',
        questions: [],
      });
    }
    setShowForm(true);
  };

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Assessments</h1>
        <button
          onClick={() => openForm()}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg font-semibold transition"
        >
          <Plus className="w-5 h-5" />
          New Assessment
        </button>
      </div>

      {error && (
        <div className="mb-6 bg-red-50 border border-red-200 rounded-lg p-4 text-red-700">
          {error}
        </div>
      )}

      {isLoading ? (
        <div className="flex justify-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      ) : (
        <div>
          {showForm && (
            <div className="mb-8 bg-white rounded-lg shadow-lg p-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">
                {selectedAssessment ? 'Edit Assessment' : 'Create Assessment'}
              </h2>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Title
                  </label>
                  <input
                    type="text"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="e.g., Math Quiz 1"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Description
                  </label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Optional description"
                    rows={4}
                  />
                </div>
                <div className="flex gap-4">
                  <button
                    type="submit"
                    className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg font-semibold transition"
                  >
                    Save Assessment
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowForm(false)}
                    className="bg-gray-300 hover:bg-gray-400 text-gray-900 px-6 py-2 rounded-lg font-semibold transition"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {assessments.length > 0 ? (
              assessments.map((assessment) => (
                <div
                  key={assessment.id}
                  className="bg-white rounded-lg shadow-lg p-6 hover:shadow-xl transition"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className="p-3 bg-blue-100 rounded-lg">
                        <BookOpen className="w-6 h-6 text-blue-600" />
                      </div>
                      <div>
                        <h3 className="font-bold text-gray-900">{assessment.title}</h3>
                        <p className="text-sm text-gray-600">
                          {Object.keys(assessment.grades || {}).length} grades
                        </p>
                      </div>
                    </div>
                  </div>
                  {assessment.description && (
                    <p className="text-gray-600 text-sm mb-4">{assessment.description}</p>
                  )}
                  <div className="flex gap-2 pt-4 border-t border-gray-200">
                    <button
                      onClick={() => openForm(assessment)}
                      className="flex-1 flex items-center justify-center gap-2 bg-blue-50 hover:bg-blue-100 text-blue-600 py-2 rounded-lg transition"
                    >
                      <Edit2 className="w-4 h-4" />
                      Edit
                    </button>
                    <button className="flex-1 flex items-center justify-center gap-2 bg-red-50 hover:bg-red-100 text-red-600 py-2 rounded-lg transition">
                      <Trash2 className="w-4 h-4" />
                      Delete
                    </button>
                  </div>
                </div>
              ))
            ) : (
              <div className="col-span-full text-center py-12">
                <BookOpen className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-600 text-lg">No assessments yet</p>
                <button
                  onClick={() => openForm()}
                  className="mt-4 text-blue-600 hover:text-blue-700 font-semibold"
                >
                  Create one now
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
