import React from 'react';
import { useExam } from '../components/ExamContext';
import type { EducationLevel, ExamMode } from '../types';
import { BookOpen, FileUp, PenTool, GraduationCap, Calculator, Sigma } from 'lucide-react';

const SetupScreen: React.FC = () => {
    const { state, dispatch } = useExam();

    const levels: { id: EducationLevel; label: string; icon: React.ElementType }[] = [
        { id: '1ESO', label: '1º ESO', icon: BookOpen },
        { id: '2ESO', label: '2º ESO', icon: BookOpen },
        { id: '3ESO', label: '3º ESO', icon: Calculator },
        { id: '4ESO', label: '4º ESO', icon: Calculator },
        { id: '1BACH', label: '1º Bachillerato', icon: Sigma },
        { id: '2BACH', label: '2º Bachillerato', icon: Sigma },
        { id: 'UNI', label: 'University', icon: GraduationCap },
    ];

    const handleLevelSelect = (level: EducationLevel) => {
        dispatch({ type: 'SET_LEVEL', payload: level });
    };

    const handleModeSelect = (mode: ExamMode) => {
        dispatch({ type: 'SET_MODE', payload: mode });
        if (mode === 'manual') {
            dispatch({ type: 'NAVIGATE', payload: 'creator' });
        } else if (mode === 'pdf') {
            dispatch({ type: 'NAVIGATE', payload: 'pdf_import' });
        }
    };

    return (
        <div className="max-w-4xl mx-auto space-y-12 animate-in fade-in duration-500">

            <div className="text-center space-y-4">
                <h2 className="text-3xl font-bold text-slate-900">Configure your Exam</h2>
                <p className="text-slate-500">Select the academic level and how you want to create the content.</p>
            </div>

            {/* Level SelectionSection */}
            <div className="space-y-6">
                <h3 className="text-xl font-semibold text-slate-800 flex items-center gap-2">
                    <span className="bg-indigo-100 text-indigo-600 w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold">1</span>
                    Select Academic Level
                </h3>

                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                    {levels.map((lvl) => {
                        const Icon = lvl.icon;
                        const isSelected = state.level === lvl.id;
                        return (
                            <button
                                key={lvl.id}
                                onClick={() => handleLevelSelect(lvl.id)}
                                className={`
                                    p-4 rounded-xl border-2 flex flex-col items-center gap-3 transition-all duration-200
                                    ${isSelected
                                        ? 'border-indigo-600 bg-indigo-50 text-indigo-700 shadow-md transform scale-105'
                                        : 'border-slate-200 bg-white text-slate-600 hover:border-indigo-300 hover:bg-slate-50'
                                    }
                                `}
                            >
                                <Icon size={24} className={isSelected ? 'text-indigo-600' : 'text-slate-400'} />
                                <span className="font-medium">{lvl.label}</span>
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* API Key Section */}
            <div className="space-y-6">
                <h3 className="text-xl font-semibold text-slate-800 flex items-center gap-2">
                    <span className="bg-indigo-100 text-indigo-600 w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold">2</span>
                    Configure Google AI API Key
                </h3>
                <div className="bg-white p-6 rounded-2xl border-2 border-slate-200 space-y-4">
                    <p className="text-sm text-slate-600">
                        To generate exercises using Gemini, you need a Google AI API Key.
                        It's free (within limits).
                        <a
                            href="https://aistudio.google.com/app/apikey"
                            target="_blank"
                            rel="noreferrer"
                            className="text-indigo-600 hover:underline ml-1 font-medium"
                        >
                            Get your key here →
                        </a>
                    </p>
                    <div className="relative">
                        <input
                            type="password"
                            value={state.apiKey || ''}
                            onChange={(e) => dispatch({ type: 'SET_API_KEY', payload: e.target.value })}
                            placeholder="Enter your API Key..."
                            className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all font-mono"
                        />
                    </div>
                    {state.apiKey && (
                        <p className="text-xs text-emerald-600 flex items-center gap-1">
                            ✓ Key configured locally
                        </p>
                    )}
                </div>
            </div>

            {/* AI Model Selection Section */}
            <div className={`space-y-6 transition-all duration-500 ${state.apiKey ? 'opacity-100' : 'opacity-50 pointer-events-none'}`}>
                <h3 className="text-xl font-semibold text-slate-800 flex items-center gap-2">
                    <span className="bg-indigo-100 text-indigo-600 w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold">3</span>
                    Select Gemini Model
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {[
                        { id: 'gemini-flash-latest', label: 'Flash Latest', desc: 'Standard (May 429)' },
                        { id: 'gemini-1.5-flash-002', label: 'Flash 002', desc: 'Bypass Alias Quota' },
                        { id: 'gemini-1.5-flash-8b', label: 'Flash 8B', desc: 'Cheap/Higher Quota' },
                        { id: 'gemini-2.0-flash', label: '2.0 Flash', desc: 'Newer System' },
                    ].map((m) => (
                        <button
                            key={m.id}
                            onClick={() => dispatch({ type: 'SET_MODEL_NAME', payload: m.id })}
                            className={`
                                p-4 rounded-xl border-2 text-left transition-all duration-200
                                ${state.modelName === m.id
                                    ? 'border-indigo-600 bg-indigo-50 shadow-sm'
                                    : 'border-slate-200 bg-white hover:border-indigo-300'
                                }
                            `}
                        >
                            <p className={`font-bold ${state.modelName === m.id ? 'text-indigo-700' : 'text-slate-800'}`}>{m.label}</p>
                            <p className="text-xs text-slate-500 mt-1">{m.desc}</p>
                        </button>
                    ))}
                </div>

                <div className="mt-4 p-4 bg-slate-50 rounded-xl border border-slate-200">
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">O introducir nombre de modelo personalizado:</label>
                    <div className="flex gap-2">
                        <input
                            type="text"
                            placeholder="Ej: gemini-1.5-pro-latest"
                            className="flex-1 px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm font-mono focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                            value={state.modelName || ''}
                            onChange={(e) => dispatch({ type: 'SET_MODEL_NAME', payload: e.target.value })}
                        />
                    </div>
                </div>

                <div className="mt-4 p-4 bg-amber-50 rounded-xl border border-amber-200">
                    <h5 className="text-xs font-bold text-amber-800 uppercase mb-2">Guía de Errores:</h5>
                    <ul className="text-[11px] text-amber-900 space-y-1 list-disc pl-4">
                        <li><b>Error 404:</b> El modelo no existe para tu cuenta. Prueba con <b>gemini-1.5-flash-002</b> o <b>gemini-1.5-flash-8b</b>.</li>
                        <li><b>Error 429:</b> Has superado el límite gratuito de ese modelo. Cambia a otro modelo de la lista para tener cuota nueva.</li>
                    </ul>
                </div>
            </div>

            {/* Mode Selection Section - Only visible if level and apiKey are selected */}
            <div className={`space-y-6 transition-all duration-500 ${state.level && state.apiKey ? 'opacity-100 translate-y-0' : 'opacity-50 translate-y-4 pointer-events-none grayscale'}`}>
                <h3 className="text-xl font-semibold text-slate-800 flex items-center gap-2">
                    <span className="bg-indigo-100 text-indigo-600 w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold">4</span>
                    Select Creation Mode
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Manual Mode */}
                    <button
                        onClick={() => handleModeSelect('manual')}
                        className="group relative p-6 rounded-2xl border-2 border-slate-200 bg-white hover:border-indigo-500 hover:shadow-lg transition-all text-left flex gap-5 overflow-hidden"
                    >
                        <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                            <PenTool size={100} />
                        </div>
                        <div className="bg-emerald-100 text-emerald-600 p-4 rounded-xl h-fit">
                            <PenTool size={32} />
                        </div>
                        <div className="z-10">
                            <h4 className="text-lg font-bold text-slate-900 group-hover:text-indigo-700 transition-colors">Manual Creation</h4>
                            <p className="text-slate-500 text-sm mt-1">
                                Build your exam from scratch. Add questions, format equations, and structure specific exercises manually.
                            </p>
                        </div>
                    </button>

                    {/* PDF Mode */}
                    <button
                        onClick={() => handleModeSelect('pdf')}
                        className="group relative p-6 rounded-2xl border-2 border-slate-200 bg-white hover:border-indigo-500 hover:shadow-lg transition-all text-left flex gap-5 overflow-hidden"
                    >
                        <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                            <FileUp size={100} />
                        </div>
                        <div className="bg-blue-100 text-blue-600 p-4 rounded-xl h-fit">
                            <FileUp size={32} />
                        </div>
                        <div className="z-10">
                            <h4 className="text-lg font-bold text-slate-900 group-hover:text-indigo-700 transition-colors">Import from PDF</h4>
                            <p className="text-slate-500 text-sm mt-1">
                                Upload an existing exam PDF. We will attempt to parse the structure and content for you (Experimental).
                            </p>
                        </div>
                    </button>
                </div>
            </div>

        </div>
    );
};

export default SetupScreen;
