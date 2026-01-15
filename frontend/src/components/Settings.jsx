import { useState } from 'react';
import { useTheme } from '../contexts/ThemeContext';
import { Settings as SettingsIcon, Palette, Globe, Zap, Bell, Shield, Info, ChevronRight } from 'lucide-react';

export default function Settings() {
    const { theme, setDarkTheme, setLightTheme } = useTheme();
    const [activeSection, setActiveSection] = useState('general');
    const [autoAnalyze, setAutoAnalyze] = useState(true);
    const [showAnimations, setShowAnimations] = useState(true);
    const [language, setLanguage] = useState('English');

    const sections = [
        { id: 'general', name: 'General', icon: SettingsIcon },
        { id: 'model', name: 'Model Configuration', icon: Zap },
        { id: 'audio', name: 'Audio Settings', icon: Palette },
        { id: 'notifications', name: 'Notifications', icon: Bell },
        { id: 'privacy', name: 'Privacy & Security', icon: Shield },
        { id: 'about', name: 'About', icon: Info },
    ];

    const handleThemeChange = (e) => {
        const selectedTheme = e.target.value;
        if (selectedTheme === 'dark') {
            setDarkTheme();
        } else {
            setLightTheme();
        }
    };

    return (
        <div className="flex flex-col gap-6 animate-in slide-in-from-right-4 fade-in duration-500 pb-12">
            <div className="flex items-center gap-3 mb-2">
                <SettingsIcon className="text-vox-accent" size={28} />
                <h2 className="text-3xl font-bold text-vox-accent">Settings</h2>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                {/* Sidebar Navigation */}
                <div className="lg:col-span-1">
                    <div className="glass-panel p-4 space-y-2">
                        {sections.map((section) => {
                            const Icon = section.icon;
                            return (
                                <button
                                    key={section.id}
                                    onClick={() => setActiveSection(section.id)}
                                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all text-left ${activeSection === section.id
                                            ? 'bg-vox-accent/10 border border-vox-accent/20 text-vox-accent'
                                            : 'hover:bg-white/5 text-slate-300 hover:text-white'
                                        }`}
                                >
                                    <Icon size={18} />
                                    <span className="font-medium text-sm">{section.name}</span>
                                    {activeSection === section.id && <ChevronRight size={16} className="ml-auto" />}
                                </button>
                            );
                        })}
                    </div>
                </div>

                {/* Main Content Area */}
                <div className="lg:col-span-3">
                    <div className="glass-panel p-8">
                        {/* General Settings */}
                        {activeSection === 'general' && (
                            <div className="space-y-8">
                                <div className="flex items-center gap-3 mb-6">
                                    <SettingsIcon className="text-vox-accent" size={24} />
                                    <h3 className="text-2xl font-bold">General Settings</h3>
                                </div>

                                {/* Theme Selector */}
                                <div className="space-y-3">
                                    <label className="block">
                                        <span className="text-sm font-semibold text-white mb-2 block">Theme</span>
                                        <p className="text-xs text-slate-400 mb-3">Choose your preferred color theme</p>
                                    </label>
                                    <select
                                        value={theme === 'dark' ? 'dark' : 'light'}
                                        onChange={handleThemeChange}
                                        className="w-full px-4 py-3 rounded-lg bg-slate-900/50 border border-white/10 text-white focus:border-vox-accent focus:outline-none focus:ring-2 focus:ring-vox-accent/20 transition"
                                    >
                                        <option value="dark">Dark Mode</option>
                                        <option value="light">Light Mode</option>
                                    </select>
                                </div>

                                {/* Language Selector */}
                                <div className="space-y-3">
                                    <label className="block">
                                        <span className="text-sm font-semibold text-white mb-2 block">Language</span>
                                        <p className="text-xs text-slate-400 mb-3">Select interface language</p>
                                    </label>
                                    <select
                                        value={language}
                                        onChange={(e) => setLanguage(e.target.value)}
                                        className="w-full px-4 py-3 rounded-lg bg-slate-900/50 border border-white/10 text-white focus:border-vox-accent focus:outline-none focus:ring-2 focus:ring-vox-accent/20 transition"
                                    >
                                        <option value="English">English</option>
                                        <option value="Spanish">Spanish</option>
                                        <option value="French">French</option>
                                        <option value="German">German</option>
                                    </select>
                                </div>

                                {/* Auto-Analyze Toggle */}
                                <div className="flex items-center justify-between py-4 border-b border-white/5">
                                    <div>
                                        <h4 className="text-sm font-semibold text-white mb-1">Auto-Analyze</h4>
                                        <p className="text-xs text-slate-400">Automatically analyze after recording/upload</p>
                                    </div>
                                    <button
                                        onClick={() => setAutoAnalyze(!autoAnalyze)}
                                        className={`relative w-14 h-7 rounded-full transition-colors ${autoAnalyze ? 'bg-vox-accent' : 'bg-slate-700'
                                            }`}
                                    >
                                        <div
                                            className={`absolute top-1 left-1 w-5 h-5 bg-white rounded-full transition-transform ${autoAnalyze ? 'translate-x-7' : 'translate-x-0'
                                                }`}
                                        />
                                    </button>
                                </div>

                                {/* Show Animations Toggle */}
                                <div className="flex items-center justify-between py-4">
                                    <div>
                                        <h4 className="text-sm font-semibold text-white mb-1">Show Animations</h4>
                                        <p className="text-xs text-slate-400">Enable visual effects and animations</p>
                                    </div>
                                    <button
                                        onClick={() => setShowAnimations(!showAnimations)}
                                        className={`relative w-14 h-7 rounded-full transition-colors ${showAnimations ? 'bg-vox-accent' : 'bg-slate-700'
                                            }`}
                                    >
                                        <div
                                            className={`absolute top-1 left-1 w-5 h-5 bg-white rounded-full transition-transform ${showAnimations ? 'translate-x-7' : 'translate-x-0'
                                                }`}
                                        />
                                    </button>
                                </div>
                            </div>
                        )}

                        {/* Model Configuration */}
                        {activeSection === 'model' && (
                            <div className="space-y-6">
                                <div className="flex items-center gap-3 mb-6">
                                    <Zap className="text-vox-accent" size={24} />
                                    <h3 className="text-2xl font-bold">Model Configuration</h3>
                                </div>
                                <div className="bg-slate-900/50 border border-white/5 rounded-xl p-6">
                                    <h4 className="text-sm font-semibold text-white mb-4">Current Model</h4>
                                    <div className="space-y-3 text-sm">
                                        <div className="flex justify-between">
                                            <span className="text-slate-400">Architecture:</span>
                                            <span className="text-white font-mono">CNN-LSTM v2.0</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-slate-400">Features:</span>
                                            <span className="text-white font-mono">MFCC + Spectral + Pitch</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-slate-400">Accuracy:</span>
                                            <span className="text-vox-success font-semibold">96.4%</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-slate-400">Status:</span>
                                            <span className="flex items-center gap-2 text-vox-success">
                                                <span className="w-2 h-2 bg-vox-success rounded-full animate-pulse"></span>
                                                Online
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Audio Settings */}
                        {activeSection === 'audio' && (
                            <div className="space-y-6">
                                <div className="flex items-center gap-3 mb-6">
                                    <Palette className="text-vox-accent" size={24} />
                                    <h3 className="text-2xl font-bold">Audio Settings</h3>
                                </div>
                                <p className="text-slate-400">Audio configuration options will be available here.</p>
                            </div>
                        )}

                        {/* Notifications */}
                        {activeSection === 'notifications' && (
                            <div className="space-y-6">
                                <div className="flex items-center gap-3 mb-6">
                                    <Bell className="text-vox-accent" size={24} />
                                    <h3 className="text-2xl font-bold">Notifications</h3>
                                </div>
                                <p className="text-slate-400">Notification preferences will be available here.</p>
                            </div>
                        )}

                        {/* Privacy & Security */}
                        {activeSection === 'privacy' && (
                            <div className="space-y-6">
                                <div className="flex items-center gap-3 mb-6">
                                    <Shield className="text-vox-accent" size={24} />
                                    <h3 className="text-2xl font-bold">Privacy & Security</h3>
                                </div>
                                <p className="text-slate-400">Privacy and security settings will be available here.</p>
                            </div>
                        )}

                        {/* About */}
                        {activeSection === 'about' && (
                            <div className="space-y-6">
                                <div className="flex items-center gap-3 mb-6">
                                    <Info className="text-vox-accent" size={24} />
                                    <h3 className="text-2xl font-bold">About</h3>
                                </div>
                                <div className="space-y-4">
                                    <div>
                                        <h4 className="text-lg font-semibold text-white mb-2">VoxVeri</h4>
                                        <p className="text-slate-400 text-sm">AI-Powered Deepfake Voice Detection System</p>
                                    </div>
                                    <div className="bg-slate-900/50 border border-white/5 rounded-xl p-6 space-y-3">
                                        <div className="flex justify-between text-sm">
                                            <span className="text-slate-400">Version:</span>
                                            <span className="text-white font-mono">2.0.0</span>
                                        </div>
                                        <div className="flex justify-between text-sm">
                                            <span className="text-slate-400">Build:</span>
                                            <span className="text-white font-mono">2026.01.10</span>
                                        </div>
                                        <div className="flex justify-between text-sm">
                                            <span className="text-slate-400">License:</span>
                                            <span className="text-white">MIT</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
