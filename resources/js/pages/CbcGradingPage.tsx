import React, { useState, useEffect, useMemo } from 'react';
import { RefreshCw } from 'lucide-react';
import { Dropdown } from '@/components/Dropdown';
import { GradingGrid } from '@/components/GradingGrid';
import { useSnackbar } from '@/hooks/useSnackbar.tsx';
import apiService from '@/lib/api';
import { Assessment, ClassModel, Student, Competency } from '@/types';

// Types
interface Scores {
    [studentId: number]: { [competencyId: string]: number };
}
interface Comments {
    [studentId: number]: string;
}

export const CbcGradingPage: React.FC = () => {
    // Selection State
    const [selectedClassId, setSelectedClassId] = useState<number | null>(null);
    const [selectedSubject, setSelectedSubject] = useState<string | null>(null);

    // Data State
    const [classes, setClasses] = useState<ClassModel[]>([]);
    const [students, setStudents] = useState<Student[]>([]);
    const [assessments, setAssessments] = useState<Assessment[]>([]);
    
    // UI State
    const [isLoading, setIsLoading] = useState(false);
    const [isDataLoading, setIsDataLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // Grid Data State
    const [scores, setScores] = useState<Scores>({});
    const [comments, setComments] = useState<Comments>({});
    
    const { Snackbar, showSnackbar } = useSnackbar();

    // Fetch initial classes
    useEffect(() => {
        const fetchClasses = async () => {
            setIsDataLoading(true);
            try {
                // Assuming schoolId comes from user context, hardcoding for now
                const schoolId = 1; 
                const data = await apiService.getClassesBySchool(schoolId);
                setClasses(data);
            } catch (err) {
                setError('Failed to load classes.');
            } finally {
                setIsDataLoading(false);
            }
        };
        fetchClasses();
    }, []);

    // Fetch students and assessments when class changes
    useEffect(() => {
        if (!selectedClassId) {
            setStudents([]);
            setAssessments([]);
            return;
        }

        const fetchDataForClass = async () => {
            setIsDataLoading(true);
            setError(null);
            try {
                const [classDetails, assessmentData] = await Promise.all([
                    apiService.getClassDetails(selectedClassId),
                    apiService.getAssessmentsByClass(selectedClassId),
                ]);
                setStudents(classDetails.students || []);
                setAssessments(assessmentData || []);
                
                // Set existing grades
                const currentAssessment = assessmentData.find((a: Assessment) => a.subject === selectedSubject);
                if (currentAssessment?.grades) {
                    setScores(currentAssessment.grades);
                } else {
                    setScores({});
                }

            } catch (err) {
                setError('Failed to load students or assessments.');
            } finally {
                setIsDataLoading(false);
            }
        };

        fetchDataForClass();
    }, [selectedClassId, selectedSubject]);

    const handleClassChange = (id: string | number) => {
        setSelectedClassId(Number(id));
        setSelectedSubject(null);
        setScores({});
        setComments({});
    };

    const handleSubjectChange = (subject: string | number) => {
        setSelectedSubject(String(subject));
        setScores({});
        setComments({});
    };

    const handleScoreChange = (studentId: number, competencyId: string, score: number) => {
        setScores(prev => ({
            ...prev,
            [studentId]: { ...prev[studentId], [competencyId]: score },
        }));
    };

    const handleCommentChange = (studentId: number, comment: string) => {
        setComments(prev => ({ ...prev, [studentId]: comment }));
    };

    const handleSave = async () => {
        if (!selectedClassId || !selectedSubject) return;

        const currentAssessment = assessments.find(a => a.subject === selectedSubject);
        if (!currentAssessment) {
            showSnackbar('Could not find the assessment to save grades.', 'error');
            return;
        }

        setIsLoading(true);
        try {
            await apiService.updateAssessmentGrades(currentAssessment.id, { grades: scores });
            showSnackbar('Assessment data saved successfully!', 'success');
        } catch (error) {
            showSnackbar('Error saving data. Please try again.', 'error');
        } finally {
            setIsLoading(false);
        }
    };

    const subjects = useMemo(() => {
        const uniqueSubjects = [...new Set(assessments.map(a => a.subject))];
        return uniqueSubjects.map(s => ({ id: s, name: s }));
    }, [assessments]);

    const competencies = useMemo(() => {
        if (!selectedSubject) return [];
        const assessment = assessments.find(a => a.subject === selectedSubject);
        // Assuming competencies are in gradingStrategy.config.competencies
        return assessment?.gradingStrategy?.config?.competencies || [];
    }, [assessments, selectedSubject]);
    
    const canRenderGrid = selectedClassId && selectedSubject;
    const isSaveDisabled = !canRenderGrid || isLoading || isDataLoading;

    return (
        <div className="p-4 md:p-8 bg-background text-foreground min-h-screen">
            <Snackbar />
            <header className="mb-8">
                <h1 className="text-3xl font-bold font-headings text-primary dark:text-gray-100">CBC Grading Grid</h1>
                <p className="text-gray-500 dark:text-gray-400 mt-1">Select a class and subject to begin grading.</p>
            </header>

            <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4 mb-8">
                <div className="flex flex-col sm:flex-row items-center gap-4">
                    <Dropdown options={classes.map(c => ({ id: c.id, name: c.name }))} value={selectedClassId} onChange={handleClassChange} placeholder="Select Class..." className="w-full sm:w-64" />
                    <Dropdown options={subjects} value={selectedSubject} onChange={handleSubjectChange} placeholder="Select Subject..." disabled={!selectedClassId || subjects.length === 0} className="w-full sm:w-64" />
                </div>
                <button onClick={handleSave} disabled={isSaveDisabled} className="w-full md:w-auto flex items-center justify-center gap-2 px-6 py-2 rounded-lg font-semibold transition-colors text-white bg-secondary hover:bg-emerald-600 disabled:bg-gray-400 disabled:cursor-not-allowed">
                    {isLoading ? (<><RefreshCw className="w-5 h-5 animate-spin" /> Saving...</>) : 'Save Assessment Data'}
                </button>
            </div>

            {error && <div className="text-center py-8 text-red-500">{error}</div>}

            {isDataLoading && !error && <div className="text-center py-8">Loading data...</div>}
            
            {!isDataLoading && !error && canRenderGrid && (
                <GradingGrid
                    students={students}
                    competencies={competencies}
                    scores={scores}
                    onScoreChange={handleScoreChange}
                    comments={comments}
                    onCommentChange={handleCommentChange}
                />
            )}

            {!isDataLoading && !canRenderGrid && (
                 <div className="text-center py-16 bg-gray-50 dark:bg-gray-800 rounded-lg border border-dashed border-gray-300 dark:border-gray-700">
                    <p className="text-gray-500 dark:text-gray-400">Please select a Class and Subject to load the grading grid.</p>
                </div>
            )}
        </div>
    );
};
