import React, { useState } from 'react';

const QueryPanel = ({ onSearch }) => {
    const [query, setQuery] = useState('');

    const handleSearch = () => {
        if (query.trim()) {
            onSearch(query);
        }
    };

    const handleKeyPress = (e) => {
        if (e.key === 'Enter') {
            handleSearch();
        }
    };

    return (
        <div className="bg-white p-6 rounded-xl shadow-md border border-slate-200">
            <h2 className="text-xl font-semibold text-slate-800 mb-3">Quick Syllabus Query</h2>
            <div className="flex gap-2">
                <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    onKeyDown={handleKeyPress}
                    placeholder="Ask specific questions (e.g., 'Explain Newton\'s Law' or 'Define OOPS')"
                    className="flex-grow bg-slate-50 border border-slate-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all font-light"
                />
                <button
                    onClick={handleSearch}
                    className="bg-slate-800 hover:bg-slate-900 text-white px-6 py-2 rounded-lg transition shadow-sm"
                >
                    Ask AI
                </button>
            </div>
        </div>
    );
};

export default QueryPanel;
