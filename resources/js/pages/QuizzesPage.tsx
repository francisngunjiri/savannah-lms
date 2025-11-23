import React, { useState, useEffect } from 'react';
import { Quiz } from '@/types';
import apiService from '@/lib/api';
import { Send, FileText, Sparkles } from 'lucide-react';

export const QuizzesPage: React.FC = () => {
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [formData, setFormData] = useState({
    class_id: 1,
    title: '',
  });

  useEffect(() => {
    loadQuizzes();
  }, []);

  const loadQuizzes = async () => {
    setIsLoading(true);
    setError('');
    try {
      const data = await apiService.getQuizzes();
      setQuizzes(data || []);
    } catch (err) {
      setError('Failed to load quizzes');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleGenerateQuiz = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsGenerating(true);

    try {
      const data = await apiService.generateQuiz({
        class_id: formData.class_id,
        file: file || undefined,
      });
      setQuizzes([...quizzes, data]);
      setShowForm(false);
      setFile(null);
      setFormData({ class_id: 1, title: '' });
    } catch (err) {
      setError('Failed to generate quiz');
      console.error(err);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Quizzes</h1>
        <button
          onClick={() => setShowForm(true)}
          className="flex items-center gap-2 bg-purple-600 hover:bg-purple-700 text-white px-6 py-2 rounded-lg font-semibold transition"
        >
          <Sparkles className="w-5 h-5" />
          Generate Quiz (AI)
        </button>
      </div>

      {error && (
        <div className="mb-6 bg-red-50 border border-red-200 rounded-lg p-4 text-red-700">
          {error}
        </div>
      )}

      {isLoading ? (
        <div className="flex justify-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
        </div>
      ) : (
        <div>
          {showForm && (
            <div className="mb-8 bg-white rounded-lg shadow-lg p-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">
                Generate Quiz with AI
              </h2>
              <form onSubmit={handleGenerateQuiz} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Class
                  </label>
                  <select
                    value={formData.class_id}
                    onChange={(e) =>
                      setFormData({ ...formData, class_id: parseInt(e.target.value) })
                    }
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  >
                    <option value={1}>Grade 8A</option>
                    <option value={2}>Grade 9B</option>
                    <option value={3}>Grade 10C</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Upload PDF (Optional)
                  </label>
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                    <FileText className="w-12 h-12 text-gray-300 mx-auto mb-2" />
                    <input
                      type="file"
                      accept=".pdf"
                      onChange={(e) => setFile(e.target.files?.[0] || null)}
                      className="hidden"
                      id="pdf-upload"
                    />
                    <label htmlFor="pdf-upload" className="cursor-pointer">
                      <span className="text-blue-600 hover:text-blue-700 font-semibold">
                        Choose PDF
                      </span>
                      {file && <p className="text-sm text-gray-600 mt-2">{file.name}</p>}
                    </label>
                  </div>
                </div>

                <div className="flex gap-4">
                  <button
                    type="submit"
                    disabled={isGenerating}
                    className="flex-1 bg-purple-600 hover:bg-purple-700 disabled:bg-gray-400 text-white px-6 py-2 rounded-lg font-semibold transition flex items-center justify-center gap-2"
                  >
                    {isGenerating ? (
                      <>
                        <div className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full"></div>
                        Generating...
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-5 h-5" />
                        Generate Quiz
                      </>
                    )}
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
            {quizzes.length > 0 ? (
              quizzes.map((quiz) => (
                <div
                  key={quiz.id}
                  className="bg-white rounded-lg shadow-lg p-6 hover:shadow-xl transition"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div
                        className={`p-3 rounded-lg ${
                          quiz.ai_generated
                            ? 'bg-purple-100'
                            : 'bg-blue-100'
                        }`}
                      >
                        {quiz.ai_generated ? (
                          <Sparkles className="w-6 h-6 text-purple-600" />
                        ) : (
                          <FileText className="w-6 h-6 text-blue-600" />
                        )}
                      </div>
                      <div>
                        <h3 className="font-bold text-gray-900">{quiz.title}</h3>
                        <p className="text-sm text-gray-600">
                          {quiz.total_questions} questions
                        </p>
                      </div>
                    </div>
                    {quiz.ai_generated && (
                      <span className="bg-purple-100 text-purple-700 text-xs px-3 py-1 rounded-full font-semibold">
                        AI Generated
                      </span>
                    )}
                  </div>
                  {quiz.description && (
                    <p className="text-gray-600 text-sm mb-4">{quiz.description}</p>
                  )}
                  <button className="w-full bg-purple-100 hover:bg-purple-200 text-purple-700 py-2 rounded-lg font-semibold transition flex items-center justify-center gap-2">
                    <Send className="w-4 h-4" />
                    Take Quiz
                  </button>
                </div>
              ))
            ) : (
              <div className="col-span-full text-center py-12">
                <Sparkles className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-600 text-lg">No quizzes yet</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
