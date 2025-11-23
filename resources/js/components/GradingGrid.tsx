import React from 'react';
import { ScoreSelector } from './ScoreSelector';

// Define types for props
interface Student {
    id: number;
    name: string;
}

interface Competency {
    id: string;
    name: string;
}

interface Scores {
    [studentId: number]: {
        [competencyId: string]: number;
    };
}

interface GradingGridProps {
    students: Student[];
    competencies: Competency[];
    scores: Scores;
    onScoreChange: (studentId: number, competencyId: string, score: number) => void;
    onCommentChange: (studentId: number, comment: string) => void;
    comments: { [studentId: number]: string };
}

// Helper to calculate overall rating
const calculateOverallRating = (studentScores: { [key: string]: number }): number | null => {
    const scores = Object.values(studentScores);
    if (scores.length === 0) return null;
    const sum = scores.reduce((a, b) => a + b, 0);
    return Math.round(sum / scores.length);
};

const ratingColorMap: { [key: number]: string } = {
    4: 'bg-competency-4 text-white',
    3: 'bg-competency-3 text-white',
    2: 'bg-competency-2 text-gray-800',
    1: 'bg-competency-1 text-white',
};

export const GradingGrid: React.FC<GradingGridProps> = ({ students, competencies, scores, onScoreChange, comments, onCommentChange }) => {
    if (students.length === 0 || competencies.length === 0) {
        return <p>No students or competencies to display.</p>;
    }

    return (
        <div className="overflow-x-auto rounded-lg shadow-md border border-gray-200 dark:border-gray-700">
            <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                <thead className="bg-gray-50 dark:bg-gray-800 sticky top-0">
                    <tr>
                        <th scope="col" className="sticky left-0 bg-gray-50 dark:bg-gray-800 px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                            Student Name
                        </th>
                        {competencies.map(c => (
                            <th key={c.id} scope="col" className="px-6 py-3 text-center text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                                {c.name}
                            </th>
                        ))}
                        <th scope="col" className="px-6 py-3 text-center text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                            Overall Rating
                        </th>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider min-w-[200px]">
                            Comment
                        </th>
                    </tr>
                </thead>
                <tbody className="bg-white dark:bg-gray-900 divide-y divide-gray-200 dark:divide-gray-700">
                    {students.map(student => {
                        const studentScores = scores[student.id] || {};
                        const overallRating = calculateOverallRating(studentScores);
                        const ratingColor = overallRating ? ratingColorMap[overallRating] : 'bg-gray-200 dark:bg-gray-700';

                        return (
                            <tr key={student.id}>
                                <td className="sticky left-0 bg-white dark:bg-gray-900 px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-gray-100">
                                    {student.name}
                                </td>
                                {competencies.map(c => (
                                    <td key={c.id} className="px-6 py-4 whitespace-nowrap">
                                        <ScoreSelector
                                            value={studentScores[c.id] || null}
                                            onChange={(score) => onScoreChange(student.id, c.id, score)}
                                        />
                                    </td>
                                ))}
                                <td className="px-6 py-4 whitespace-nowrap text-center">
                                    <div className={`w-12 h-8 flex items-center justify-center rounded-md font-bold text-sm mx-auto ${ratingColor}`}>
                                        {overallRating ?? '—'}
                                    </div>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <textarea
                                        value={comments[student.id] || ''}
                                        onChange={(e) => onCommentChange(student.id, e.target.value)}
                                        className="w-full text-sm border-gray-300 rounded-md focus:ring-accent focus:border-accent dark:bg-gray-800 dark:border-gray-600 dark:placeholder-gray-400"
                                        placeholder="Add a comment..."
                                        rows={1}
                                    />
                                </td>
                            </tr>
                        );
                    })}
                </tbody>
            </table>
        </div>
    );
};
