import React from 'react';

export const LibraryPage: React.FC = () => {
    return (
        <div className="p-6 bg-background dark:bg-gray-900 min-h-full rounded-lg shadow">
            <h1 className="text-3xl font-bold font-headings text-primary dark:text-gray-100 mb-6">Library Resources</h1>
            <p className="mt-2 text-gray-700 dark:text-gray-300 mb-8">
                Welcome to the digital library. Here you can find various educational resources, e-books, and study materials.
            </p>
            {/* TODO: Add actual library content, search, categories */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow">
                    <h2 className="text-xl font-semibold text-primary dark:text-gray-100 mb-2">E-Books</h2>
                    <p className="text-gray-600 dark:text-gray-400">Browse and read digital books on various subjects.</p>
                </div>
                <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow">
                    <h2 className="text-xl font-semibold text-primary dark:text-gray-100 mb-2">Journals & Articles</h2>
                    <p className="text-gray-600 dark:text-gray-400">Access academic journals and research papers.</p>
                </div>
                <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow">
                    <h2 className="text-xl font-semibold text-primary dark:text-gray-100 mb-2">Study Guides</h2>
                    <p className="text-gray-600 dark:text-gray-400">Find helpful guides and summaries for your studies.</p>
                </div>
            </div>
        </div>
    );
};
