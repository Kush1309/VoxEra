import { useNavigate } from 'react-router-dom';
import { Mic, Shield, BarChart2, Zap, CheckCircle, ArrowRight, Play, Activity } from 'lucide-react';
import { motion } from 'framer-motion';

export default function Home() {
    const navigate = useNavigate();

    const features = [
        {
            icon: Shield,
            title: "Advanced Detection",
            description: "CNN-LSTM architecture analyzes MFCC features and spectral patterns for accurate deepfake detection"
        },
        {
            icon: Zap,
            title: "Real-time Analysis",
            description: "Upload or record audio and get instant results with detailed confidence scores and insights"
        },
        {
            icon: BarChart2,
            title: "Visual Analytics",
            description: "Interactive dashboard with charts, metrics, and comprehensive analysis breakdown"
        },
        {
            icon: Activity,
            title: "Multi-factor Analysis",
            description: "Examines pitch variance, spectral centroid, zero-crossing rate, and voice texture patterns"
        }
    ];

    const stats = [
        { label: "Accuracy", value: "96.4%" },
        { label: "Precision", value: "94.2%" },
        { label: "Recall", value: "95.8%" },
        { label: "F1 Score", value: "95.0%" }
    ];

    return (
        <div className="min-h-screen flex flex-col">
            {/* Hero Section */}
            <section className="flex-1 flex flex-col items-center justify-center text-center px-6 py-20 relative overflow-hidden">
                {/* Background gradient */}
                <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 via-cyan-500/5 to-transparent pointer-events-none"></div>

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6 }}
                    className="relative z-10 max-w-4xl"
                >
                    {/* Badge */}
                    <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-vox-accent/10 border border-vox-accent/20 text-vox-accent text-sm font-medium mb-6 backdrop-blur-sm">
                        <span className="w-2 h-2 rounded-full bg-vox-accent animate-pulse"></span>
                        Powered by CNN-LSTM Architecture
                    </div>

                    {/* Main Heading */}
                    <h1 className="text-6xl md:text-7xl font-black mb-6 leading-tight">
                        <span className="bg-clip-text text-transparent bg-gradient-to-r from-blue-400 via-cyan-300 to-blue-500">
                            VoxEra
                        </span>
                    </h1>

                    <p className="text-3xl md:text-4xl font-bold text-white mb-4">
                        Voice Detection for the New Era
                    </p>

                    <p className="text-xl text-slate-400 mb-12 max-w-2xl mx-auto leading-relaxed">
                        Advanced AI-powered deepfake voice detection using cutting-edge deep learning.
                        Analyze audio in real-time with unprecedented accuracy.
                    </p>

                    {/* CTA Buttons */}
                    <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
                        <button
                            onClick={() => navigate('/detector')}
                            className="group px-8 py-4 rounded-xl bg-vox-accent hover:bg-sky-400 transition-all shadow-lg hover:shadow-vox-accent/25 font-bold text-slate-900 flex items-center gap-3 text-lg"
                        >
                            <Mic size={24} />
                            Start Detection
                            <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
                        </button>

                        <button
                            onClick={() => navigate('/analytics')}
                            className="px-8 py-4 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 hover:border-vox-accent/50 transition-all font-semibold text-white flex items-center gap-3 text-lg backdrop-blur-sm"
                        >
                            <BarChart2 size={24} />
                            View Analytics
                        </button>
                    </div>
                </motion.div>

                {/* Stats Row */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, delay: 0.2 }}
                    className="mt-20 grid grid-cols-2 md:grid-cols-4 gap-6 max-w-4xl w-full relative z-10"
                >
                    {stats.map((stat, idx) => (
                        <div key={idx} className="glass-panel p-6 text-center">
                            <div className="text-3xl font-black text-vox-accent mb-1">{stat.value}</div>
                            <div className="text-sm text-slate-400 font-medium">{stat.label}</div>
                        </div>
                    ))}
                </motion.div>
            </section>

            {/* Features Section */}
            <section className="px-6 py-20 max-w-7xl mx-auto w-full">
                <motion.div
                    initial={{ opacity: 0 }}
                    whileInView={{ opacity: 1 }}
                    transition={{ duration: 0.6 }}
                    viewport={{ once: true }}
                    className="text-center mb-16"
                >
                    <h2 className="text-4xl font-bold text-white mb-4">
                        Powerful Features
                    </h2>
                    <p className="text-lg text-slate-400 max-w-2xl mx-auto">
                        Built with state-of-the-art technology to provide the most accurate deepfake detection
                    </p>
                </motion.div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {features.map((feature, idx) => (
                        <motion.div
                            key={idx}
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.5, delay: idx * 0.1 }}
                            viewport={{ once: true }}
                            className="glass-panel p-6 hover:border-vox-accent/30 transition-all group cursor-pointer"
                        >
                            <div className="w-12 h-12 rounded-xl bg-vox-accent/10 flex items-center justify-center text-vox-accent mb-4 group-hover:bg-vox-accent group-hover:text-white transition-all">
                                <feature.icon size={24} />
                            </div>
                            <h3 className="text-lg font-bold text-white mb-2">{feature.title}</h3>
                            <p className="text-sm text-slate-400 leading-relaxed">{feature.description}</p>
                        </motion.div>
                    ))}
                </div>
            </section>

            {/* How It Works Section */}
            <section className="px-6 py-20 max-w-5xl mx-auto w-full">
                <motion.div
                    initial={{ opacity: 0 }}
                    whileInView={{ opacity: 1 }}
                    transition={{ duration: 0.6 }}
                    viewport={{ once: true }}
                    className="text-center mb-16"
                >
                    <h2 className="text-4xl font-bold text-white mb-4">
                        How It Works
                    </h2>
                    <p className="text-lg text-slate-400">
                        Simple, fast, and accurate detection in three steps
                    </p>
                </motion.div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    {[
                        { step: "01", title: "Upload or Record", desc: "Provide an audio file or record directly in your browser" },
                        { step: "02", title: "AI Analysis", desc: "Our CNN-LSTM model analyzes MFCC features and spectral patterns" },
                        { step: "03", title: "Get Results", desc: "Receive detailed results with confidence scores and insights" }
                    ].map((item, idx) => (
                        <motion.div
                            key={idx}
                            initial={{ opacity: 0, x: -20 }}
                            whileInView={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.5, delay: idx * 0.15 }}
                            viewport={{ once: true }}
                            className="relative"
                        >
                            <div className="glass-panel p-8 relative overflow-hidden group">
                                <div className="text-6xl font-black text-vox-accent/20 mb-4 group-hover:text-vox-accent/30 transition-colors">
                                    {item.step}
                                </div>
                                <h3 className="text-xl font-bold text-white mb-3">{item.title}</h3>
                                <p className="text-slate-400 leading-relaxed">{item.desc}</p>

                                {/* Connector line */}
                                {idx < 2 && (
                                    <div className="hidden md:block absolute top-1/2 -right-4 w-8 h-0.5 bg-gradient-to-r from-vox-accent/50 to-transparent"></div>
                                )}
                            </div>
                        </motion.div>
                    ))}
                </div>
            </section>

            {/* CTA Section */}
            <section className="px-6 py-20 max-w-4xl mx-auto w-full text-center">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6 }}
                    viewport={{ once: true }}
                    className="glass-panel p-12 relative overflow-hidden"
                >
                    <div className="absolute inset-0 bg-gradient-to-br from-vox-accent/10 to-transparent pointer-events-none"></div>

                    <div className="relative z-10">
                        <h2 className="text-4xl font-bold text-white mb-4">
                            Ready to Detect Deepfakes?
                        </h2>
                        <p className="text-lg text-slate-400 mb-8 max-w-2xl mx-auto">
                            Start analyzing audio files now with our advanced AI-powered detection system
                        </p>

                        <button
                            onClick={() => navigate('/detector')}
                            className="group px-10 py-5 rounded-xl bg-vox-accent hover:bg-sky-400 transition-all shadow-lg hover:shadow-vox-accent/25 font-bold text-slate-900 inline-flex items-center gap-3 text-lg"
                        >
                            <Play size={24} fill="currentColor" />
                            Get Started Now
                            <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
                        </button>
                    </div>
                </motion.div>
            </section>
        </div>
    );
}
