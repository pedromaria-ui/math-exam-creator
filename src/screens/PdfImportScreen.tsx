import React, { useState } from 'react';
import { useExam } from '../components/ExamContext';
import { generateVariantFromPdf } from '../utils/aiGenerator';
import { FileUp, Sparkles, Loader2, ArrowRight, AlertCircle, FileText, Settings } from 'lucide-react';

export default function PdfImportScreen() {
    const { state, dispatch } = useExam();
    const [file, setFile] = useState<File | null>(null);
    const [instructions, setInstructions] = useState('');
    const [isProcessing, setIsProcessing] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const selectedFile = e.target.files[0];
            if (selectedFile.type !== 'application/pdf') {
                setError('Por favor, selecciona un archivo PDF válido.');
                return;
            }
            setFile(selectedFile);
            setError(null);
        }
    };

    const convertToBase64 = (file: File): Promise<string> => {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.readAsDataURL(file);
            reader.onload = () => {
                const base64String = reader.result as string;
                resolve(base64String.split(',')[1]); // Remove data:application/pdf;base64,
            };
            reader.onerror = (error) => reject(error);
        });
    };

    const handleImport = async () => {
        if (!file || !state.apiKey) return;

        setIsProcessing(true);
        setError(null);

        try {
            const base64 = await convertToBase64(file);
            const result = await generateVariantFromPdf(
                base64,
                instructions,
                state.apiKey,
                state.modelName
            );

            // Map the result to our internal structure
            const exercises = result.exercises.map((ex: any) => ({
                ...ex,
                id: crypto.randomUUID(),
                isExpanded: false,
                showSolution: true,
                subQuestions: (ex.subQuestions || []).map((sq: any) => ({
                    ...sq,
                    id: crypto.randomUUID(),
                    points: 1
                }))
            }));

            dispatch({
                type: 'SET_EXAM',
                payload: {
                    header: {
                        institution: result.header.institution || state.header.institution,
                        title: result.header.title || state.header.title,
                        subtitle: result.header.subtitle || state.header.subtitle,
                        date: result.header.date || state.header.date,
                    },
                    exercises
                }
            });

            dispatch({ type: 'NAVIGATE', payload: 'creator' });
        } catch (err: any) {
            setError(err.message || 'Error al procesar el PDF.');
        } finally {
            setIsProcessing(false);
        }
    };

    return (
        <div className="max-w-4xl mx-auto px-4 py-8">
            <div className="text-center mb-12">
                <div className="inline-flex items-center justify-center p-3 bg-indigo-100 rounded-2xl mb-4">
                    <FileUp size={32} className="text-indigo-600" />
                </div>
                <h1 className="text-4xl font-black text-slate-900 mb-4">Importar desde PDF</h1>
                <p className="text-slate-600 text-lg max-w-2xl mx-auto">
                    Sube un examen anterior y generaremos una variante similar pero con datos nuevos automáticamente.
                </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Upload Section */}
                <div className="space-y-6">
                    <div className="bg-white rounded-3xl border-2 border-dashed border-slate-200 p-8 text-center hover:border-indigo-400 transition-all duration-300 relative group">
                        <input
                            type="file"
                            accept=".pdf"
                            onChange={handleFileChange}
                            className="absolute inset-0 opacity-0 cursor-pointer"
                        />
                        <div className="flex flex-col items-center">
                            {file ? (
                                <>
                                    <div className="p-4 bg-emerald-100 rounded-full mb-4">
                                        <FileText size={32} className="text-emerald-600" />
                                    </div>
                                    <p className="font-bold text-slate-800">{file.name}</p>
                                    <p className="text-xs text-slate-500 mt-1">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                                    <button
                                        onClick={(e) => { e.stopPropagation(); setFile(null); }}
                                        className="mt-4 text-xs font-bold text-red-500 hover:text-red-600 underline"
                                    >
                                        Quitar archivo
                                    </button>
                                </>
                            ) : (
                                <>
                                    <div className="p-4 bg-slate-100 rounded-full mb-4 group-hover:bg-indigo-100 transition-colors">
                                        <FileUp size={32} className="text-slate-400 group-hover:text-indigo-600" />
                                    </div>
                                    <p className="font-bold text-slate-800">Haz clic para subir o arrastra un PDF</p>
                                    <p className="text-xs text-slate-500 mt-1">Máximo 10MB • Solo archivos PDF</p>
                                </>
                            )}
                        </div>
                    </div>

                    {error && (
                        <div className="p-4 bg-red-50 border border-red-200 rounded-2xl flex gap-3 text-red-700 items-start">
                            <AlertCircle size={20} className="shrink-0 mt-0.5" />
                            <p className="text-sm font-medium">{error}</p>
                        </div>
                    )}
                </div>

                {/* Instructions Section */}
                <div className="bg-slate-50 rounded-3xl p-8 border border-slate-200">
                    <div className="flex items-center gap-3 mb-6">
                        <div className="p-2 bg-amber-100 rounded-lg">
                            <Settings size={20} className="text-amber-600" />
                        </div>
                        <h3 className="font-bold text-slate-800">Instrucciones Adicionales (Opcional)</h3>
                    </div>

                    <textarea
                        value={instructions}
                        onChange={(e) => setInstructions(e.target.value)}
                        placeholder="Ej: 'Haz los problemas de trigonometría un poco más difíciles' o 'Cambia los nombres de los personajes a nombres españoles'..."
                        className="w-full h-40 p-4 bg-white border border-slate-200 rounded-2xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all text-sm resize-none"
                    />

                    <div className="mt-8 flex gap-4">
                        <button
                            onClick={() => dispatch({ type: 'NAVIGATE', payload: 'setup' })}
                            className="px-6 py-3 rounded-2xl font-bold text-slate-600 hover:bg-slate-200 transition-all"
                        >
                            Volver
                        </button>
                        <button
                            onClick={handleImport}
                            disabled={!file || isProcessing || !state.apiKey}
                            className={`
                                flex-1 flex items-center justify-center gap-2 px-6 py-3 rounded-2xl font-bold text-white shadow-lg transition-all
                                ${!file || isProcessing || !state.apiKey
                                    ? 'bg-slate-400 cursor-not-allowed'
                                    : 'bg-indigo-600 hover:bg-indigo-700 hover:-translate-y-1 shadow-indigo-200'
                                }
                            `}
                        >
                            {isProcessing ? (
                                <>
                                    <Loader2 size={20} className="animate-spin" />
                                    Procesando con Gemini...
                                </>
                            ) : (
                                <>
                                    <Sparkles size={20} />
                                    Generar Examen Variante
                                    <ArrowRight size={20} />
                                </>
                            )}
                        </button>
                    </div>
                    {!state.apiKey && (
                        <p className="mt-4 text-xs text-center text-amber-600 font-medium">
                            * Necesitas configurar tu API Key en la pantalla anterior.
                        </p>
                    )}
                </div>
            </div>

            {/* Steps Info */}
            <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-8">
                {[
                    { title: 'Lector IA', desc: 'Gemini analiza la estructura y ejercicios de tu PDF.', icon: <Sparkles size={20} /> },
                    { title: 'Variación Inteligente', desc: 'Se crean nuevos ejercicios con los mismos conceptos pero distintos datos.', icon: <Settings size={20} /> },
                    { title: 'Editor Listo', desc: 'Podrás editar, añadir o borrar cualquier parte antes de imprimir.', icon: <FileText size={20} /> },
                ].map((step, i) => (
                    <div key={i} className="flex gap-4 items-start">
                        <div className="p-3 bg-white border border-slate-200 rounded-xl shadow-sm text-indigo-600">
                            {step.icon}
                        </div>
                        <div>
                            <h4 className="font-bold text-slate-800 mb-1">{step.title}</h4>
                            <p className="text-sm text-slate-500 leading-relaxed">{step.desc}</p>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
