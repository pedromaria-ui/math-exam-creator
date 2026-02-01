import React from 'react';
import { useExam } from './ExamContext';
import { GraduationCap, FileText, Settings, Download } from 'lucide-react';

export const MainLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const { state, dispatch } = useExam();

    return (
        <div className="min-h-screen bg-slate-50 text-slate-900 font-sans flex flex-col">
            {/* Header / Navigation */}
            <nav className="bg-white border-b border-slate-200 shadow-sm sticky top-0 z-50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between h-16">
                        <div className="flex items-center gap-3">
                            <div className="bg-indigo-600 p-2 rounded-lg text-white">
                                <GraduationCap size={24} />
                            </div>
                            <span className="font-bold text-xl tracking-tight text-slate-800">
                                Exam<span className="text-indigo-600">Creator</span>
                            </span>
                        </div>

                        <div className="flex items-center gap-4">
                            {state.currentScreen !== 'welcome' && (
                                <>
                                    <button
                                        onClick={() => dispatch({ type: 'NAVIGATE', payload: 'setup' })}
                                        className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${state.currentScreen === 'setup' ? 'text-indigo-600 bg-indigo-50' : 'text-slate-600 hover:text-slate-900'}`}
                                    >
                                        Setup
                                    </button>
                                    <button
                                        onClick={() => dispatch({ type: 'NAVIGATE', payload: 'creator' })}
                                        className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${state.currentScreen === 'creator' ? 'text-indigo-600 bg-indigo-50' : 'text-slate-600 hover:text-slate-900'}`}
                                    >
                                        Editor
                                    </button>
                                    <button
                                        onClick={() => dispatch({ type: 'NAVIGATE', payload: 'preview' })}
                                        className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${state.currentScreen === 'preview' ? 'text-indigo-600 bg-indigo-50' : 'text-slate-600 hover:text-slate-900'}`}
                                    >
                                        Preview
                                    </button>
                                </>
                            )}
                        </div>
                    </div>
                </div>
            </nav>

            {/* Main Content Area */}
            <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
                {children}
            </main>

            {/* Footer */}
            <footer className="bg-white border-t border-slate-200 mt-auto">
                <div className="max-w-7xl mx-auto px-4 py-6 sm:px-6 lg:px-8">
                    <p className="text-center text-sm text-slate-400">
                        Powered by Math Exam Creator &copy; {new Date().getFullYear()}
                    </p>
                </div>
            </footer>
        </div>
    );
};
