import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FileText, ChevronDown, Search, ArrowRight, Copy, Download, Zap, RefreshCw, Send, CheckCircle2, FileJson, ToggleLeft, ToggleRight, AlertTriangle, Mic, MicOff, Star, Flame, BookCheck, TrendingUp, Repeat, Eye } from 'lucide-react';
import OpenAI from 'openai';
import { GoogleGenerativeAI } from '@google/generative-ai';

// Study Tracker Helper - tracks activity in localStorage
const trackStudyActivity = (type, subject = '') => {
    try {
        const tracker = JSON.parse(localStorage.getItem('campusai_study_tracker') || '{}');
        const today = new Date().toDateString();
        
        if (!tracker.dailyLog) tracker.dailyLog = {};
        if (!tracker.dailyLog[today]) tracker.dailyLog[today] = { doubts: 0, answers: 0, questions: 0 };
        
        if (type === 'question_viewed') {
            tracker.questionsViewed = (tracker.questionsViewed || 0) + 1;
            tracker.dailyLog[today].questions = (tracker.dailyLog[today].questions || 0) + 1;
        } else if (type === 'answer_generated') {
            tracker.answersGenerated = (tracker.answersGenerated || 0) + 1;
            tracker.dailyLog[today].answers = (tracker.dailyLog[today].answers || 0) + 1;
        }
        
        // Track subject-level progress
        if (subject) {
            if (!tracker.subjects) tracker.subjects = {};
            if (!tracker.subjects[subject]) tracker.subjects[subject] = { questionsViewed: 0, answersGenerated: 0, totalQuestions: 10 };
            if (type === 'question_viewed') tracker.subjects[subject].questionsViewed += 1;
            if (type === 'answer_generated') tracker.subjects[subject].answersGenerated += 1;
        }
        
        tracker.lastActivity = Date.now();
        localStorage.setItem('campusai_study_tracker', JSON.stringify(tracker));
    } catch (e) { console.warn('Tracker error:', e); }
};

// Subject Mapping for Dynamic Dropdowns (University of Mumbai)
const subjectMap = {
    'Computer Engineering': {
        'Semester 1': ['Engineering Mathematics I', 'Engineering Physics I', 'Engineering Chemistry I', 'Basic Electrical Engineering', 'Engineering Mechanics', 'Environmental Studies'],
        'Semester 2': ['Engineering Mathematics II', 'Engineering Physics II', 'Engineering Chemistry II', 'Programming in C', 'Engineering Drawing', 'Communication Skills'],
        'Semester 3': ['Engineering Mathematics III', 'Data Structures', 'Digital Logic Design', 'Discrete Mathematics', 'Computer Graphics', 'Mini Project'],
        'Semester 4': ['Engineering Mathematics IV', 'Analysis of Algorithms', 'Computer Organization & Architecture', 'Operating Systems', 'Database Management Systems', 'Mini Project'],
        'Semester 5': ['Theoretical Computer Science', 'Microprocessors', 'Computer Networks', 'Web Engineering', 'Artificial Intelligence', 'Mini Project'],
        'Semester 6': ['System Programming & Compiler Construction', 'Distributed Systems', 'Cryptography & Network Security', 'Machine Learning', 'Software Engineering', 'Mini Project'],
        'Semester 7': ['Big Data Analytics', 'Internet of Things (IoT)', 'Cloud Computing', 'Deep Learning (Elective)', 'Project Work – I'],
        'Semester 8': ['Human Machine Interaction', 'Blockchain / Advanced Elective', 'Project Work – II', 'Internship / Seminar'],
    },
    'AI/ML': {
        'Semester 1': ['Engineering Mathematics I', 'Engineering Physics I', 'Engineering Chemistry I', 'Basic Electrical Engineering', 'Engineering Mechanics', 'Environmental Studies'],
        'Semester 2': ['Engineering Mathematics II', 'Engineering Physics II', 'Engineering Chemistry II', 'Programming in C / Python', 'Engineering Drawing', 'Communication Skills'],
        'Semester 3': ['Engineering Mathematics III', 'Data Structures', 'Discrete Mathematics', 'Digital Logic Design', 'Python Programming', 'Mini Project'],
        'Semester 4': ['Engineering Mathematics IV', 'Analysis of Algorithms', 'Database Management Systems', 'Operating Systems', 'Statistics for AI / Probability', 'Mini Project'],
        'Semester 5': ['Artificial Intelligence', 'Machine Learning', 'Computer Networks', 'Data Warehousing & Mining', 'Natural Language Processing', 'Mini Project'],
        'Semester 6': ['Deep Learning', 'Computer Vision', 'Big Data Analytics', 'Reinforcement Learning / Elective', 'Software Engineering', 'Mini Project'],
        'Semester 7': ['MLOps / AI Deployment', 'Cloud Computing', 'Internet of Things (IoT)', 'Advanced AI Elective', 'Project Work – I'],
        'Semester 8': ['AI Ethics & Governance', 'Blockchain / Advanced Elective', 'Project Work – II', 'Internship / Seminar'],
    }
};

// Expanded Mock Questions Database
const questions = [
    { id: 1, branch: 'Computer Engineering', subject: 'Data Structures', year: 'Second Year', semester: 'Semester 3', q: 'Explain OSI Model with a neat diagram.' },
    { id: 2, branch: 'AI/ML', subject: 'Data Structures', year: 'Second Year', semester: 'Semester 3', q: 'Differentiate between TCP and UDP.' },
    { id: 3, branch: 'Computer Engineering', subject: 'Analysis of Algorithms', year: 'Second Year', semester: 'Semester 4', q: 'What is a Binary Search Tree? Explain its properties.' },
    { id: 4, branch: 'AI/ML', subject: 'Statistics for AI / Probability', year: 'Second Year', semester: 'Semester 4', q: 'Explain Central Limit Theorem with its applications in ML.' },
    { id: 5, branch: 'Computer Engineering', subject: 'Operating Systems', year: 'Second Year', semester: 'Semester 4', q: 'Explain Virtual Memory and Paging.' },
    { id: 6, branch: 'AI/ML', subject: 'Artificial Intelligence', year: 'Third Year', semester: 'Semester 5', q: 'Differentiate between BFS and DFS.' },
    { id: 7, branch: 'Computer Engineering', subject: 'Microprocessors', year: 'Third Year', semester: 'Semester 5', q: 'Explain 8086 Architecture with a neat diagram.' },
    { id: 8, branch: 'AI/ML', subject: 'Machine Learning', year: 'Third Year', semester: 'Semester 5', q: 'Explain Linear Regression and cost function.' },
    { id: 9, branch: 'Computer Engineering', subject: 'theoretical Computer Science', year: 'Third Year', semester: 'Semester 5', q: 'Define Finite Automata and explain its types.' },
    { id: 10, branch: 'AI/ML', subject: 'Deep Learning', year: 'Third Year', semester: 'Semester 6', q: 'What are Neural Networks? Explain Backpropagation.' },
];

