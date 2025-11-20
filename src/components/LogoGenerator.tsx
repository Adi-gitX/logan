'use client';

import React, { useState, useEffect } from 'react';
import { Upload, Loader2, Download, CheckCircle, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

type Step = 'input' | 'processing' | 'completed' | 'failed';

export default function LogoGenerator() {
    const [step, setStep] = useState<Step>('input');
    const [description, setDescription] = useState('');
    const [style, setStyle] = useState('modern');
    const [jobId, setJobId] = useState<string | null>(null);
    const [progress, setProgress] = useState(0);
    const [result, setResult] = useState<any>(null);
    const [error, setError] = useState('');

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setStep('processing');
        setProgress(0);
        setError('');

        try {
            const res = await fetch('/api/v1/generate', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    brandDescription: description,
                    stylePreset: style
                }),
            });

            if (!res.ok) throw new Error('Failed to start generation');

            const data = await res.json();
            setJobId(data.jobId);
        } catch (err: any) {
            setStep('failed');
            setError(err.message);
        }
    };

    useEffect(() => {
        if (step === 'processing' && jobId) {
            const interval = setInterval(async () => {
                try {
                    const res = await fetch(`/api/v1/job/${jobId}`);
                    const data = await res.json();

                    if (data.status === 'completed') {
                        setResult(data.result);
                        setStep('completed');
                        clearInterval(interval);
                    } else if (data.status === 'failed') {
                        setError(data.error || 'Generation failed');
                        setStep('failed');
                        clearInterval(interval);
                    } else {
                        setProgress(data.progress);
                    }
                } catch (err) {
                    console.error('Polling error:', err);
                }
            }, 1000);

            return () => clearInterval(interval);
        }
    }, [step, jobId]);

    return (
        <div className="min-h-screen bg-neutral-950 text-white flex flex-col items-center justify-center p-4 font-sans">
            <div className="w-full max-w-2xl bg-neutral-900 rounded-2xl border border-neutral-800 shadow-2xl overflow-hidden">

                {/* Header */}
                <div className="p-8 border-b border-neutral-800 bg-neutral-900/50 backdrop-blur">
                    <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">
                        Private Modern Logo Generator
                    </h1>
                    <p className="text-neutral-400 mt-2">Create professional, dark-first brand kits in seconds.</p>
                </div>

                {/* Content */}
                <div className="p-8">
                    <AnimatePresence mode="wait">

                        {step === 'input' && (
                            <motion.form
                                key="input"
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -20 }}
                                onSubmit={handleSubmit}
                                className="space-y-6"
                            >
                                <div>
                                    <label className="block text-sm font-medium text-neutral-300 mb-2">Brand Description</label>
                                    <textarea
                                        value={description}
                                        onChange={(e) => setDescription(e.target.value)}
                                        placeholder="e.g., A futuristic tech company specializing in AI security..."
                                        className="w-full h-32 bg-neutral-950 border border-neutral-800 rounded-xl p-4 text-neutral-200 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all resize-none"
                                        required
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-neutral-300 mb-2">Style Preset</label>
                                    <div className="grid grid-cols-2 gap-4">
                                        {['modern', 'minimal', 'premium', 'dark-first'].map((s) => (
                                            <button
                                                key={s}
                                                type="button"
                                                onClick={() => setStyle(s)}
                                                className={`p-4 rounded-xl border text-left transition-all ${style === s
                                                        ? 'bg-blue-500/10 border-blue-500 text-blue-400'
                                                        : 'bg-neutral-950 border-neutral-800 text-neutral-400 hover:border-neutral-700'
                                                    }`}
                                            >
                                                <span className="capitalize font-medium">{s}</span>
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                <button
                                    type="submit"
                                    className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-4 rounded-xl transition-all transform hover:scale-[1.02] active:scale-[0.98] shadow-lg shadow-blue-900/20"
                                >
                                    Generate Brand Kit
                                </button>
                            </motion.form>
                        )}

                        {step === 'processing' && (
                            <motion.div
                                key="processing"
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 1.1 }}
                                className="text-center py-12"
                            >
                                <div className="relative w-24 h-24 mx-auto mb-8">
                                    <div className="absolute inset-0 border-4 border-neutral-800 rounded-full"></div>
                                    <div
                                        className="absolute inset-0 border-4 border-blue-500 rounded-full border-t-transparent animate-spin"
                                    ></div>
                                    <div className="absolute inset-0 flex items-center justify-center font-bold text-blue-500">
                                        {progress}%
                                    </div>
                                </div>
                                <h3 className="text-xl font-semibold text-white mb-2">Generating your brand...</h3>
                                <p className="text-neutral-400">This usually takes about 30-60 seconds.</p>

                                <div className="mt-8 max-w-xs mx-auto bg-neutral-800 rounded-full h-2 overflow-hidden">
                                    <div
                                        className="h-full bg-blue-500 transition-all duration-500 ease-out"
                                        style={{ width: `${progress}%` }}
                                    ></div>
                                </div>
                            </motion.div>
                        )}

                        {step === 'completed' && result && (
                            <motion.div
                                key="completed"
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="text-center py-8"
                            >
                                <div className="w-20 h-20 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-6 text-green-500">
                                    <CheckCircle size={40} />
                                </div>
                                <h2 className="text-2xl font-bold text-white mb-4">Brand Kit Ready!</h2>
                                <p className="text-neutral-400 mb-8">
                                    Your logo, variants, and mockups have been generated and packaged.
                                </p>

                                <a
                                    href={result.brandkitUrl}
                                    download
                                    className="inline-flex items-center gap-3 bg-green-600 hover:bg-green-500 text-white font-bold py-4 px-8 rounded-xl transition-all transform hover:scale-[1.05] shadow-lg shadow-green-900/20"
                                >
                                    <Download size={20} />
                                    Download ZIP
                                </a>

                                <button
                                    onClick={() => setStep('input')}
                                    className="block mx-auto mt-6 text-neutral-500 hover:text-white transition-colors"
                                >
                                    Create Another
                                </button>
                            </motion.div>
                        )}

                        {step === 'failed' && (
                            <motion.div
                                key="failed"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                className="text-center py-8"
                            >
                                <div className="w-20 h-20 bg-red-500/20 rounded-full flex items-center justify-center mx-auto mb-6 text-red-500">
                                    <AlertCircle size={40} />
                                </div>
                                <h2 className="text-2xl font-bold text-white mb-4">Generation Failed</h2>
                                <p className="text-red-400 mb-8">{error}</p>
                                <button
                                    onClick={() => setStep('input')}
                                    className="bg-neutral-800 hover:bg-neutral-700 text-white font-bold py-3 px-6 rounded-xl transition-all"
                                >
                                    Try Again
                                </button>
                            </motion.div>
                        )}

                    </AnimatePresence>
                </div>
            </div>
        </div>
    );
}
