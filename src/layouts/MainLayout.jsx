import React from 'react';

const MainLayout = ({ children }) => {
    return (
        <div className="min-h-screen flex flex-col bg-slate-50 font-sans text-slate-900">
            <header className="gradient-bg text-white py-6 shadow-lg">
                <div className="container mx-auto px-4">
                    <h1 className="text-3xl font-bold mb-2 tracking-tight">CampusNotes AI Academic Assistant</h1>
                    <p className="text-blue-100 text-sm md:text-base font-light">Exclusive Exam Prep for First to Fourth Year Students</p>
                </div>
            </header>

            <main className="container mx-auto px-4 py-8 flex-grow">
                {children}
            </main>

            <footer className="bg-slate-800 text-slate-300 py-6 text-center text-sm border-t border-slate-700">
                <p>&copy; 2026 CampusNotes AI Academic Assistant. Focused on Official Syllabus.</p>
            </footer>
        </div>
    );
};

export default MainLayout;