const formatAIResponse = (text) => {
    // Simple formatter for clean, exam-style text (no markdown)
    const lines = text.split('\n');
    let formattedText = [];

    for (let i = 0; i < lines.length; i++) {
        let line = lines[i].trim();
        if (!line) {
            formattedText.push(<div key={i} className="h-2"></div>);
            continue;
        }
        
        // ALL CAPS headings
        if (line === line.toUpperCase() && line.length > 2 && line.length < 60 && !/^\d/.test(line) && !/[=+\-\/\\]/.test(line)) {
            formattedText.push(<h3 key={i} className="text-lg font-black text-violet-300 mt-6 mb-2 tracking-wide" style={{ textShadow: '0 0 20px rgba(139, 92, 246, 0.15)' }}>{line}</h3>);
            continue;
        }

        // Numbered list
        if (/^\d+[\.\)]\s/.test(line)) {
            const num = line.match(/^(\d+)/)[1];
            const rest = line.replace(/^\d+[\.\)]\s*/, '');
            formattedText.push(
                <div key={i} className="flex gap-3 items-start mb-1.5 pl-1">
                    <span className="text-xs font-black text-violet-400 mt-0.5 w-5 h-5 rounded-md flex items-center justify-center flex-shrink-0" style={{ background: 'rgba(139, 92, 246, 0.1)' }}>
                        {num}
                    </span>
                    <span className="text-slate-300 text-sm leading-relaxed flex-1">
                        {rest.split(/\b([A-Z]{2,})\b/).map((part, j) => 
                            part === part.toUpperCase() && part.length >= 2 && /^[A-Z]+$/.test(part)
                                ? <strong key={j} className="text-white font-bold">{part}</strong>
                                : <span key={j}>{part}</span>
                        )}
                    </span>
                </div>
            );
            continue;
        }

        // Formula lines
        if (line.includes(' = ') || line.startsWith('Where:') || line.startsWith('where:')) {
            formattedText.push(
                <p key={i} className="text-cyan-300 text-sm leading-relaxed mb-1 pl-2 font-mono" style={{ borderLeft: '2px solid rgba(6, 182, 212, 0.3)', paddingLeft: '12px' }}>
                    {line}
                </p>
            );
            continue;
        }

        // Normal text
        formattedText.push(
            <p key={i} className="text-slate-300 mb-3 leading-relaxed">
                {line.split(/\b([A-Z]{2,})\b/).map((part, j) => 
                    part === part.toUpperCase() && part.length >= 2 && /^[A-Z]+$/.test(part)
                        ? <strong key={j} className="text-white bg-violet-500/10 px-1 rounded font-bold border-b border-violet-500/30">{part}</strong>
                        : <span key={j}>{part}</span>
                )}
            </p>
        );
    }
    return formattedText;
};

const formatBoldText = (text) => {
    const parts = text.split(/(\*\*.*?\*\*)/g);
    return parts.map((part, i) => {
        if (part.startsWith('**') && part.endsWith('**')) {
            return <strong key={i} className="text-white bg-blue-500/10 px-1 rounded font-bold border-b border-blue-500/30">{part.slice(2, -2)}</strong>;
        }
        return part;
    });
};


