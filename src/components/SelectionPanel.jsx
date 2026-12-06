import React from 'react';

const SelectionPanel = ({
    year, setYear,
    branch, setBranch,
    semester, setSemester,
    subject, setSubject,
    availableSemesters,
    availableSubjects,
    onGenerateQuestions,
    onGenerateTheory,
    onGeneratePaper
}) => {
    return (
        <div className="bg-white p-6 rounded-xl shadow-md h-fit border border-slate-200">
            <h2 className="text-xl font-semibold text-slate-800 mb-4 border-b pb-2 border-slate-100">Select Your Details</h2>

            <form className="space-y-4" onSubmit={(e) => e.preventDefault()}>
                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Year</label>
                    <select
                        value={year}
                        onChange={(e) => setYear(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                    >
                        <option value="">-- Select Year --</option>
                        <option value="1">First Year (FE)</option>
                        <option value="2">Second Year (SE)</option>
                        <option value="3">Third Year (TE)</option>
                        <option value="4">Fourth Year (BE)</option>
                    </select>
                </div>

                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Branch</label>
                    <select
                        value={branch}
                        onChange={(e) => setBranch(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                    >
                        <option value="CSE">Computer Engineering</option>
                        <option value="IT">Information Technology</option>
                        <option value="ENTC">Electronics & Telecom</option>
                    </select>
                </div>

                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Semester</label>
                    <select
                        value={semester}
                        onChange={(e) => setSemester(e.target.value)}
                        disabled={!year}
                        className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                    >
                        <option value="">-- Select Semester --</option>
                        {availableSemesters.map(sem => (
                            <option key={sem} value={sem}>Semester {sem}</option>
                        ))}
                    </select>
                </div>

                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Subject</label>
                    <select
                        value={subject}
                        onChange={(e) => setSubject(e.target.value)}
                        disabled={!semester}
                        className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                    >
                        <option value="">-- Select Subject --</option>
                        {availableSubjects.map(sub => (
                            <option key={sub} value={sub}>{sub}</option>
                        ))}
                    </select>
                </div>

                <div className="pt-4 space-y-2">
                    <button
                        type="button"
                        onClick={onGenerateQuestions}
                        disabled={!subject}
                        className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 rounded-lg transition shadow-sm disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                    >
                        <span>📝</span> Get Master Expected Questions
                    </button>
                    <button
                        type="button"
                        onClick={onGenerateTheory}
                        disabled={!subject}
                        className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-medium py-2 rounded-lg transition shadow-sm disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                    >
                        <span>📖</span> Important Theory Concepts
                    </button>
                    <button
                        type="button"
                        onClick={onGeneratePaper}
                        disabled={!subject}
                        className="w-full bg-purple-600 hover:bg-purple-700 text-white font-medium py-2 rounded-lg transition shadow-sm disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                    >
                        <span>📄</span> Generate Mock Paper
                    </button>
                </div>
            </form>
        </div>
    );
};

export default SelectionPanel;
