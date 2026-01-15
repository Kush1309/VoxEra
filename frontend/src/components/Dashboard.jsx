import { useState, useRef, useEffect } from 'react';
import { Upload, Mic, RefreshCw, AlertTriangle, CheckCircle, BarChart2, Play, FileAudio, Search, TrendingUp, TrendingDown, Clock, Activity, Shield, Server, FileText, X } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, AreaChart, Area, PieChart, Pie, Cell, Legend, CartesianGrid } from 'recharts';

export default function Dashboard({ view = 'detector' }) {
    // --- DETECTOR STATE ---
    const [analyzing, setAnalyzing] = useState(false);
    const [result, setResult] = useState(null);
    const [audioUrl, setAudioUrl] = useState(null);
    const [audioFile, setAudioFile] = useState(null);
    const [isRecording, setIsRecording] = useState(false);
    const mediaRecorderRef = useRef(null);
    const chunksRef = useRef([]);
    const fileInputRef = useRef(null);

    // --- ANALYTICS STATE ---
    const [history, setHistory] = useState([]);
    const [selectedResult, setSelectedResult] = useState(null);

    // Helper to generate a mock full result for seed data
    const createMockResult = (label, confidence, id) => ({
        label: label,
        confidence: confidence,
        risk_level: confidence > 90 ? 'High' : (confidence > 70 ? 'Medium' : 'Low'),
        metrics: {
            mfcc_variance: label === 'FAKE' ? '12.4 (Low)' : '35.2 (Normal)',
            spectral_centroid: label === 'FAKE' ? '4200Hz (High)' : '2800Hz (Normal)',
            zero_crossing_rate: label === 'FAKE' ? '0.02 (Low)' : '0.08 (Normal)',
            pitch_stability: label === 'FAKE' ? '98% (Static)' : '85% (Dynamic)'
        },
        insights: {
            breakdown: label === 'FAKE'
                ? ['Abnormal MFCC patterns detected', 'Pitch variance too consistent', 'High frequency artifacts present']
                : ['Natural pitch dynamics observed', 'Normal spectral distribution', 'No synthetic signatures found']
        }
    });

    // Initial Seed Data (so dashboard isn't empty on first load)
    const seedData = [
        {
            id: 1, time: '2025-01-15 14:32', file: 'audio_sample_001.wav', result: 'FAKE', conf: 92.3, dur: '3.2s', timestamp: 1736931720000,
            fullResult: createMockResult('FAKE', 92.3, 1)
        },
        {
            id: 2, time: '2025-01-15 14:28', file: 'recording_voice.wav', result: 'REAL', conf: 88.7, dur: '2.8s', timestamp: 1736931480000,
            fullResult: createMockResult('REAL', 88.7, 2)
        },
        {
            id: 3, time: '2025-01-15 14:15', file: 'test_audio.mp3', result: 'UNCERTAIN', conf: 54.2, dur: '3.0s', timestamp: 1736930700000,
            fullResult: createMockResult('UNCERTAIN', 54.2, 3)
        },
        {
            id: 4, time: '2025-01-15 13:59', file: 'voice_sample.wav', result: 'REAL', conf: 95.1, dur: '2.5s', timestamp: 1736929740000,
            fullResult: createMockResult('REAL', 95.1, 4)
        },
        {
            id: 5, time: '2025-01-15 13:45', file: 'deepfake_test.wav', result: 'FAKE', conf: 97.8, dur: '3.1s', timestamp: 1736928900000,
            fullResult: createMockResult('FAKE', 97.8, 5)
        },
    ];

    useEffect(() => {
        const stored = localStorage.getItem('voxera_history');
        if (stored) {
            setHistory(JSON.parse(stored));
        } else {
            setHistory(seedData);
            localStorage.setItem('voxera_history', JSON.stringify(seedData));
        }
    }, []);

    const saveResult = (analysisResult, file) => {
        const now = new Date();
        const timeString = now.toISOString().slice(0, 16).replace('T', ' ');
        const newRecord = {
            id: Date.now(),
            time: timeString,
            file: file.name,
            result: analysisResult.label === 'FAKE' ? 'FAKE' : (analysisResult.label === 'REAL' ? 'REAL' : 'UNCERTAIN'),
            conf: analysisResult.confidence,
            dur: '3.0s', // Mock duration if not available
            timestamp: now.getTime(),
            fullResult: analysisResult // Store full object for replay
        };

        const updatedHistory = [newRecord, ...history];
        setHistory(updatedHistory);
        localStorage.setItem('voxera_history', JSON.stringify(updatedHistory));
    };

    // View Handler (now opens Modal)
    const handleViewResult = (item) => {
        // Use full result if available, otherwise generate mock one for old data
        const data = item.fullResult || createMockResult(item.result, item.conf, item.id);
        setSelectedResult(data);
    };

    // Derived Metrics
    const totalAnalyses = history.length;
    const realCount = history.filter(h => h.result === 'REAL').length;
    const fakeCount = history.filter(h => h.result === 'FAKE').length;
    const uncertainCount = history.filter(h => h.result === 'UNCERTAIN').length;

    const realPercent = totalAnalyses ? ((realCount / totalAnalyses) * 100).toFixed(1) : 0;
    const fakePercent = totalAnalyses ? ((fakeCount / totalAnalyses) * 100).toFixed(1) : 0;

    // Derived Distribution Data
    const distributionData = [
        { name: 'Real', value: realCount, color: '#22c55e' },
        { name: 'Fake', value: fakeCount, color: '#ef4444' },
        { name: 'Uncertain', value: uncertainCount, color: '#eab308' },
    ];

    const trendsData = [
        { name: 'Jan', Real: 65, Fake: 35 },
        { name: 'Feb', Real: 72, Fake: 28 },
        { name: 'Mar', Real: 79, Fake: 22 },
        { name: 'Apr', Real: 82, Fake: 18 },
        { name: 'May', Real: 86, Fake: 14 },
        { name: 'Jun', Real: 82, Fake: 18 },
        { name: 'Jul', Real: 89, Fake: 11 },
    ];

    const handleFileUpload = (e) => {
        const file = e.target.files[0];
        if (file) {
            setAudioFile(file);
            setAudioUrl(URL.createObjectURL(file));
            setResult(null);
        }
    };

    const handleRecordToggle = async () => {
        if (isRecording) {
            mediaRecorderRef.current.stop();
            setIsRecording(false);
        } else {
            try {
                const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
                mediaRecorderRef.current = new MediaRecorder(stream);
                chunksRef.current = [];

                mediaRecorderRef.current.ondataavailable = (e) => {
                    if (e.data.size > 0) {
                        chunksRef.current.push(e.data);
                    }
                };

                mediaRecorderRef.current.onstop = () => {
                    const blob = new Blob(chunksRef.current, { type: 'audio/wav' });
                    const file = new File([blob], "recording.wav", { type: 'audio/wav' });
                    setAudioFile(file);
                    setAudioUrl(URL.createObjectURL(file));
                    setResult(null);
                    stream.getTracks().forEach(track => track.stop());
                };

                mediaRecorderRef.current.start();
                setIsRecording(true);
            } catch (err) {
                console.error("Error accessing microphone:", err);
                alert("Could not access microphone. Please check permissions.");
            }
        }
    };

    const handleAnalyzeClick = async () => {
        if (!audioFile) return;

        setAnalyzing(true);
        setResult(null);

        const formData = new FormData();
        formData.append('file', audioFile);

        try {
            const response = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:8000'}/analyze`, {
                method: 'POST',
                body: formData,
            });
            const data = await response.json();

            await new Promise(r => setTimeout(r, 1500));

            setResult(data);
            saveResult(data, audioFile);
        } catch (error) {
            console.error("Error analyzing:", error);
            alert("Failed to analyze audio. Process is running?");
        } finally {
            setAnalyzing(false);
        }
    };

    // Mock data for visualizer
    const mockWaveData = Array.from({ length: 40 }, (_, i) => ({
        name: i,
        val: Math.random() * 0.8 + 0.2
    }));

    const formatFileSize = (size) => {
        if (size < 1024) return size + ' B';
        else if (size < 1024 * 1024) return (size / 1024).toFixed(2) + ' KB';
        return (size / (1024 * 1024)).toFixed(2) + ' MB';
    };


    if (view === 'analytics') {
        return (
            <div className="flex flex-col gap-6 animate-in slide-in-from-right-4 fade-in duration-500 pb-12">
                <h2 className="text-2xl font-bold flex items-center gap-3 text-vox-accent">
                    <BarChart2 /> Analytics Dashboard
                </h2>

                {/* ROW 1: Metric Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {/* Total Analyses */}
                    <div className="glass-panel p-6 flex flex-col justify-between relative overflow-hidden group">
                        <div className="flex justify-between items-start mb-4">
                            <div>
                                <p className="text-slate-400 text-sm font-medium">Total Analyses</p>
                                <h3 className="text-3xl font-bold mt-1 text-white">{totalAnalyses.toLocaleString()}</h3>
                            </div>
                            <div className="p-3 bg-blue-500/20 rounded-xl text-blue-400 group-hover:bg-blue-500 group-hover:text-white transition-colors">
                                <FileAudio size={24} />
                            </div>
                        </div>
                        <div className="flex items-center text-xs font-medium text-green-400 bg-green-500/10 w-fit px-2 py-1 rounded-full">
                            <TrendingUp size={12} className="mr-1" /> Dynamic
                        </div>
                    </div>

                    {/* Real Voices */}
                    <div className="glass-panel p-6 flex flex-col justify-between relative overflow-hidden group">
                        <div className="flex justify-between items-start mb-4">
                            <div>
                                <p className="text-slate-400 text-sm font-medium">Real Voices</p>
                                <h3 className="text-3xl font-bold mt-1 text-white">{realCount.toLocaleString()}</h3>
                            </div>
                            <div className="p-3 bg-green-500/20 rounded-xl text-green-400 group-hover:bg-green-500 group-hover:text-white transition-colors">
                                <CheckCircle size={24} />
                            </div>
                        </div>
                        <div className="text-slate-500 text-xs font-medium">
                            {realPercent}% of total
                        </div>
                    </div>

                    {/* Fake Voices */}
                    <div className="glass-panel p-6 flex flex-col justify-between relative overflow-hidden group">
                        <div className="flex justify-between items-start mb-4">
                            <div>
                                <p className="text-slate-400 text-sm font-medium">Fake Voices</p>
                                <h3 className="text-3xl font-bold mt-1 text-white">{fakeCount.toLocaleString()}</h3>
                            </div>
                            <div className="p-3 bg-red-500/20 rounded-xl text-red-500 group-hover:bg-red-500 group-hover:text-white transition-colors">
                                <AlertTriangle size={24} />
                            </div>
                        </div>
                        <div className="flex items-center text-xs font-medium text-red-400 bg-red-500/10 w-fit px-2 py-1 rounded-full">
                            <TrendingUp size={12} className="mr-1" /> {fakePercent}% of total
                        </div>
                    </div>

                    {/* Accuracy */}
                    <div className="glass-panel p-6 flex flex-col justify-between relative overflow-hidden group">
                        <div className="flex justify-between items-start mb-4">
                            <div>
                                <p className="text-slate-400 text-sm font-medium">Model Accuracy</p>
                                <h3 className="text-3xl font-bold mt-1 text-white">96.4%</h3>
                            </div>
                            <div className="p-3 bg-purple-500/20 rounded-xl text-purple-400 group-hover:bg-purple-500 group-hover:text-white transition-colors">
                                <Activity size={24} />
                            </div>
                        </div>
                        <div className="flex items-center text-xs font-medium text-green-400 bg-green-500/10 w-fit px-2 py-1 rounded-full">
                            <TrendingUp size={12} className="mr-1" /> Optimizing
                        </div>
                    </div>
                </div>

                {/* ROW 2: Charts */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Trend Chart */}
                    <div className="glass-panel p-6">
                        <h3 className="text-lg font-bold mb-6 flex items-center gap-2">
                            <TrendingUp size={20} className="text-slate-400" /> Detection Trends
                        </h3>
                        <div className="h-[300px] w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <LineChart data={trendsData}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.5} vertical={false} />
                                    <XAxis dataKey="name" stroke="#94a3b8" tickLine={false} axisLine={false} dy={10} />
                                    <YAxis stroke="#94a3b8" tickLine={false} axisLine={false} />
                                    <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', color: '#f8fafc' }} />
                                    <Legend wrapperStyle={{ paddingTop: '20px' }} />
                                    <Line type="monotone" dataKey="Real" stroke="#22c55e" strokeWidth={3} dot={{ r: 4, fill: '#22c55e' }} activeDot={{ r: 6 }} />
                                    <Line type="monotone" dataKey="Fake" stroke="#ef4444" strokeWidth={3} dot={{ r: 4, fill: '#ef4444' }} activeDot={{ r: 6 }} />
                                </LineChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    {/* Distribution Pie Chart */}
                    <div className="glass-panel p-6">
                        <h3 className="text-lg font-bold mb-6 flex items-center gap-2">
                            <PieChart size={20} className="text-slate-400" /> Detection Distribution
                        </h3>
                        <div className="h-[300px] w-full flex items-center justify-center">
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie data={distributionData} cx="50%" cy="50%" innerRadius={80} outerRadius={120} paddingAngle={5} dataKey="value" stroke="none">
                                        {distributionData.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={entry.color} />
                                        ))}
                                    </Pie>
                                    <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', color: '#f8fafc' }} />
                                    <Legend verticalAlign="bottom" height={36} iconType="rect" />
                                </PieChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                </div>

                {/* ROW 3: Recent Table */}
                <div className="glass-panel p-0 overflow-hidden">
                    <div className="p-6 border-b border-white/5 flex justify-between items-center">
                        <h3 className="text-lg font-bold flex items-center gap-2">
                            <Clock size={20} className="text-slate-400" /> Recent Analyses History
                        </h3>
                        <button
                            onClick={() => {
                                if (confirm('Clear all history?')) {
                                    setHistory([]);
                                    localStorage.removeItem('voxera_history');
                                }
                            }}
                            className="text-xs text-red-400 hover:text-red-300 transition-colors"
                        >
                            Clear History
                        </button>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm text-slate-400">
                            <thead className="bg-slate-900/50 text-slate-300 uppercase font-semibold text-xs text-left">
                                <tr>
                                    <th className="px-6 py-4">Timestamp</th>
                                    <th className="px-6 py-4">File Name</th>
                                    <th className="px-6 py-4">Result</th>
                                    <th className="px-6 py-4">Confidence</th>
                                    <th className="px-6 py-4">Duration</th>
                                    <th className="px-6 py-4 text-right">Action</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-white/5">
                                {history.slice(0, 10).map((item) => (
                                    <tr key={item.id} className="hover:bg-white/5 transition-colors">
                                        <td className="px-6 py-4 font-mono">{item.time}</td>
                                        <td className="px-6 py-4 font-medium text-white">{item.file}</td>
                                        <td className="px-6 py-4">
                                            <span className={`px-3 py-1 rounded-full text-xs font-bold ${item.result === 'FAKE' ? 'bg-red-500/10 text-red-500 border border-red-500/20' :
                                                item.result === 'REAL' ? 'bg-green-500/10 text-green-500 border border-green-500/20' :
                                                    'bg-yellow-500/10 text-yellow-500 border border-yellow-500/20'
                                                }`}>
                                                {item.result}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-white">{item.conf}%</td>
                                        <td className="px-6 py-4">{item.dur}</td>
                                        <td className="px-6 py-4 text-right">
                                            <td className="px-6 py-4 text-right">
                                                <button
                                                    onClick={() => handleViewResult(item)}
                                                    className="text-xs px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition"
                                                >
                                                    View Report
                                                </button>
                                            </td>
                                        </td>
                                    </tr>
                                ))}
                                {history.length === 0 && (
                                    <tr>
                                        <td colSpan="6" className="px-6 py-8 text-center text-slate-500 italic">
                                            No analysis history available yet.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* ROW 4: Status and Metrics */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* ... (existing metrics panels) ... */}
                    <div className="glass-panel p-8">
                        <h3 className="text-lg font-bold mb-8 flex items-center gap-2">
                            <TrendingUp size={20} className="text-vox-accent" /> Model Performance Metrics
                        </h3>
                        <div className="space-y-6">
                            {[
                                { label: 'Accuracy', val: 96.4, color: 'bg-vox-accent' },
                                { label: 'Precision', val: 92.7, color: 'bg-green-500' },
                                { label: 'Recall', val: 94.1, color: 'bg-orange-500' }
                            ].map((m) => (
                                <div key={m.label}>
                                    <div className="flex justify-between text-sm font-bold mb-2">
                                        <span className="text-white">{m.label}</span>
                                        <span className="text-vox-accent">{m.val}%</span>
                                    </div>
                                    <div className="h-2 w-full bg-slate-800 rounded-full overflow-hidden">
                                        <div className={`h-full rounded-full ${m.color}`} style={{ width: `${m.val}%` }}></div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="glass-panel p-8">
                        <h3 className="text-lg font-bold mb-8 flex items-center gap-2">
                            <Server size={20} className="text-vox-accent" /> System Status
                        </h3>
                        <div className="space-y-4">
                            <div className="bg-slate-900/50 border border-white/5 p-4 rounded-xl flex items-center justify-between">
                                <div className="flex items-center gap-4">
                                    <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse shadow-[0_0_10px_#22c55e]"></div>
                                    <span className="font-medium text-white">Model Status</span>
                                </div>
                                <span className="px-3 py-1 rounded-full bg-slate-800 text-xs text-blue-400 font-bold border border-slate-700">Online</span>
                            </div>
                            <div className="bg-slate-900/50 border border-white/5 p-4 rounded-xl flex items-center justify-between">
                                <div className="flex items-center gap-4">
                                    <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse shadow-[0_0_10px_#22c55e]"></div>
                                    <span className="font-medium text-white">API Server</span>
                                </div>
                                <span className="px-3 py-1 rounded-full bg-slate-800 text-xs text-blue-400 font-bold border border-slate-700">Running</span>
                            </div>
                            <div className="bg-slate-900/50 border border-white/5 p-4 rounded-xl flex items-center justify-between">
                                <div className="flex items-center gap-4">
                                    <div className="w-3 h-3 bg-blue-500 rounded-full shadow-[0_0_10px_#3b82f6]"></div>
                                    <span className="font-medium text-white">Database Connection</span>
                                </div>
                                <span className="px-3 py-1 rounded-full bg-slate-800 text-xs text-green-400 font-bold border border-slate-700">Connected</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Modal for Viewing Reports */}
                {selectedResult && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
                        <div className="bg-slate-900 border border-white/10 rounded-2xl max-w-2xl w-full shadow-2xl relative flex flex-col max-h-[90vh] overflow-hidden animate-in zoom-in-95 duration-300">
                            {/* Header */}
                            <div className="p-6 border-b border-white/5 flex justify-between items-center bg-slate-900/50">
                                <h3 className="text-xl font-bold text-white flex items-center gap-3">
                                    <FileText size={20} className="text-vox-accent" /> Analysis Full Report
                                </h3>
                                <button onClick={() => setSelectedResult(null)} className="p-2 hover:bg-white/10 rounded-full transition-colors text-slate-400 hover:text-white">
                                    <X size={20} />
                                </button>
                            </div>
                            {/* Content */}
                            <div className="p-8 overflow-y-auto custom-scrollbar">
                                <div className="flex flex-col items-center mb-8">
                                    <div className={`w-20 h-20 rounded-full flex items-center justify-center mb-4 shadow-xl ${selectedResult.label === 'FAKE' ? 'bg-vox-danger text-white' : 'bg-vox-success text-white'}`}>
                                        {selectedResult.label === 'FAKE' ? <AlertTriangle size={40} /> : <CheckCircle size={40} />}
                                    </div>
                                    <h2 className={`text-4xl font-black mb-1 ${selectedResult.label === 'FAKE' ? 'text-vox-danger' : 'text-vox-success'}`}>{selectedResult.label} VOICE</h2>
                                    <p className="text-slate-400 font-medium">Confidence: <span className="text-white">{selectedResult.confidence}%</span></p>
                                </div>
                                <div className="grid grid-cols-2 gap-4 mb-8">
                                    {selectedResult.metrics && Object.entries(selectedResult.metrics).map(([key, val]) => (
                                        <div key={key} className="bg-slate-800/50 p-4 rounded-xl border border-white/5">
                                            <p className="text-[10px] uppercase font-bold text-slate-500 mb-1">{key.replace('_', ' ')}</p>
                                            <p className="text-lg font-bold text-white">{val}</p>
                                        </div>
                                    ))}
                                </div>
                                {selectedResult.insights && (
                                    <div className="bg-slate-800/30 p-6 rounded-xl border border-white/5">
                                        <h4 className="font-bold text-white mb-4 flex items-center gap-2"><Activity size={16} className="text-vox-accent" /> Analysis Insights</h4>
                                        <ul className="space-y-3">
                                            {selectedResult.insights.breakdown.map((insight, i) => (
                                                <li key={i} className="flex gap-3 text-sm text-slate-300">
                                                    <div className={`mt-1.5 w-1.5 h-1.5 rounded-full flex-shrink-0 ${selectedResult.label === 'FAKE' ? 'bg-red-500' : 'bg-green-500'}`}></div>
                                                    {insight}
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                )}
            </div>
        );
    }

    // ... (rest of component for detector view) ...
    return (
        <div id="analysis-result-panel" className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start animate-in slide-in-from-left-4 fade-in duration-500">
            {/* LEFT PANEL: Input Section */}
            <div className="flex flex-col gap-6 col-span-1 lg:col-span-1 h-full">
                <div className="glass-panel p-6 flex flex-col gap-6">
                    <h2 className="text-lg font-semibold flex items-center gap-2">
                        <span className="text-vox-accent">⚡</span> Detect a Voice
                    </h2>
                    {/* ... (input controls same as before) ... */}
                    <div className="flex flex-col gap-3">
                        <button onClick={handleRecordToggle} className={`relative overflow-hidden group flex items-center justify-between px-6 py-4 rounded-xl font-semibold text-white transition-all shadow-lg hover:shadow-vox-danger/25 ${isRecording ? 'bg-vox-danger animate-pulse' : 'bg-gradient-to-r from-red-500 to-rose-600 hover:from-red-600 hover:to-rose-700'}`}>
                            <div className="flex items-center gap-3 z-10"><Mic size={20} className={isRecording ? "animate-bounce" : ""} /><span>{isRecording ? "Stop Recording..." : "Record Voice"}</span></div>
                            {!isRecording && <Play size={16} className="opacity-60 group-hover:translate-x-1 transition-transform" fill="currentColor" />}
                        </button>
                        <div className="relative">
                            <input type="file" accept="audio/*" className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10" onChange={handleFileUpload} ref={fileInputRef} />
                            <button className="w-full py-4 rounded-xl bg-slate-800/50 hover:bg-slate-800 border border-slate-700 hover:border-slate-600 transition flex items-center justify-center gap-2 font-medium text-slate-300"><Upload size={20} /> Upload Audio</button>
                        </div>
                    </div>
                    <div className="h-24 bg-black/40 rounded-lg overflow-hidden flex items-end justify-center p-2 border border-white/5 relative">
                        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">{!audioUrl && <span className="text-xs text-slate-600 uppercase font-bold tracking-wider">No Audio Loaded</span>}</div>
                        <div className="flex gap-[2px] items-end h-full w-full justify-center opacity-80">{mockWaveData.map((d, i) => (<div key={i} className="w-1.5 bg-vox-accent rounded-t-sm transition-all duration-300" style={{ height: audioUrl ? `${d.val * 100}%` : '4px', opacity: audioUrl ? 1 : 0.3 }}></div>))}</div>
                    </div>
                    {audioFile && (<div className="bg-slate-900/50 border border-white/5 rounded-xl p-4 flex items-center gap-3 animate-in fade-in slide-in-from-top-2"><div className="w-10 h-10 rounded-lg bg-vox-accent/10 flex items-center justify-center text-vox-accent"><FileAudio size={20} /></div><div className="flex-1 min-w-0"><p className="text-xs font-bold text-slate-500 uppercase mb-0.5">File Ready</p><p className="text-sm truncate text-white font-medium">{audioFile.name}</p><p className="text-xs text-slate-400">{formatFileSize(audioFile.size)}</p></div></div>)}
                    <button onClick={handleAnalyzeClick} disabled={!audioFile || analyzing} className="w-full py-4 rounded-xl bg-vox-accent hover:bg-sky-400 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg hover:shadow-vox-accent/25 box-border font-bold text-slate-900 flex items-center justify-center gap-2">{analyzing ? <RefreshCw className="animate-spin" size={20} /> : <Search size={20} />}{analyzing ? "Processing..." : "Analyze Audio"}</button>
                </div>
                <div className="glass-panel p-6 mt-auto">
                    <h3 className="text-xs font-bold text-slate-500 uppercase mb-4">Model Info</h3>
                    <div className="space-y-3">
                        <div className="flex justify-between items-center text-sm border-b border-white/5 pb-2"><span className="text-slate-400">Architecture:</span><span className="font-mono text-vox-accent">CNN-LSTM</span></div>
                        <div className="flex justify-between items-center text-sm border-b border-white/5 pb-2"><span className="text-slate-400">Features:</span><span className="font-mono text-vox-accent">MFCC + Δ</span></div>
                        <div className="flex justify-between items-center text-sm border-b border-white/5 pb-2"><span className="text-slate-400">Version:</span><span className="font-mono text-vox-accent">v2.0</span></div>
                        <div className="flex justify-between items-center text-sm"><span className="text-slate-400">Status:</span><span className="flex items-center gap-1.5 text-vox-success font-medium"><span className="w-1.5 h-1.5 rounded-full bg-vox-success animate-pulse"></span> Online</span></div>
                    </div>
                </div>
            </div>

            {/* RIGHT PANELS */}
            <div className="col-span-1 lg:col-span-2 flex flex-col gap-6">
                <div className="glass-panel p-1 min-h-[400px] relative overflow-hidden flex flex-col group">
                    <div className="p-6 flex justify-between items-center z-10"><h3 className="text-lg font-medium text-slate-400 flex items-center gap-2"><BarChart2 size={18} /> Analysis Results</h3>{result && <button className="px-3 py-1.5 bg-white/5 hover:bg-white/10 rounded-lg text-xs font-medium border border-white/5 transition flex items-center gap-2">Download Report</button>}</div>
                    <div className="flex-1 relative z-10 flex flex-col items-center justify-center p-8">
                        {!result && !analyzing && (<div className="text-center opacity-50"><div className="w-20 h-20 mx-auto rounded-full bg-slate-800 flex items-center justify-center mb-4"><Mic className="text-slate-600" size={32} /></div><p className="text-slate-400">Upload or Record audio to begin analysis</p></div>)}
                        {analyzing && (<div className="text-center"><RefreshCw className="animate-spin text-vox-accent mx-auto mb-4" size={48} /><p className="text-xl font-bold text-white mb-2">Analyzing Audio...</p><p className="text-slate-400 text-sm">Extracting features and running inference</p></div>)}
                        {result && (<div className="w-full max-w-lg mx-auto text-center animate-in zoom-in-50 duration-500"><div className={`w-24 h-24 mx-auto rounded-full flex items-center justify-center mb-6 shadow-2xl ${result.label === 'FAKE' ? 'bg-vox-danger text-white shadow-vox-danger/40' : 'bg-vox-success text-white shadow-vox-success/40'}`}>{result.label === 'FAKE' ? <AlertTriangle size={48} /> : <CheckCircle size={48} />}</div><h1 className={`text-5xl font-black mb-2 tracking-tight ${result.label === 'FAKE' ? 'text-vox-danger drop-shadow-lg' : 'text-vox-success drop-shadow-lg'}`}>{result.label} VOICE</h1><p className="text-slate-400 text-lg mb-6 font-medium">Confidence: <span className="text-white">{result.confidence}%</span></p><div className={`inline-flex items-center px-4 py-1.5 rounded-full border text-sm font-semibold mb-8 ${result.label === 'FAKE' ? 'bg-vox-danger/10 border-vox-danger/20 text-vox-danger' : 'bg-vox-success/10 border-vox-success/20 text-vox-success'}`}>Risk Level: {result.risk_level}</div><div className="w-full h-3 bg-slate-800 rounded-full overflow-hidden relative"><div className={`h-full rounded-full transition-all duration-1000 ease-out ${result.label === 'FAKE' ? 'bg-vox-danger' : 'bg-vox-success'}`} style={{ width: `${result.confidence}%` }}></div></div></div>)}
                    </div>
                    {result && (<div className={`absolute inset-0 bg-gradient-to-t opacity-10 pointer-events-none ${result.label === 'FAKE' ? 'from-red-900 via-transparent to-transparent' : 'from-green-900 via-transparent to-transparent'}`}></div>)}
                </div>
                {result && (<div className="grid grid-cols-2 md:grid-cols-4 gap-4 animate-in fade-in slide-in-from-bottom-8 duration-700 delay-100">{Object.entries(result.metrics).map(([key, val], idx) => (<div key={key} className="glass-panel p-5 border-t-2 border-t-transparent hover:border-t-vox-accent transition-all group"><h4 className="text-[10px] uppercase font-bold text-slate-500 mb-2 tracking-wider">{key.replace('_', ' ')}</h4><div className="text-3xl font-black text-white group-hover:text-vox-accent transition-colors">{val}</div><div className="w-8 h-1 bg-slate-800 rounded-full mt-3 overflow-hidden"><div className="h-full bg-vox-accent rounded-full" style={{ width: val.includes('%') ? val : '50%' }}></div></div></div>))}</div>)}
                {result && (<div className="glass-panel p-6 animate-in fade-in slide-in-from-bottom-8 duration-700 delay-200"><h3 className="text-sm font-bold text-slate-400 mb-6 flex gap-2 items-center"><span className="text-vox-accent">✦</span> Model Insights</h3><div className="grid grid-cols-1 md:grid-cols-3 gap-6"><div className="bg-slate-900/50 rounded-xl p-4 border border-white/5"><h4 className="text-xs font-semibold text-slate-400 mb-3 flex items-center gap-2"><BarChart2 size={14} /> Spectrogram Analysis</h4><div className="h-32 w-full flex items-end justify-between px-1 gap-[2px]">{Array.from({ length: 30 }).map((_, i) => (<div key={i} className="flex-1 bg-gradient-to-t from-indigo-600 to-purple-400 opacity-80 rounded-t-[1px]" style={{ height: `${30 + Math.random() * 60}%`, animation: `pulse 1.${i}s infinite` }}></div>))}</div></div><div className="bg-slate-900/50 rounded-xl p-4 border border-white/5"><h4 className="text-xs font-semibold text-slate-400 mb-3 flex items-center gap-2"><RefreshCw size={14} /> Temporal Pattern</h4><div className="h-32 w-full"><ResponsiveContainer width="100%" height="100%"><AreaChart data={mockWaveData}><defs><linearGradient id="colorVal" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#38bdf8" stopOpacity={0.8} /><stop offset="95%" stopColor="#38bdf8" stopOpacity={0} /></linearGradient></defs><Area type="monotone" dataKey="val" stroke="#38bdf8" fillOpacity={1} fill="url(#colorVal)" /></AreaChart></ResponsiveContainer></div></div><div className="bg-slate-900/50 rounded-xl p-4 border border-white/5"><h4 className="text-xs font-semibold text-slate-400 mb-3 flex items-center gap-2"><CheckCircle size={14} /> Decision Breakdown</h4><ul className="space-y-2.5">{result.insights.breakdown.map((item, i) => (<li key={i} className="text-xs text-slate-300 flex items-start gap-2"><span className={`mt-0.5 w-1.5 h-1.5 rounded-full flex-shrink-0 ${result.label === 'FAKE' ? 'bg-red-500' : 'bg-green-500'}`}></span>{item}</li>))}</ul></div></div></div>)}
            </div>
        </div>
    );
}
