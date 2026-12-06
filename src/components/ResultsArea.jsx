import React from 'react';

const ResultsArea = ({ viewType, data, subjectName, query, searchResults, loading }) => {
    if (loading) {
        return (
            <div className="bg-white p-8 rounded-xl shadow-md border border-slate-200 min-h-[400px] flex flex-col items-center justify-center text-slate-400 animate-pulse">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mb-4"></div>
                <p className="text-lg text-center">AI Processing...</p>
            </div>
        );
    }

    if (viewType === 'welcome') {
        return (
            <div className="bg-white p-8 rounded-xl shadow-md border border-slate-200 min-h-[400px] flex flex-col items-center justify-center text-slate-400">
                <svg className="w-16 h-16 mb-4 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"></path>
                </svg>
                <p className="text-lg text-center">Select your academic details or ask a question<br />to generate study material.</p>
            </div>
        );
    }

    return (
        <div id="print-area" className="bg-white p-8 rounded-xl shadow-md border border-slate-200 min-h-[400px] animate-fade-in">
            {viewType === 'questions' && (
                <>
                    <h3 className="text-2xl font-bold text-slate-800 mb-4 border-b pb-2 border-slate-200">Master Expected Questions: {subjectName}</h3>
                    <ul className="list-disc pl-5 space-y-3 text-slate-700">
                        {data.questions.map((q, idx) => (
                            <li key={idx} className="pl-2">
                                <span className="font-semibold text-red-600">[High Probability]</span> {q}
                            </li>
                        ))}
                    </ul>
                </>
            )}

            {viewType === 'theory' && (
                <>
                    <h3 className="text-2xl font-bold text-slate-800 mb-4 border-b pb-2 border-slate-200">Key Theory Concepts: {subjectName}</h3>
                    <div className="grid gap-4">
                        {data.concepts.map((c, idx) => (
                            <div key={idx} className="bg-blue-50 p-4 rounded-lg border-l-4 border-blue-500">
                                <h4 className="font-bold text-blue-800">{c.title}</h4>
                                <p className="text-sm mt-1 text-slate-700">{c.desc}</p>
                            </div>
                        ))}
                    </div>
                </>
            )}

            {viewType === 'paper' && (
                <div className="font-serif">
                    <div className="flex justify-end mb-4 no-print">
                        <button onClick={() => window.print()} className="bg-slate-700 hover:bg-slate-800 text-white text-sm px-4 py-2 rounded flex items-center gap-2 transition">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z"></path></svg>
                            Print Paper
                        </button>
                    </div>
                    <div className="border-2 border-slate-800 p-8 text-black">
                        <div className="text-center border-b-2 border-slate-800 pb-4 mb-6">
                            <h2 className="text-2xl font-bold uppercase">Vishwanatan College of Engineering</h2>
                            <p className="text-sm mt-1">End Semester Examination - Practice Paper</p>
                            <div className="flex justify-between mt-4 text-sm font-bold">
                                <span>Subject: {subjectName}</span>
                                <span>Marks: 60</span>
                            </div>
                            <div className="flex justify-between text-sm">
                                <span>Date: {new Date().toLocaleDateString()}</span>
                                <span>Time: 2.5 Hours</span>
                            </div>
                        </div>
                        <div className="space-y-6">
                            <div>
                                <h4 className="font-bold text-lg mb-2">Q1. Attempt any THREE (3x5=15)</h4>
                                <ol className="list-decimal pl-5 space-y-1">
                                    <li>{data.questions?.[0] || 'Define the core concepts.'}</li>
                                    <li>{data.questions?.[1] || 'Explain with a neat diagram.'}</li>
                                    <li>{data.questions?.[2] || 'Differentiate between the key terms.'}</li>
                                    <li>Write short notes on {data.concepts?.[0]?.title || 'Topic A'}.</li>
                                </ol>
                            </div>
                            <div>
                                <h4 className="font-bold text-lg mb-2">Q2. Attempt any TWO (2x10=20)</h4>
                                <ol className="list-decimal pl-5 space-y-1">
                                    <li>{data.questions?.[3] || 'Explain in detail with derivation.'}</li>
                                    <li>{data.questions?.[4] || 'Design a system for the given requirements.'}</li>
                                    <li>Compare and contrast the methodologies discussed in Unit 3.</li>
                                </ol>
                            </div>
                            <div>
                                <h4 className="font-bold text-lg mb-2">Q3. Solve the following (1x15=15)</h4>
                                <ol className="list-decimal pl-5 space-y-1">
                                    <li>Case Study: Analyze the given problem statement and propose a solution using {subjectName} principles.</li>
                                </ol>
                            </div>
                        </div>
                        <div className="mt-8 text-center text-sm italic">
                            *** All the Best ***
                        </div>
                    </div>
                </div>
            )}

            {viewType === 'search' && (
                <>
                    <h3 className="text-2xl font-bold text-slate-800 mb-4 border-b pb-2 border-slate-200">Search Results</h3>
                    {searchResults.length > 0 ? (
                        <div>
                            <p className="mb-4 text-slate-600">Found <strong>{searchResults.length}</strong> matches for "<em>{query}</em>":</p>
                            {searchResults.map((r, idx) => (
                                <div key={idx} className="mb-3 p-3 bg-slate-50 border border-slate-200 rounded">
                                    <span className="text-xs font-bold text-blue-600 uppercase tracking-wider">{r.subject} - {r.type}</span>
                                    <p className="mt-1 text-slate-800" dangerouslySetInnerHTML={{ __html: r.text }}></p>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="p-4 bg-yellow-50 text-yellow-800 rounded-lg">
                            <p><strong>Query:</strong> {query}</p>
                            <p className="mt-2">I couldn't find a direct match in the current syllabus database. However, here is a general academic approach to this topic:</p>
                            <ul className="list-disc pl-5 mt-2 space-y-1">
                                <li>Check the standard definition in your reference textbooks.</li>
                                <li>Look for this term in the index of "Standard Reference Book Name".</li>
                                <li>If this is a recent trend, consult IEEE papers or official documentation.</li>
                            </ul>
                            <p className="mt-2 text-sm italic">Note: As an exam-focused assistant, I prioritize high-frequency questions from the official syllabus.</p>
                        </div>
                    )}
                </>
            )}
        </div>
    );
};

export default ResultsArea;