const PYQs = () => {
    // Filter states
    const [university, setUniversity] = useState('Mumbai University');
    const [branch, setBranch] = useState('');
    const [year, setYear] = useState('');
    const [semester, setSemester] = useState('');
    const [subject, setSubject] = useState('');
    const [searchQuery, setSearchQuery] = useState('');
    const [appliedSearch, setAppliedSearch] = useState('');
    const [hasSearched, setHasSearched] = useState(false);
    const [isSearching, setIsSearching] = useState(false);
    const [generatedQuestionBank, setGeneratedQuestionBank] = useState([]);
    const [studiedQuestions, setStudiedQuestions] = useState(() => {
        try { return JSON.parse(localStorage.getItem('campusai_studied_qs') || '[]'); } catch { return []; }
    });
    const [isGeneratingRoadmap, setIsGeneratingRoadmap] = useState(false);
    const [isGeneratingAnalysis, setIsGeneratingAnalysis] = useState(false);
    const [roadmap, setRoadmap] = useState('');
    const [analysis, setAnalysis] = useState(null);
    
    // Selection state
    const [selectedQuestion, setSelectedQuestion] = useState(null);

    // Right panel states
    const [manualInput, setManualInput] = useState('');
    const [isGenerating, setIsGenerating] = useState(false);
    const [generatedAnswer, setGeneratedAnswer] = useState('');
    const [isDetailed, setIsDetailed] = useState(true);
    const [copied, setCopied] = useState(false);
    const [isListeningPYQ, setIsListeningPYQ] = useState(false);
    
    const answerPanelRef = useRef(null);
    const recognitionRefPYQ = useRef(null);

    // Voice recognition for PYQ input
    const startListeningPYQ = () => {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (!SpeechRecognition) {
            alert('Speech recognition is not supported in your browser. Please use Chrome or Edge.');
            return;
        }
        const recognition = new SpeechRecognition();
        recognition.continuous = false;
        recognition.interimResults = true;
        recognition.lang = 'en-IN';
        recognition.onresult = (event) => {
            let transcript = '';
            for (let i = 0; i < event.results.length; i++) {
                transcript += event.results[i][0].transcript;
            }
            setManualInput(transcript);
        };
        recognition.onend = () => setIsListeningPYQ(false);
        recognition.onerror = () => setIsListeningPYQ(false);
        recognitionRefPYQ.current = recognition;
        recognition.start();
        setIsListeningPYQ(true);
    };
    const stopListeningPYQ = () => {
        if (recognitionRefPYQ.current) recognitionRefPYQ.current.stop();
        setIsListeningPYQ(false);
    };

    const resetFilters = () => {
        setUniversity('Mumbai University');
        setBranch('');
        setYear('');
        setSemester('');
        setSubject('');
        setSearchQuery('');
        setAppliedSearch('');
        setHasSearched(false);
        setGeneratedQuestionBank([]);
        setRoadmap('');
        setAnalysis(null);
    };

    // Calculate dynamic subject list
    const availableSubjects = (branch && semester) ? (subjectMap[branch]?.[semester] || []) : [];

    const handleSearchTrigger = async () => {
        if (!branch || !semester || !subject) {
            // Optional: Show alert if required filters are missing
            setHasSearched(true);
            return;
        }
        
        setAppliedSearch(searchQuery);
        setHasSearched(true);
        generateQuestionBank();
    };

    const generateQuestionBank = async () => {
        setIsSearching(true);
        setGeneratedQuestionBank([]);
        
        const groqKey = import.meta.env.VITE_GROQ_API_KEY;
        const geminiKey = import.meta.env.VITE_GEMINI_API_KEY;
        
        if (!groqKey && !geminiKey) {
            console.warn("No API keys found. Using realistic mock data.");
            setTimeout(() => {
                const mockGenerated = [
                    { id: 1, q: `Explain the fundamental concepts of ${subject} with a neat diagram. State its advantages and limitations.`, year: 'May 2023', marks: '10', type: 'Long Answer', tags: ['Most Repeated', 'High Weightage', 'High Priority'] },
                    { id: 2, q: `Differentiate between any two core techniques/methods in ${subject}. Give suitable examples for each.`, year: 'Dec 2022', marks: '5', type: 'Short Answer', tags: ['Most Repeated', 'High Priority'] },
                    { id: 3, q: `Draw and label the architecture/block diagram related to ${subject}. Explain each component.`, year: 'May 2023', marks: '10', type: 'Diagram', tags: ['High Weightage', 'High Priority'] },
                    { id: 4, q: `Define the following terms with respect to ${subject} (any four).`, year: 'Dec 2023', marks: '2', type: 'Short', tags: ['Most Repeated'] },
                    { id: 5, q: `Describe the working principle and applications of ${subject} in real-world engineering scenarios.`, year: 'May 2022', marks: '10', type: 'Long Answer', tags: ['High Weightage'] },
                    { id: 6, q: `Compare and contrast two major approaches in ${subject} with a tabular comparison.`, year: 'Dec 2022', marks: '5', type: 'Short Answer', tags: ['Most Repeated', 'High Priority'] },
                    { id: 7, q: `Write short notes on (any two): key topics from the ${subject} syllabus.`, year: 'May 2024', marks: '10', type: 'Long Answer', tags: ['Most Repeated'] },
                    { id: 8, q: `Solve the following numerical/derivation problem related to ${subject}.`, year: 'Dec 2023', marks: '5', type: 'Numerical', tags: ['New Pattern', 'High Weightage'] }
                ];
                setGeneratedQuestionBank(mockGenerated);
                setIsSearching(false);
            }, 1500);
            return;
        }

        const prompt = `You are an expert Mumbai University exam paper setter for ${branch} engineering.

TASK: Generate exactly 8 realistic Previous Year Questions (PYQs) for the subject "${subject}" (${semester}, ${branch}) at ${university}.

IMPORTANT CONTEXT:
- Analyze patterns from Mumbai University exam papers (MuQuestionPaper.com style)
- Questions must feel like REAL university exam questions, NOT generic textbook questions
- Use proper exam phrasing: "Explain with neat diagram", "Differentiate between", "Write short notes on (any two)", "Define and state", "Derive the expression for", "Solve the following"
- Mumbai University papers typically have: Q1 (compulsory 20M), Q2-Q6 (choice-based, 20M each)
${searchQuery ? `- Focus on: "${searchQuery}"` : ''}

MARKS DISTRIBUTION (must include this exact mix):
- 2 questions of 2 marks (definitions, state, list)
- 3 questions of 5 marks (short answers, comparisons, diagrams)  
- 3 questions of 10 marks (detailed explanations, derivations, diagrams with explanation)

TAGGING RULES:
- "Most Repeated": appears in 3+ papers across years
- "High Weightage": carries 10M or is from a major module
- "High Priority": likely to appear in upcoming exam
- "New Pattern": appeared only in recent 2023-2024 papers
- "Formula Based": involves derivation, formula, or numerical

OUTPUT: Return ONLY a valid JSON array, no other text:
[{"id":1,"q":"question text","year":"May 2023","marks":"10","type":"Long Answer","tags":["Most Repeated","High Weightage"]}]

Types must be one of: "Long Answer", "Short Answer", "Diagram", "Numerical", "Short", "Theory", "Derivation"`;

        try {
            let parsed = null;

            // Attempt 1: Groq (fastest)
            if (groqKey) {
                try {
                    const groq = new OpenAI({ 
                        apiKey: groqKey, 
                        baseURL: "https://api.groq.com/openai/v1",
                        dangerouslyAllowBrowser: true 
                    });
                    const completion = await groq.chat.completions.create({
                        model: "llama-3.3-70b-versatile",
                        messages: [
                            { role: "system", content: "You are an expert Mumbai University exam paper analyzer. Output only valid JSON arrays. No markdown." },
                            { role: "user", content: prompt }
                        ],
                        temperature: 0.7,
                    });
                    const text = completion.choices[0]?.message?.content || '';
                    const jsonMatch = text.match(/\[[\s\S]*\]/);
                    if (jsonMatch) {
                        parsed = JSON.parse(jsonMatch[0]);
                    }
                } catch (err) {
                    console.warn("Groq question gen failed:", err.message);
                }
            }

            // Attempt 2: Gemini fallback
            if (!parsed && geminiKey) {
                const genAI = new GoogleGenerativeAI(geminiKey);
                const model = genAI.getGenerativeModel({ model: "gemini-pro" });
                const result = await model.generateContent(prompt);
                const response = await result.response;
                const text = response.text();
                const jsonMatch = text.match(/\[[\s\S]*\]/);
                if (jsonMatch) {
                    parsed = JSON.parse(jsonMatch[0]);
                }
            }

            if (parsed && Array.isArray(parsed) && parsed.length > 0) {
                // Ensure each item has required fields with defaults
                const cleaned = parsed.map((q, i) => ({
                    id: q.id || i + 1,
                    q: q.q || q.question || 'Question text unavailable',
                    year: q.year || 'Recent',
                    marks: String(q.marks || '5').replace(/[^0-9]/g, '') || '5',
                    type: q.type || 'Short Answer',
                    tags: Array.isArray(q.tags) ? q.tags : ['High Priority'],
                }));
                setGeneratedQuestionBank(cleaned);
            } else {
                throw new Error("Could not parse questions from AI response");
            }
        } catch (error) {
            console.error("Question Generation Error:", error);
            setGeneratedQuestionBank([
                { id: 1, q: `Explain the key concepts of ${subject} with a neat diagram. State advantages and disadvantages.`, year: 'May 2023', marks: '10', type: 'Long Answer', tags: ['Most Repeated', 'High Weightage'] },
                { id: 2, q: `Differentiate between any two approaches/methods in ${subject} with examples.`, year: 'Dec 2022', marks: '5', type: 'Short Answer', tags: ['Most Repeated', 'High Priority'] },
                { id: 3, q: `Define the following terms (any four) with respect to ${subject}.`, year: 'May 2024', marks: '2', type: 'Short', tags: ['Most Repeated'] },
                { id: 4, q: `Draw and explain the block diagram / architecture related to ${subject}.`, year: 'Dec 2023', marks: '10', type: 'Diagram', tags: ['High Weightage', 'High Priority'] },
                { id: 5, q: `Write short notes on any two topics from ${subject}.`, year: 'May 2023', marks: '10', type: 'Long Answer', tags: ['Most Repeated'] },
                { id: 6, q: `Compare and contrast two major concepts in ${subject} using a tabular format.`, year: 'Dec 2022', marks: '5', type: 'Short Answer', tags: ['High Priority'] },
                { id: 7, q: `Solve the following numerical problem related to ${subject}.`, year: 'Dec 2023', marks: '5', type: 'Numerical', tags: ['New Pattern', 'High Weightage'] },
                { id: 8, q: `State and explain any two theorems/laws applicable to ${subject}.`, year: 'May 2022', marks: '2', type: 'Short', tags: ['Formula Based', 'High Priority'] },
            ]);
        } finally {
            setIsSearching(false);
        }
    };

    const filteredQuestions = !hasSearched ? [] : questions.filter(q => {
        const matchBranch = !branch || q.branch === branch;
        const matchYear = !year || q.year === year;
        const matchSem = !semester || q.semester === semester;
        const matchSubject = !subject || q.subject === subject;
        const matchQuery = !appliedSearch || q.q.toLowerCase().includes(appliedSearch.toLowerCase());
        return matchBranch && matchYear && matchSem && matchSubject && matchQuery;
    });

    const markAsStudied = (qText) => {
        if (!studiedQuestions.includes(qText)) {
            const updated = [...studiedQuestions, qText];
            setStudiedQuestions(updated);
            localStorage.setItem('campusai_studied_qs', JSON.stringify(updated));
        }
    };

    const handleQuestionSelect = (q) => {
        setSelectedQuestion(q.q);
        setManualInput('');
        markAsStudied(q.q);
        trackStudyActivity('question_viewed', subject);
        generateAnswer(q.q);
    };

    const handleManualSubmit = () => {
        if (!manualInput.trim()) return;
        setSelectedQuestion(manualInput);
        trackStudyActivity('question_viewed', subject);
        generateAnswer(manualInput);
    };

    const generateAnswer = async (questionText) => {
        setIsGenerating(true);
        setGeneratedAnswer('');
        setRoadmap(''); 
        setAnalysis(null);
        
        const groqKey = import.meta.env.VITE_GROQ_API_KEY;
        const openAIKey = import.meta.env.VITE_OPENAI_API_KEY;
        const geminiKey = import.meta.env.VITE_GEMINI_API_KEY;

        const combinedPrompt = `You are campusAI, a specialized AI academic assistant for engineering students in ${university} preparing for exams.
Context: The user is asking: "${questionText}"
University: ${university}

Rules:
1. Do NOT use stars (*), dashes (-), markdown, hashtags (#), or special symbols.
2. Do NOT use tables unless explicitly required.
3. Use simple headings in CAPITAL LETTERS followed by a blank line.
4. Write in clear paragraphs and numbered points (1. 2. 3.).
5. Highlight important terms using CAPITAL LETTERS.
6. Provide a clean, readable, ${isDetailed ? 'detailed' : 'short'} exam-oriented answer.`;

        try {
            // Attempt 1: Groq (Ultra Fast)
            if (groqKey) {
                try {
                    const groq = new OpenAI({ 
                        apiKey: groqKey, 
                        baseURL: "https://api.groq.com/openai/v1",
                        dangerouslyAllowBrowser: true 
                    });
                    const stream = await groq.chat.completions.create({
                        model: "llama-3.3-70b-versatile",
                        messages: [
                            { role: "system", content: "You are campusAI, a structured engineering academic assistant." },
                            { role: "user", content: combinedPrompt }
                        ],
                        stream: true,
                    });

                    let text = '';
                    for await (const chunk of stream) {
                        text += chunk.choices[0]?.delta?.content || "";
                        setGeneratedAnswer(text);
                        if (answerPanelRef.current) answerPanelRef.current.scrollTop = answerPanelRef.current.scrollHeight;
                    }
                    return; // Success
                } catch (err) {
                    console.warn("Groq failed, trying OpenAI...", err.message);
                }
            }

            // Attempt 2: OpenAI (Premium)
            if (openAIKey) {
                try {
                    const openai = new OpenAI({ apiKey: openAIKey, dangerouslyAllowBrowser: true });
                    const stream = await openai.chat.completions.create({
                        model: "gpt-4o-mini",
                        messages: [
                            { role: "system", content: "You are campusAI, a structured engineering academic assistant." },
                            { role: "user", content: combinedPrompt }
                        ],
                        stream: true,
                    });

                    let text = '';
                    for await (const chunk of stream) {
                        text += chunk.choices[0]?.delta?.content || "";
                        setGeneratedAnswer(text);
                        if (answerPanelRef.current) answerPanelRef.current.scrollTop = answerPanelRef.current.scrollHeight;
                    }
                    return; // Done
                } catch (oaError) {
                    console.warn("OpenAI (429/Error) failed:", oaError.message);
                    if (!geminiKey) throw oaError;
                }
            }

            // Attempt 3: Gemini (Reliable Fallback)
            if (geminiKey) {
                const genAI = new GoogleGenerativeAI(geminiKey);
                const model = genAI.getGenerativeModel({ model: "gemini-pro" });
                
                const result = await model.generateContentStream(combinedPrompt);
                let text = '';
                for await (const chunk of result.stream) {
                    text += chunk.text();
                    setGeneratedAnswer(text);
                    if (answerPanelRef.current) answerPanelRef.current.scrollTop = answerPanelRef.current.scrollHeight;
                }
                return; // Done
            }

            // Final: Mock data if all else fails
            simulateMockTyping(questionText);

        } catch (error) {
            console.error("Triple Engine AI Error:", error);
            setGeneratedAnswer(`### 🛠️ Total Connection Failure\n\n**Details:** ${error.message}\n\n**Available Providers Status:**\n- **Groq:** ${groqKey ? 'Ready' : 'Not set'}\n- **OpenAI:** ${openAIKey ? 'Ready' : 'Not set'}\n- **Gemini:** ${geminiKey ? 'Ready' : 'Not set'}\n\n**Fix:** Check your billing/keys in the .env file and restart the dev server.`);
        } finally {
            setIsGenerating(false);
            trackStudyActivity('answer_generated', subject);
        }
    };

    const generateSubjectRoadmap = async () => {
        if (!subject || !branch) return;
        
        setIsGeneratingRoadmap(true);
        setGeneratedAnswer('');
        setSelectedQuestion(`Study Roadmap: ${subject}`);
        
        const groqKey = import.meta.env.VITE_GROQ_API_KEY;
        const prompt = `Create a 4-week "High Score Roadmap" for the subject "${subject}" in "${branch}" at "${university}".
        Focus on:
        1. High-weightage modules (which ones to prioritize).
        2. Important L-T-P (List-Theory-Practical) distribution.
        3. MU/PU specific patterns (like repeated questions).
        4. Resources and Tip for scoring 75+ marks.
        
        Format beautifully with Markdown headers and bullet points.`;

        try {
            const groq = new OpenAI({ 
                apiKey: groqKey, 
                baseURL: "https://api.groq.com/openai/v1",
                dangerouslyAllowBrowser: true 
            });
            const stream = await groq.chat.completions.create({
                model: "llama-3.3-70b-versatile",
                messages: [{ role: "user", content: prompt }],
                stream: true,
            });

            let text = '';
            for await (const chunk of stream) {
                text += chunk.choices[0]?.delta?.content || "";
                setGeneratedAnswer(text);
            }
        } catch (error) {
            console.error("Roadmap Error:", error);
            setGeneratedAnswer("Failed to generate roadmap. Please check your Groq API key.");
        } finally {
            setIsGeneratingRoadmap(false);
        }
    };

    const generateSubjectAnalysis = async () => {
        if (!subject || !branch) return;
        
        setIsGeneratingAnalysis(true);
        setGeneratedAnswer('');
        setSelectedQuestion(`Subject Analysis: ${subject}`);
        
        const groqKey = import.meta.env.VITE_GROQ_API_KEY;
        const prompt = `Perform a deep academic analysis for "${subject}" (${branch}) at "${university}".
        Provide:
        1. Difficulty Level (1-10) and Why.
        2. Top 5 "Must-Know" Topics that carry 60%+ weightage.
        3. MU/PU Paper Pattern insights (e.g., "Usually involves one 20M numerical").
        4. Success Strategy (What to focus on first).
        
        Format beautifully with Markdown.`;

        try {
            const groq = new OpenAI({ 
                apiKey: groqKey, 
                baseURL: "https://api.groq.com/openai/v1",
                dangerouslyAllowBrowser: true 
            });
            const stream = await groq.chat.completions.create({
                model: "llama-3.3-70b-versatile",
                messages: [{ role: "user", content: prompt }],
                stream: true,
            });

            let text = '';
            for await (const chunk of stream) {
                text += chunk.choices[0]?.delta?.content || "";
                setGeneratedAnswer(text);
            }
        } catch (error) {
            console.error("Analysis Error:", error);
            setGeneratedAnswer("Analysis failed. Check your API configuration.");
        } finally {
            setIsGeneratingAnalysis(false);
        }
    };

    const simulateMockTyping = (qText) => {
        // Fallback mock response when no API key is provided
        const mockResponse = `# Answer to: ${qText}

## 1. Introduction
The concept you are asking about is fundamental to computer science. Here is a clear, step-by-step breakdown optimized for exams.

## 2. Key Concepts & Definitions
*   **Primary Definition:** This is the core formal definition of the concept.
*   **Secondary Aspect:** A secondary characteristic that is often required for full marks.

## 3. Step-by-Step Explanation
1.  **First Phase:** Initial setup or fundamental principle.
2.  **Second Phase:** The intermediate process or transformation.
3.  **Final Phase:** Outcome or resolution.

## 4. Advantages
*   Highly efficient in the best-case scenario.
*   Easy to implement in modern languages.

> Note: Always draw a neat diagram where applicable to score maximum marks.

*Note: This is a placeholder response because no Gemini API key was found in VITE_GEMINI_API_KEY.*`;

        let i = 0;
        const interval = setInterval(() => {
            setGeneratedAnswer(mockResponse.slice(0, i));
            i += 5;
            if (i > mockResponse.length) {
                clearInterval(interval);
                setIsGenerating(false);
            }
            if (answerPanelRef.current) {
                answerPanelRef.current.scrollTop = answerPanelRef.current.scrollHeight;
            }
        }, 20);
    };

    const handleCopy = () => {
        navigator.clipboard.writeText(generatedAnswer);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <div className="flex flex-col h-[calc(100vh-10rem)] gap-6 animate-in fade-in duration-500">
            {/* Top Filter Panel */}
            <div className="backdrop-blur-xl rounded-3xl p-6 shadow-2xl" style={{ background: 'rgba(15, 23, 42, 0.6)', border: '1px solid rgba(139, 92, 246, 0.1)', boxShadow: '0 0 30px rgba(139, 92, 246, 0.03)' }}>
                <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
                    <div className="flex items-center gap-3">
                        <div className="p-2 rounded-xl" style={{ background: 'rgba(139, 92, 246, 0.1)', border: '1px solid rgba(139, 92, 246, 0.15)' }}>
                            <FileText className="w-6 h-6 text-violet-400" />
                        </div>
                        <div>
                            <h2 className="text-xl font-extrabold text-white">PYQ Explorer</h2>
                            <p className="text-xs text-slate-500 font-medium uppercase tracking-wider">Previous Year Question Bank</p>
                        </div>
                    </div>
                    
                    <div className="flex items-center gap-2">
                        <div className="px-4 py-1.5 rounded-full text-xs font-bold text-slate-400" style={{ background: 'rgba(139, 92, 246, 0.06)', border: '1px solid rgba(139, 92, 246, 0.1)' }}>
                            {generatedQuestionBank.length || filteredQuestions.length} Matches
                        </div>
                        <button 
                            onClick={resetFilters}
                            className="bg-slate-800 hover:bg-slate-700 text-slate-300 p-2 rounded-xl border border-slate-700 transition-all flex items-center gap-2 text-sm font-semibold"
                        >
                            <RefreshCw className="w-4 h-4" />
                            <span className="hidden sm:inline">Reset</span>
                        </button>
                    </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                    {/* University Selector */}
                    <div className="relative group">
                        <select 
                            className="w-full appearance-none bg-slate-950/50 border border-slate-700/50 text-white rounded-2xl px-4 py-3 pr-10 focus:outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500 transition-all text-sm font-bold cursor-pointer group-hover:border-slate-500 transition-all"
                            value={university}
                            onChange={(e) => setUniversity(e.target.value)}
                        >
                            <option value="Mumbai University">Mumbai University</option>
                            <option value="Pune University (SPPU)">Pune University</option>
                            <option value="GTU (Gujarat)">GTU</option>
                            <option value="VTU (Karnataka)">VTU</option>
                        </select>
                        <ChevronDown className="absolute right-4 top-3.5 text-slate-500 pointer-events-none w-4 h-4" />
                        <div className="absolute -top-2 left-4 px-1.5 bg-slate-900 text-[10px] font-bold text-violet-400 uppercase tracking-tighter rounded">University</div>
                    </div>

                    {/* Branch Selector */}
                    <div className="relative group">
                        <select 
                            className="w-full appearance-none bg-slate-950/50 border border-slate-700/50 text-white rounded-2xl px-4 py-3 pr-10 focus:outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500 transition-all text-sm font-bold cursor-pointer group-hover:border-slate-500 transition-all"
                            value={branch}
                            onChange={(e) => {
                                setBranch(e.target.value);
                                setSubject(''); // Reset subject on branch change
                            }}
                        >
                            <option value="">All Branches</option>
                            <option value="Computer Engineering">Computer Engineering</option>
                            <option value="AI/ML">AI/ML</option>
                        </select>
                        <ChevronDown className="absolute right-4 top-3.5 text-slate-500 pointer-events-none w-4 h-4" />
                        <div className="absolute -top-2 left-4 px-1.5 bg-slate-900 text-[10px] font-bold text-violet-400 uppercase tracking-tighter rounded">Branch</div>
                    </div>

                    {/* Year Selector */}
                    <div className="relative group">
                        <select 
                            className="w-full appearance-none bg-slate-950/50 border border-slate-700/50 text-white rounded-2xl px-4 py-3 pr-10 focus:outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500 transition-all text-sm font-bold cursor-pointer group-hover:border-slate-500 transition-all"
                            value={year}
                            onChange={(e) => setYear(e.target.value)}
                        >
                            <option value="">Any Year</option>
                            <option value="First Year">First Year</option>
                            <option value="Second Year">Second Year</option>
                            <option value="Third Year">Third Year</option>
                            <option value="Final Year">Final Year</option>
                        </select>
                        <ChevronDown className="absolute right-4 top-3.5 text-slate-500 pointer-events-none w-4 h-4" />
                        <div className="absolute -top-2 left-4 px-1.5 bg-slate-900 text-[10px] font-bold text-violet-400 uppercase tracking-tighter rounded">Year</div>
                    </div>

                    {/* Semester Selector */}
                    <div className="relative group">
                        <select 
                            className="w-full appearance-none bg-slate-950/50 border border-slate-700/50 text-white rounded-2xl px-4 py-3 pr-10 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all text-sm font-bold cursor-pointer group-hover:border-slate-500 transition-all"
                            value={semester}
                            onChange={(e) => {
                                setSemester(e.target.value);
                                setSubject(''); // Reset subject on semester change
                            }}
                        >
                            <option value="">Any Sem</option>
                            {[1, 2, 3, 4, 5, 6, 7, 8].map(s => (
                                <option key={s} value={`Semester ${s}`}>Sem {s}</option>
                            ))}
                        </select>
                        <ChevronDown className="absolute right-4 top-3.5 text-slate-500 pointer-events-none w-4 h-4" />
                        <div className="absolute -top-2 left-4 px-1.5 bg-slate-900 text-[10px] font-bold text-violet-400 uppercase tracking-tighter rounded">Semester</div>
                    </div>

                    {/* Subject Selector */}
                    <div className="relative group">
                        <select 
                            className={`w-full appearance-none bg-slate-950/50 border text-white rounded-2xl px-4 py-3 pr-10 focus:outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500 transition-all text-sm font-bold cursor-pointer group-hover:border-slate-500 transition-all ${!branch || !semester ? 'border-slate-800 opacity-50 cursor-not-allowed' : 'border-slate-700/50'}`}
                            value={subject}
                            onChange={(e) => setSubject(e.target.value)}
                            disabled={!branch || !semester}
                        >
                            <option value="">
                                {!branch || !semester ? 'Select Branch & Sem' : 'All Subjects'}
                            </option>
                            {availableSubjects.map(sub => (
                                <option key={sub} value={sub}>{sub}</option>
                            ))}
                        </select>
                        <ChevronDown className="absolute right-4 top-3.5 text-slate-500 pointer-events-none w-4 h-4" />
                        <div className="absolute -top-2 left-4 px-1.5 bg-slate-900 text-[10px] font-bold text-violet-400 uppercase tracking-tighter rounded">Subject</div>
                    </div>
                </div>

                {/* Feature Buttons Row */}
                <div className="flex flex-wrap items-center gap-3 mt-4 pt-4" style={{ borderTop: '1px solid rgba(139, 92, 246, 0.08)' }}>
                    <button 
                        onClick={handleSearchTrigger}
                        disabled={isSearching}
                        className="min-w-[160px] px-6 py-3 disabled:opacity-50 text-white text-xs font-black uppercase tracking-widest rounded-xl transition-all flex items-center justify-center gap-2"
                        style={{ background: 'linear-gradient(135deg, #7c3aed, #06b6d4)', border: '1px solid rgba(255,255,255,0.1)', boxShadow: '0 0 20px rgba(139, 92, 246, 0.2)' }}
                    >
                        {isSearching ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Zap className="w-4 h-4" />}
                        Generate Question Bank
                    </button>
                    <button 
                        onClick={generateSubjectRoadmap}
                        disabled={!subject || isGeneratingRoadmap}
                        className={`min-w-[140px] px-6 py-3 ${!subject ? 'bg-slate-800 text-slate-500 cursor-not-allowed' : 'bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white'} text-xs font-black uppercase tracking-widest rounded-xl border border-white/10 transition-all flex items-center justify-center gap-2 shadow-lg shadow-purple-900/20`}
                        title={!subject ? "Select a subject first" : "Generate Study Roadmap"}
                    >
                        {isGeneratingRoadmap ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Zap className="w-3.5 h-3.5" />}
                        Study Roadmap
                    </button>
                    <button 
                        onClick={generateSubjectAnalysis}
                        disabled={!subject || isGeneratingAnalysis}
                        className={`min-w-[140px] px-6 py-3 ${!subject ? 'bg-slate-800 text-slate-500 cursor-not-allowed' : 'bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white'} text-xs font-black uppercase tracking-widest rounded-xl border border-white/10 transition-all flex items-center justify-center gap-2 shadow-lg shadow-emerald-900/20`}
                        title={!subject ? "Select a subject first" : "Generate Subject Analysis"}
                    >
                        {isGeneratingAnalysis ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Zap className="w-3.5 h-3.5" />}
                        Subject Analysis
                    </button>
                    
                    <div className="flex-1 hidden sm:block"></div>
                    
                    <div className="flex items-center gap-2 ml-auto">
                        <div className="bg-slate-800/80 px-4 py-2 rounded-xl border border-slate-700 text-[10px] font-black uppercase tracking-widest text-slate-400">
                             AI-Powered Engine
                        </div>
                    </div>
                </div>
            </div>

            <div className="flex flex-col lg:flex-row flex-1 gap-6 min-h-0">
                {/* Left Panel - Question List (40%) */}
                <div className="w-full lg:w-[40%] flex flex-col rounded-3xl overflow-hidden" style={{ background: 'rgba(15, 23, 42, 0.5)', border: '1px solid rgba(139, 92, 246, 0.1)', boxShadow: '0 0 20px rgba(139, 92, 246, 0.03)' }}>
                    {/* Header with count */}
                    <div className="px-5 py-4 bg-slate-900/50 backdrop-blur-sm z-10" style={{ borderBottom: '1px solid rgba(139, 92, 246, 0.08)' }}>
                        <div className="flex justify-between items-center">
                            <div className="flex items-center gap-2">
                                <span className="text-base">📋</span>
                                <h3 className="text-sm font-bold text-slate-200 uppercase tracking-widest">Question Bank</h3>
                                {generatedQuestionBank.length > 0 && (
                                    <span className="text-[10px] font-black bg-blue-500/20 text-blue-400 px-2 py-0.5 rounded-full border border-blue-500/20">
                                        {generatedQuestionBank.length} questions
                                    </span>
                                )}
                            </div>
                            <div className="flex items-center gap-2">
                                {isSearching && <RefreshCw className="w-3 h-3 text-blue-400 animate-spin" />}
                                {generatedQuestionBank.length > 0 && (
                                    <div className="flex items-center gap-1 text-[10px] font-bold text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded-full border border-amber-500/20">
                                        <Flame className="w-3 h-3" /> High Weightage
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Stats Cards - only show when questions are loaded */}
                        {generatedQuestionBank.length > 0 && (
                            <motion.div 
                                initial={{ opacity: 0, y: -10 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="grid grid-cols-4 gap-2 mt-3"
                            >
                                <div className="bg-slate-800/60 rounded-xl p-2.5 text-center border border-slate-700/40">
                                    <div className="text-lg font-black text-white">{generatedQuestionBank.length}</div>
                                    <div className="text-[9px] text-slate-500 font-bold uppercase">Questions</div>
                                </div>
                                <div className="bg-slate-800/60 rounded-xl p-2.5 text-center border border-slate-700/40">
                                    <div className="text-lg font-black text-red-400">
                                        {generatedQuestionBank.filter(q => (q.tags || []).includes('High Priority')).length}
                                    </div>
                                    <div className="text-[9px] text-slate-500 font-bold uppercase">High Priority</div>
                                </div>
                                <div className="bg-slate-800/60 rounded-xl p-2.5 text-center border border-slate-700/40">
                                    <div className="text-lg font-black text-amber-400">
                                        {generatedQuestionBank.filter(q => (q.tags || []).includes('Most Repeated')).length}
                                    </div>
                                    <div className="text-[9px] text-slate-500 font-bold uppercase">Repeated</div>
                                </div>
                                <div className="bg-slate-800/60 rounded-xl p-2.5 text-center border border-slate-700/40">
                                    <div className="text-lg font-black text-emerald-400">
                                        {generatedQuestionBank.filter(q => studiedQuestions.includes(q.q)).length}
                                    </div>
                                    <div className="text-[9px] text-slate-500 font-bold uppercase">Studied</div>
                                </div>
                            </motion.div>
                        )}
                    </div>

                    {/* Questions List */}
                    <div className="flex-1 overflow-y-auto p-3 space-y-2.5 custom-scrollbar">
                        <AnimatePresence mode="popLayout">
                            {isSearching ? (
                                [...Array(6)].map((_, i) => (
                                    <div key={`skeleton-${i}`} className="w-full p-4 rounded-2xl border border-slate-800 bg-slate-800/20 animate-pulse">
                                        <div className="flex gap-2 mb-3">
                                            <div className="h-5 w-16 bg-slate-700/50 rounded-full"></div>
                                            <div className="h-5 w-20 bg-slate-700/50 rounded-full"></div>
                                            <div className="h-5 w-14 bg-slate-700/50 rounded-full"></div>
                                        </div>
                                        <div className="h-4 w-full bg-slate-700/50 rounded mb-2"></div>
                                        <div className="h-4 w-3/4 bg-slate-700/50 rounded mb-3"></div>
                                        <div className="flex gap-3">
                                            <div className="h-3 w-14 bg-slate-700/30 rounded"></div>
                                            <div className="h-3 w-20 bg-slate-700/30 rounded"></div>
                                            <div className="h-3 w-12 bg-slate-700/30 rounded"></div>
                                        </div>
                                    </div>
                                ))
                            ) : generatedQuestionBank.length > 0 ? (
                                generatedQuestionBank.map((q, idx) => {
                                    const isSelected = selectedQuestion === q.q;
                                    const isStudied = studiedQuestions.includes(q.q);
                                    const tags = q.tags || [];
                                    const isHighPriority = tags.includes('High Priority');
                                    const tagColors = {
                                        'Most Repeated': 'bg-red-500/20 text-red-400 border-red-500/30',
                                        'High Weightage': 'bg-amber-500/20 text-amber-400 border-amber-500/30',
                                        'High Priority': 'bg-orange-500/20 text-orange-400 border-orange-500/30',
                                        'New Pattern': 'bg-cyan-500/20 text-cyan-400 border-cyan-500/30',
                                        'Formula Based': 'bg-purple-500/20 text-purple-400 border-purple-500/30',
                                        'Medium Priority': 'bg-sky-500/20 text-sky-400 border-sky-500/30',
                                    };

                                    return (
                                        <motion.button
                                            key={q.id || `q-${idx}`}
                                            layout
                                            initial={{ opacity: 0, y: 10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            exit={{ opacity: 0, scale: 0.95 }}
                                            transition={{ duration: 0.25, delay: idx * 0.04 }}
                                            onClick={() => handleQuestionSelect(q)}
                                            className={`w-full text-left p-4 rounded-2xl border transition-all duration-300 group relative overflow-hidden ${
                                                isSelected
                                                    ? 'bg-blue-600/10 border-blue-500/50 shadow-[0_0_20px_rgba(59,130,246,0.12)]'
                                                    : isHighPriority
                                                        ? 'bg-slate-800/30 border-orange-500/20 hover:border-orange-500/40 hover:bg-slate-800/50'
                                                        : 'bg-slate-800/20 border-slate-700/30 hover:border-slate-600 hover:bg-slate-800/40'
                                            }`}
                                        >
                                            {/* Priority indicator line */}
                                            {isHighPriority && !isSelected && (
                                                <div className="absolute left-0 top-0 bottom-0 w-[3px] bg-gradient-to-b from-orange-500 to-amber-500 rounded-l-2xl" />
                                            )}
                                            {isSelected && (
                                                <div className="absolute left-0 top-0 bottom-0 w-[3px] bg-gradient-to-b from-blue-500 to-blue-400 rounded-l-2xl" />
                                            )}

                                            {/* Studied check */}
                                            {isStudied && (
                                                <div className="absolute top-3 right-3">
                                                    <div className="w-5 h-5 bg-emerald-500/20 rounded-full flex items-center justify-center border border-emerald-500/30">
                                                        <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                                                    </div>
                                                </div>
                                            )}

                                            {/* Tags */}
                                            <div className="flex flex-wrap gap-1.5 mb-2.5 pr-6">
                                                {tags.map((tag, ti) => (
                                                    <span key={ti} className={`text-[9px] font-black px-2 py-0.5 rounded-full border uppercase tracking-wider ${tagColors[tag] || 'bg-slate-700/50 text-slate-400 border-slate-600'}`}>
                                                        {tag}
                                                    </span>
                                                ))}
                                            </div>

                                            {/* Question text */}
                                            <h3 className={`text-[13px] font-semibold leading-relaxed transition-colors mb-3 ${
                                                isSelected ? 'text-white' : 'text-slate-200 group-hover:text-white'
                                            }`}>
                                                {q.q}
                                            </h3>

                                            {/* Metadata row */}
                                            <div className="flex items-center gap-3 text-[10px]">
                                                <span className={`flex items-center gap-1 font-bold ${isSelected ? 'text-blue-400' : 'text-amber-400'}`}>
                                                    <Star className="w-3 h-3" /> {q.marks || '?'} marks
                                                </span>
                                                {q.type && (
                                                    <span className="flex items-center gap-1 text-slate-500 font-semibold">
                                                        <FileText className="w-3 h-3" /> {q.type}
                                                    </span>
                                                )}
                                                {q.year && (
                                                    <span className="flex items-center gap-1 text-slate-500 font-semibold">
                                                        📅 {q.year}
                                                    </span>
                                                )}
                                                {tags.includes('Most Repeated') && (
                                                    <span className="flex items-center gap-1 text-red-400 font-bold">
                                                        <Repeat className="w-3 h-3" /> Repeated
                                                    </span>
                                                )}
                                            </div>
                                        </motion.button>
                                    );
                                })
                            ) : hasSearched ? (
                                filteredQuestions.length > 0 ? (
                                    filteredQuestions.map((q) => (
                                        <motion.button
                                            key={q.id}
                                            layout
                                            initial={{ opacity: 0, y: 10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            transition={{ duration: 0.2 }}
                                            onClick={() => handleQuestionSelect(q)}
                                            className={`w-full text-left p-4 rounded-2xl border transition-all duration-300 group ${
                                                selectedQuestion === q.q 
                                                ? 'bg-blue-600/10 border-blue-500/50' 
                                                : 'bg-slate-800/20 border-slate-700/30 hover:border-slate-600 hover:bg-slate-800/40'
                                            }`}
                                        >
                                            <div className="flex gap-2 mb-2">
                                                <span className="text-[10px] font-black px-2 py-0.5 rounded bg-slate-700/50 text-slate-400 uppercase">{q.branch.split(' ')[0]}</span>
                                                <span className="text-[10px] font-black px-2 py-0.5 rounded bg-slate-700/50 text-slate-400 uppercase">{q.semester.replace('Semester ', 'S')}</span>
                                            </div>
                                            <h3 className={`text-sm font-semibold leading-relaxed ${selectedQuestion === q.q ? 'text-white' : 'text-slate-200 group-hover:text-white'}`}>
                                                {q.q}
                                            </h3>
                                        </motion.button>
                                    ))
                                ) : (
                                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center text-slate-500 mt-10 p-6 flex flex-col items-center">
                                        <div className="bg-slate-800/50 p-4 rounded-full mb-4"><Search className="w-8 h-8 opacity-20" /></div>
                                        <p className="font-bold text-slate-400">No questions match your criteria</p>
                                        <p className="text-xs mt-1 text-slate-500">Try adjusting the filters or search keywords.</p>
                                        <button onClick={() => { resetFilters(); setHasSearched(false); }} className="mt-4 text-blue-500 text-xs font-bold hover:underline">Clear and restart</button>
                                    </motion.div>
                                )
                            ) : (
                                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center text-slate-500 mt-10 p-6 flex flex-col items-center">
                                    <div className="bg-blue-600/10 p-5 rounded-full mb-4 border border-blue-500/20 shadow-[0_0_20px_rgba(59,130,246,0.1)]">
                                        <Zap className="w-10 h-10 text-blue-500" />
                                    </div>
                                    <h3 className="text-xl font-bold text-white mb-2">Question Bank Locked</h3>
                                    <p className="text-sm max-w-[240px] text-slate-400 mx-auto">Select your filters and hit <strong className="text-blue-400">SEARCH</strong> to generate questions.</p>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                </div>

                {/* Right Panel - Smart Answer Workspace (60%) */}
                <div className="w-full lg:w-[60%] flex flex-col rounded-3xl overflow-hidden relative" style={{ background: 'rgba(5, 10, 24, 0.8)', border: '1px solid rgba(139, 92, 246, 0.1)', boxShadow: '0 0 20px rgba(139, 92, 246, 0.03)' }}>
                    
                    {/* Decorative glow */}
                    <div className="absolute top-[-20%] right-[-10%] w-[50%] h-[50%] rounded-full blur-[100px] pointer-events-none" style={{ background: 'radial-gradient(circle, rgba(139, 92, 246, 0.08), transparent)' }} />

                    {/* Manual Input Header */}
                    <div className="p-4 bg-slate-900/80 backdrop-blur-md z-10 flex flex-col sm:flex-row gap-3" style={{ borderBottom: '1px solid rgba(139, 92, 246, 0.08)' }}>
                        <div className="relative flex-1">
                            <input 
                                type="text"
                                placeholder="Paste your own specific question here..."
                                value={manualInput}
                                onChange={(e) => setManualInput(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && handleManualSubmit()}
                                className="w-full bg-slate-950/50 border border-slate-700 text-white rounded-xl pl-4 pr-24 py-3 focus:outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500 transition-all shadow-inner"
                            />
                            <div className="absolute right-2 top-2 flex items-center gap-1.5">
                                <button
                                    onClick={isListeningPYQ ? stopListeningPYQ : startListeningPYQ}
                                    className={`p-1.5 rounded-lg transition-all ${isListeningPYQ ? 'bg-red-600 text-white animate-pulse shadow-[0_0_12px_rgba(239,68,68,0.4)]' : 'bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-700 border border-slate-700'}`}
                                    title={isListeningPYQ ? 'Stop listening' : 'Speak your question'}
                                >
                                    {isListeningPYQ ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                                </button>
                                <button 
                                    onClick={handleManualSubmit}
                                    disabled={isGenerating || !manualInput.trim()}
                                    className="p-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    <Send className="w-4 h-4" />
                                </button>
                            </div>
                        </div>
                        
                        <div className="flex items-center bg-slate-900 rounded-xl border border-slate-700 p-1 sm:w-auto w-full">
                            <button 
                                onClick={() => setIsDetailed(false)}
                                className={`flex-1 sm:flex-none px-4 py-1.5 rounded-lg text-xs font-semibold transition-all ${!isDetailed ? 'bg-slate-700 text-white shadow' : 'text-slate-400 hover:text-slate-200'}`}
                            >
                                Short
                            </button>
                            <button 
                                onClick={() => setIsDetailed(true)}
                                className={`flex-1 sm:flex-none px-4 py-1.5 rounded-lg text-xs font-semibold transition-all ${isDetailed ? 'bg-blue-600 text-white shadow' : 'text-slate-400 hover:text-slate-200'}`}
                            >
                                Detailed
                            </button>
                        </div>
                    </div>

                    {/* Answer Display Area */}
                    <div 
                        ref={answerPanelRef}
                        className="flex-1 overflow-y-auto p-6 md:p-8 custom-scrollbar relative z-10 scroll-smooth"
                    >
                        {!selectedQuestion && !isGenerating && !generatedAnswer ? (
                            <div className="h-full flex flex-col items-center justify-center text-slate-500 space-y-4 opacity-70">
                                <div className="w-20 h-20 bg-slate-800/50 rounded-full flex items-center justify-center mb-2">
                                    <Zap className="w-10 h-10 text-slate-600" />
                                </div>
                                <h3 className="text-xl font-bold text-slate-400">Smart Answer Workspace</h3>
                                <p className="text-sm max-w-sm text-center">Select a PYQ from the list or paste your own question above to instantly generate a high-scoring, structured answer.</p>
                            </div>
                        ) : (
                            <div className="space-y-6">
                                {/* Question Context */}
                                <div className="bg-blue-900/10 border-l-4 border-blue-500 p-4 rounded-r-xl">
                                    <span className="text-xs font-bold text-blue-400 uppercase tracking-wider">Question Context</span>
                                    <h3 className="text-lg font-bold text-white mt-1">{selectedQuestion}</h3>
                                </div>

                                {/* Answer Content */}
                                <div id="print-area" className="prose prose-invert max-w-none">
                                    {isGenerating && !generatedAnswer ? (
                                        <div className="space-y-4 py-4 animate-pulse">
                                            <div className="h-4 bg-slate-800 rounded w-3/4"></div>
                                            <div className="h-4 bg-slate-800 rounded w-1/2"></div>
                                            <div className="h-4 bg-slate-800 rounded w-5/6"></div>
                                            <div className="h-4 bg-slate-800 rounded w-2/3 mt-6"></div>
                                            <div className="h-4 bg-slate-800 rounded w-4/5"></div>
                                            <div className="h-4 bg-slate-800 rounded w-1/2"></div>
                                            
                                            <div className="flex items-center gap-3 mt-8 text-blue-400 text-sm font-medium">
                                                <RefreshCw className="w-4 h-4 animate-spin" />
                                                AI Expert is writing...
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="pb-10">
                                            {formatAIResponse(generatedAnswer)}
                                            {isGenerating && (
                                                <span className="inline-block w-2 h-4 bg-blue-500 ml-1 animate-ping"></span>
                                            )}
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Footer Tools - Only show if answer exists */}
                    <AnimatePresence>
                        {generatedAnswer && !isGenerating && (
                            <motion.div 
                                initial={{ y: 20, opacity: 0 }}
                                animate={{ y: 0, opacity: 1 }}
                                className="bg-slate-900/90 border-t border-slate-800 p-4 flex justify-between items-center backdrop-blur-md z-20"
                            >
                                <div className="text-xs text-slate-500 flex items-center gap-1.5">
                                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                                    AI-Optimized Answer
                                </div>
                                <div className="flex gap-3">
                                    <button 
                                        onClick={handleCopy}
                                        className="flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-xl text-sm font-semibold transition-colors"
                                    >
                                        {copied ? <CheckCircle2 className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                                        {copied ? 'Copied!' : 'Copy'}
                                    </button>
                                    <button 
                                        onClick={() => window.print()}
                                        className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white shadow-lg shadow-blue-900/30 rounded-xl text-sm font-semibold transition-colors"
                                    >
                                        <Download className="w-4 h-4" />
                                        Save PDF
                                    </button>
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </div>
        </div>
    );
};

export default PYQs;
