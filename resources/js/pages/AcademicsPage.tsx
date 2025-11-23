import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { BookOpen, Award, GraduationCap, FileText, BarChart } from 'lucide-react';

export const AcademicsPage: React.FC = () => {
    const { user } = useAuth();

    return (
        <div className="p-6 bg-background dark:bg-gray-900 min-h-full rounded-lg shadow">
            <h1 className="text-3xl font-bold font-headings text-primary dark:text-gray-100 mb-6">Academics Overview</h1>
            <p className="mt-2 text-gray-700 dark:text-gray-300 mb-8">
                Explore academic functionalities tailored to your role.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {user?.role === 'teacher' && (
                    <>
                        <AcademicsCard
                            icon={Award}
                            title="CBC Grading Grid"
                            description="Enter and manage student competency scores."
                            link="/assessments/cbc-grading"
                        />
                        <AcademicsCard
                            icon={FileText}
                            title="Manage Assessments"
                            description="Create, edit, and view all assessments."
                            link="/assessments"
                        />
                        <AcademicsCard
                            icon={GraduationCap}
                            title="AI Quiz Generator"
                            description="Generate quizzes automatically from notes."
                            link="/quizzes" // Assuming quizzes page has generator
                        />
                         <AcademicsCard
                            icon={BarChart}
                            title="View Class Performance"
                            description="Analyze overall class academic performance."
                            link="/admin" // Assuming admin dashboard has performance reports
                        />
                    </>
                )}

                {user?.role === 'student' && (
                    <>
                        <AcademicsCard
                            icon={BookOpen}
                            title="My Courses"
                            description="Access course materials and assignments."
                            link="/student/courses" // TODO: Implement student courses page
                        />
                        <AcademicsCard
                            icon={BarChart}
                            title="My Grades"
                            description="View your performance and academic progress."
                            link="/student/grades" // TODO: Implement student grades page
                        />
                        <AcademicsCard
                            icon={FileText}
                            title="Pending Quizzes"
                            description="Complete your assigned quizzes."
                            link="/quizzes"
                        />
                    </>
                )}

                {user?.role === 'guardian' && (
                    <>
                        <AcademicsCard
                            icon={Users}
                            title="Student Progress"
                            description="Monitor your child's academic progress."
                            link="/guardian/student-progress" // TODO: Implement guardian student progress page
                        />
                        <AcademicsCard
                            icon={BarChart}
                            title="View Grades"
                            description="Access detailed grade reports for your child."
                            link="/guardian/grades" // TODO: Implement guardian grades page
                        />
                    </>
                )}

                {/* General Academic Resources */}
                <AcademicsCard
                    icon={BookOpen}
                    title="Library Resources"
                    description="Access digital library and study materials."
                    link="/library" // TODO: Implement library page
                />
            </div>
        </div>
    );
};

interface AcademicsCardProps {
    icon: React.ElementType;
    title: string;
    description: string;
    link: string;
}

const AcademicsCard: React.FC<AcademicsCardProps> = ({ icon: Icon, title, description, link }) => {
    return (
        <Link
            to={link}
            className="flex flex-col items-start p-6 bg-white dark:bg-gray-800 rounded-lg shadow-md hover:shadow-lg transition-shadow duration-300"
        >
            <Icon className="w-8 h-8 text-secondary mb-4" />
            <h2 className="text-xl font-semibold text-primary dark:text-gray-100 mb-2">{title}</h2>
            <p className="text-gray-600 dark:text-gray-400 text-sm">{description}</p>
        </Link>
    );
};
