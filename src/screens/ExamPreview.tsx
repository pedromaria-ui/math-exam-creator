import React, { useRef } from 'react';
import { useExam } from '../components/ExamContext';
import { MathRenderer } from '../components/MathRenderer';
import { Printer, ArrowLeft } from 'lucide-react';


const ExamPreview: React.FC = () => {
    const { state, dispatch } = useExam();
    const [showSolutions, setShowSolutions] = React.useState(false);
    const componentRef = useRef<HTMLDivElement>(null);

    const handlePrint = () => {
        window.print();
    };

    return (
        <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in duration-500">
            {/* Toolbar - Hidden when printing */}
            <div className="flex justify-between items-center print:hidden">
                <button
                    onClick={() => dispatch({ type: 'NAVIGATE', payload: 'creator' })}
                    className="flex items-center gap-2 text-slate-500 hover:text-slate-800 transition-colors"
                >
                    <ArrowLeft size={20} />
                    Volver al Editor
                </button>

                <div className="flex items-center gap-4">
                    <button
                        onClick={() => setShowSolutions(!showSolutions)}
                        className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all border ${showSolutions
                            ? 'bg-emerald-600 text-white border-emerald-600'
                            : 'bg-white text-emerald-600 border-emerald-200 hover:bg-emerald-50'
                            }`}
                    >
                        {showSolutions ? 'Ocultar Soluciones' : 'Mostrar Soluciones'}
                    </button>

                    <button
                        onClick={handlePrint}
                        className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2.5 rounded-lg font-medium flex items-center gap-2 shadow-sm transition-all"
                    >
                        <Printer size={20} />
                        Imprimir / Guardar PDF
                    </button>
                </div>
            </div>

            {/* A4 Paper Preview */}
            <div className="flex justify-center">
                <div
                    ref={componentRef}
                    className="bg-white shadow-2xl print:shadow-none print:w-full print:max-w-none w-[210mm] min-h-[297mm] p-[20mm] relative text-slate-900"
                    id="exam-paper"
                    style={{ fontSize: `${state.fontSize}px` }}
                >
                    {/* Header */}
                    <header className="border-b-2 border-slate-900 pb-6 mb-8 flex justify-between items-start min-h-[100px]">
                        <div className="flex gap-6 items-start">
                            {state.header.logoUrl ? (
                                <img src={state.header.logoUrl} alt="Logo" className="h-24 w-24 object-contain" />
                            ) : (
                                <div className="w-24 h-24 border border-dashed border-slate-200 rounded flex items-center justify-center text-[8px] text-slate-300 print:hidden">
                                    Logo Colegio
                                </div>
                            )}
                            <div>
                                <h1 className="text-2xl font-bold uppercase tracking-wide">
                                    {state.header.institution}
                                </h1>
                                <h2 className="text-lg font-medium text-slate-700">
                                    {state.header.title}
                                </h2>
                            </div>
                        </div>
                        <div className="text-right">
                            <p className="font-semibold">{state.header.subtitle}</p>
                            <p className="text-slate-600">{state.header.date}</p>
                            {state.level && (
                                <span className="inline-block mt-2 bg-slate-900 text-white text-[10px] px-2 py-0.5 rounded font-bold">
                                    {state.level}
                                </span>
                            )}
                        </div>
                    </header>

                    {/* Student Information Section */}
                    <div className="mb-8 flex justify-between items-end gap-8 border-b border-slate-200 pb-4">
                        <div className="flex-1 flex items-end">
                            <span className="font-bold text-sm text-slate-700 whitespace-nowrap">Nombre y apellidos:</span>
                            <div className="flex-1 mb-1 ml-2 border-b border-dotted border-slate-400 min-h-[20px]"></div>
                        </div>
                        <div className="w-1/4 flex items-end">
                            <span className="font-bold text-sm text-slate-700 whitespace-nowrap">Grupo:</span>
                            <div className="flex-1 mb-1 ml-2 border-b border-dotted border-slate-400 min-h-[20px]"></div>
                        </div>
                    </div>

                    {/* Instructions */}
                    <div className="mb-8 text-sm italic text-slate-600">
                        <p>Instrucciones: Responde a todas las preguntas con claridad. Muestra el procedimiento para obtener la puntuación completa.</p>
                    </div>

                    {/* Questions */}
                    <div className="space-y-10">
                        {state.exercises.length === 0 ? (
                            <div className="text-center text-slate-300 italic py-20 border-2 border-dashed border-slate-100 rounded-xl print:hidden">
                                La vista previa está vacía. Vuelve atrás y añade algunas preguntas.
                            </div>
                        ) : (
                            state.exercises.map((ex, idx) => (
                                <div key={ex.id} className="relative">
                                    <div className="flex gap-4">
                                        <span className="font-bold min-w-[24px]" style={{ fontSize: '1.2em' }}>{idx + 1}.</span>
                                        <div className="flex-1 leading-snug">
                                            <MathRenderer content={ex.content} />

                                            {ex.imageUrl && (
                                                <div className="my-6 flex justify-center">
                                                    <img
                                                        src={ex.imageUrl}
                                                        alt="Diagram"
                                                        className="max-h-[300px] max-w-full object-contain rounded-lg border border-slate-100"
                                                    />
                                                </div>
                                            )}

                                            {ex.svgDiagram && (
                                                <div className="my-6 flex justify-center">
                                                    <div
                                                        className="max-w-full h-auto p-4 border border-slate-100 rounded-lg bg-white [&>svg]:max-w-full [&>svg]:h-auto [&>svg]:block"
                                                        dangerouslySetInnerHTML={{ __html: ex.svgDiagram }}
                                                    />
                                                </div>
                                            )}

                                            {/* Subsections */}
                                            {ex.subQuestions && ex.subQuestions.length > 0 && (
                                                <div className="mt-4 grid grid-cols-1 gap-y-4">
                                                    {ex.subQuestions.map((sq, sIdx) => (
                                                        <div key={sq.id} className="space-y-2">
                                                            <div className="flex gap-3">
                                                                <span className="font-semibold">{String.fromCharCode(97 + sIdx)})</span>
                                                                <MathRenderer content={sq.content} />
                                                            </div>
                                                            {showSolutions && ex.showSolution !== false && sq.solution && (
                                                                <div className="ml-8 p-3 bg-slate-50 border-l-4 border-emerald-500 text-slate-700 text-sm italic">
                                                                    <span className="font-bold text-emerald-600 non-italic">Solución: </span>
                                                                    <MathRenderer content={sq.solution} />
                                                                </div>
                                                            )}
                                                        </div>
                                                    ))}
                                                </div>
                                            )}

                                            {/* Main Solution */}
                                            {showSolutions && ex.showSolution !== false && ex.solution && (!ex.subQuestions || ex.subQuestions.length === 0) && (
                                                <div className="mt-4 p-3 bg-slate-50 border-l-4 border-emerald-500 text-slate-700 text-sm italic">
                                                    <span className="font-bold text-emerald-600 non-italic">Solución: </span>
                                                    <MathRenderer content={ex.solution} />
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>

                    {/* Footer */}
                    <div className="absolute bottom-[10mm] left-0 w-full text-center text-xs text-slate-400 print:hidden">
                        Página 1 de 1
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ExamPreview;
