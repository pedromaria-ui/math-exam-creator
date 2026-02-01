import React, { useState } from 'react';
import { useExam } from '../components/ExamContext';
import { MathRenderer } from '../components/MathRenderer';
import type { Exercise, QuestionType } from '../types';
import { Plus, Trash2, ChevronUp, ChevronDown, Save, X, Sparkles, Loader2, AlertCircle, PenTool, Layout, Image as ImageIcon, Eye, EyeOff, Type } from 'lucide-react';
import { generateExerciseWithAI, generateMultipleExercisesWithAI } from '../utils/aiGenerator';

const ManualCreator: React.FC = () => {
    const { state, dispatch } = useExam();
    const [isAdding, setIsAdding] = useState(false);
    const [isGenerating, setIsGenerating] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [showHeaderEditor, setShowHeaderEditor] = useState(false);

    const [editingId, setEditingId] = useState<string | null>(null);
    const [magicInput, setMagicInput] = useState('');
    const [numSections, setNumSections] = useState(0);
    const [newExercise, setNewExercise] = useState<Partial<Exercise>>({
        content: '',
        type: 'algebra',
        subQuestions: [],
        imageUrl: '',
        svgDiagram: ''
    });

    const questionTypes: { id: QuestionType, label: string }[] = [
        { id: 'algebra', label: 'Algebra' },
        { id: 'calculus', label: 'Calculus' },
        { id: 'geometry', label: 'Geometry' },
        { id: 'statistics', label: 'Statistics' },
        { id: 'other', label: 'Other' }
    ];

    const extractSvg = (text: string) => {
        const svgMatch = text.match(/<svg[\s\S]*<\/svg>/i);
        return svgMatch ? svgMatch[0] : '';
    };

    const handleMagicGenerate = async () => {
        if (!magicInput.trim()) return;
        if (!state.apiKey) {
            setError('Por favor, configura tu API Key en la pantalla de inicio.');
            return;
        }

        setIsGenerating(true);
        setError(null);

        try {
            const currentModel = state.modelName || 'gemini-1.5-flash';
            if (numSections > 0) {
                const results = await generateMultipleExercisesWithAI(magicInput, numSections, state.apiKey, currentModel);
                const subQs = results.map(sub => ({
                    id: crypto.randomUUID(),
                    content: sub.content,
                    solution: sub.solution,
                    points: 1
                }));
                setNewExercise(prev => ({
                    ...prev,
                    content: `Resuelve los siguientes apartados sobre: ${magicInput}`,
                    solution: '',
                    subQuestions: subQs
                }));
            } else {
                const generated = await generateExerciseWithAI(magicInput, state.apiKey, currentModel);
                setNewExercise(prev => ({
                    ...prev,
                    content: generated.content,
                    solution: generated.solution,
                    subQuestions: [],
                    imageUrl: '',
                    svgDiagram: extractSvg(generated.svgDiagram || '')
                }));
            }
        } catch (err: any) {
            setError(err.message || 'Error al generar el ejercicio.');
        } finally {
            setIsGenerating(false);
        }
    };

    const handleSyncAll = async () => {
        const prompt = newExercise.content || magicInput;
        if (!prompt.trim()) return;
        if (!state.apiKey) {
            setError('Por favor, configura tu API Key en la pantalla de inicio.');
            return;
        }

        setIsGenerating(true);
        setError(null);

        try {
            const currentModel = state.modelName || 'gemini-1.5-flash';
            // Requesting both updated solution and SVG based on CURRENT content
            const generated = await generateExerciseWithAI(`BASÁNDOTE EN ESTE ENUNCIADO: "${prompt}". Genera la solución paso a paso y el diagrama SVG correspondiente.`, state.apiKey, currentModel);

            setNewExercise(prev => ({
                ...prev,
                solution: generated.solution,
                svgDiagram: extractSvg(generated.svgDiagram || '')
            }));
        } catch (err: any) {
            setError(err.message || 'Error al sincronizar con la IA.');
        } finally {
            setIsGenerating(false);
        }
    };

    const handleAddExercise = () => {
        if (!newExercise.content && (newExercise.subQuestions?.length || 0) === 0) return;

        if (editingId) {
            dispatch({
                type: 'UPDATE_EXERCISE',
                payload: {
                    id: editingId,
                    type: newExercise.type as QuestionType,
                    content: newExercise.content || '',
                    solution: newExercise.solution,
                    subQuestions: newExercise.subQuestions || [],
                    isExpanded: false,
                    showSolution: editingId ? (state.exercises.find(ex => ex.id === editingId)?.showSolution ?? true) : true,
                    imageUrl: newExercise.imageUrl,
                    svgDiagram: newExercise.svgDiagram
                }
            });
        } else {
            const id = crypto.randomUUID();
            dispatch({
                type: 'ADD_EXERCISE',
                payload: {
                    id,
                    type: newExercise.type as QuestionType,
                    content: newExercise.content || '',
                    solution: newExercise.solution,
                    subQuestions: newExercise.subQuestions || [],
                    isExpanded: false,
                    showSolution: true,
                    imageUrl: newExercise.imageUrl,
                    svgDiagram: newExercise.svgDiagram
                }
            });
        }

        // Reset form
        setNewExercise({
            content: '',
            solution: '',
            type: 'algebra',
            subQuestions: [],
            imageUrl: '',
            svgDiagram: ''
        });
        setMagicInput('');
        setNumSections(0);
        setIsAdding(false);
        setEditingId(null);
    };

    const handleEdit = (ex: Exercise) => {
        setNewExercise({
            content: ex.content,
            solution: ex.solution,
            type: ex.type,
            subQuestions: ex.subQuestions,
            imageUrl: ex.imageUrl,
            svgDiagram: ex.svgDiagram
        });
        setMagicInput(ex.content);
        setEditingId(ex.id);
        setIsAdding(true);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleDelete = (id: string) => {
        if (confirm('¿Estás seguro de que quieres eliminar este ejercicio?')) {
            dispatch({ type: 'REMOVE_EXERCISE', payload: id });
        }
    };

    const handleSubQuestionChange = (index: number, field: 'content' | 'solution', value: string) => {
        const updatedSubs = [...(newExercise.subQuestions || [])];
        updatedSubs[index] = { ...updatedSubs[index], [field]: value };
        setNewExercise({ ...newExercise, subQuestions: updatedSubs });
    };

    const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                dispatch({ type: 'UPDATE_HEADER', payload: { logoUrl: reader.result as string } });
            };
            reader.readAsDataURL(file);
        }
    };

    return (
        <div className="max-w-5xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            {/* Action Bar */}
            <div className="flex justify-between items-center bg-white p-4 rounded-xl shadow-sm border border-slate-100">
                <div className="flex gap-4">
                    <button
                        onClick={() => setShowHeaderEditor(!showHeaderEditor)}
                        className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${showHeaderEditor ? 'bg-indigo-100 text-indigo-700 shadow-inner' : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'}`}
                    >
                        <Layout size={16} />
                        Ajustes
                    </button>
                    <button
                        onClick={() => dispatch({ type: 'TOGGLE_SOLUTIONS' })}
                        className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium transition-all border ${state.showSolutions ? 'bg-indigo-50 border-indigo-200 text-indigo-600' : 'bg-white border-slate-200 text-slate-400'}`}
                        title={state.showSolutions ? "Ocultar todas" : "Mostrar todas"}
                    >
                        {state.showSolutions ? <Eye size={16} /> : <EyeOff size={16} />}
                        Todas
                    </button>
                </div>
                <button
                    onClick={() => setIsAdding(true)}
                    className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-lg font-medium flex items-center gap-2 shadow-sm transition-all"
                >
                    <Plus size={20} />
                    Añadir Pregunta
                </button>
            </div>

            {/* Header Editor Panel */}
            {showHeaderEditor && (
                <div className="bg-white border-2 border-indigo-100 rounded-2xl p-6 shadow-xl animate-in slide-in-from-top-4 duration-300">
                    <div className="flex justify-between items-center mb-6">
                        <h3 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                            <PenTool className="text-indigo-600" size={20} />
                            Ajustes del Examen
                        </h3>
                        <button onClick={() => setShowHeaderEditor(false)} className="text-slate-400 hover:text-red-500">
                            <X size={24} />
                        </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-1">Nombre de la Institución</label>
                                <input
                                    type="text"
                                    value={state.header.institution}
                                    onChange={(e) => dispatch({ type: 'UPDATE_HEADER', payload: { institution: e.target.value } })}
                                    className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none transition-all"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-1">Título del Examen</label>
                                <input
                                    type="text"
                                    value={state.header.title}
                                    onChange={(e) => dispatch({ type: 'UPDATE_HEADER', payload: { title: e.target.value } })}
                                    className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none transition-all"
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-semibold text-slate-700 mb-1">Subtítulo / Grupo</label>
                                    <input
                                        type="text"
                                        value={state.header.subtitle}
                                        onChange={(e) => dispatch({ type: 'UPDATE_HEADER', payload: { subtitle: e.target.value } })}
                                        className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none transition-all"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-slate-700 mb-1">Fecha</label>
                                    <input
                                        type="text"
                                        value={state.header.date}
                                        onChange={(e) => dispatch({ type: 'UPDATE_HEADER', payload: { date: e.target.value } })}
                                        className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none transition-all"
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="space-y-6">
                            <div>
                                <h4 className="text-sm font-semibold text-slate-700 mb-4 flex items-center gap-2">
                                    <Type size={18} className="text-indigo-500" />
                                    Tamaño de Fuente ({state.fontSize}px)
                                </h4>
                                <div className="flex items-center gap-4">
                                    <span className="text-xs text-slate-400">12px</span>
                                    <input
                                        type="range"
                                        min="12"
                                        max="24"
                                        step="1"
                                        value={state.fontSize}
                                        onChange={(e) => dispatch({ type: 'SET_FONT_SIZE', payload: parseInt(e.target.value) })}
                                        className="flex-1 accent-indigo-600 h-2 bg-slate-100 rounded-lg appearance-none cursor-pointer"
                                    />
                                    <span className="text-xs text-slate-400">24px</span>
                                </div>
                                <p className="text-[10px] text-slate-400 mt-2 italic">
                                    Afecta al tamaño del texto en la vista previa e impresión.
                                </p>
                            </div>

                            <div className="pt-4 border-t border-slate-100">
                                <label className="block text-sm font-semibold text-slate-700 mb-2">Logo del Centro</label>
                                <div className="border-2 border-dashed border-slate-200 rounded-xl p-4 flex flex-col items-center justify-center gap-4 bg-slate-50 hover:bg-slate-100 transition-all group overflow-hidden relative">
                                    {state.header.logoUrl ? (
                                        <>
                                            <img src={state.header.logoUrl} alt="Logo preview" className="h-16 object-contain" />
                                            <button
                                                onClick={() => dispatch({ type: 'UPDATE_HEADER', payload: { logoUrl: undefined } })}
                                                className="absolute top-2 right-2 p-1 bg-red-100 text-red-600 rounded-full hover:bg-red-200 opacity-0 group-hover:opacity-100 transition-opacity"
                                            >
                                                <X size={16} />
                                            </button>
                                        </>
                                    ) : (
                                        <>
                                            <ImageIcon size={32} className="text-slate-300" />
                                            <p className="text-xs font-medium text-slate-500">Subir imagen</p>
                                        </>
                                    )}
                                    <input
                                        type="file"
                                        accept="image/*"
                                        onChange={handleLogoUpload}
                                        className="absolute inset-0 opacity-0 cursor-pointer"
                                    />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Main List Area */}
                <div className="lg:col-span-2 space-y-4">
                    {state.exercises.length === 0 && !isAdding && (
                        <div className="text-center py-20 bg-white border-2 border-dashed border-slate-200 rounded-2xl">
                            <p className="text-slate-400">No hay ejercicios todavía. Haz clic en "Añadir Pregunta" para empezar.</p>
                        </div>
                    )}

                    {/* New Exercise Form */}
                    {isAdding && (
                        <div className="bg-white border border-indigo-200 shadow-md rounded-xl p-6 ring-2 ring-indigo-50 space-y-4">
                            <div className="flex justify-between items-center mb-2">
                                <h3 className="font-semibold text-indigo-700">
                                    {editingId ? 'Editar Pregunta' : 'Nueva Pregunta'}
                                </h3>
                                <button
                                    onClick={() => {
                                        setIsAdding(false);
                                        setEditingId(null);
                                        setNewExercise({ content: '', solution: '', type: 'algebra', subQuestions: [] });
                                    }}
                                    className="text-slate-400 hover:text-red-500"
                                >
                                    <X size={20} />
                                </button>
                            </div>

                            <div className="space-y-4">
                                {/* Magic Generator */}
                                <div className="bg-indigo-50 p-4 rounded-lg border border-indigo-100">
                                    <label className="block text-sm font-semibold text-indigo-900 mb-2 flex items-center gap-1">
                                        <Sparkles size={16} className="text-amber-500" />
                                        Generador Mágico
                                    </label>
                                    <div className="space-y-3">
                                        <div className="flex gap-2">
                                            <input
                                                type="text"
                                                value={magicInput}
                                                onChange={(e) => setMagicInput(e.target.value)}
                                                onKeyDown={(e) => e.key === 'Enter' && handleMagicGenerate()}
                                                placeholder='ej: "límite fácil inf/inf" o "matriz 2x2"'
                                                className="flex-1 px-3 py-2 text-sm border border-indigo-200 rounded-md focus:outline-none focus:border-indigo-500"
                                            />
                                            <button
                                                onClick={handleMagicGenerate}
                                                disabled={!magicInput.trim() || isGenerating}
                                                className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-md text-sm font-medium transition-colors disabled:opacity-50 flex items-center gap-2"
                                            >
                                                {isGenerating ? <Loader2 size={16} className="animate-spin" /> : 'Generar'}
                                            </button>
                                        </div>

                                        {error && (
                                            <div className="bg-red-50 text-red-600 p-2 rounded text-xs flex items-center gap-2 border border-red-100">
                                                <AlertCircle size={14} />
                                                {error}
                                            </div>
                                        )}
                                        <div className="flex items-center gap-4">
                                            <label className="text-xs font-medium text-indigo-700">¿Cuántos apartados?</label>
                                            <div className="flex gap-2">
                                                {[0, 2, 3, 4].map(n => (
                                                    <button
                                                        key={n}
                                                        onClick={() => setNumSections(n)}
                                                        className={`w-8 h-8 rounded-md text-xs font-bold transition-all ${numSections === n ? 'bg-indigo-600 text-white' : 'bg-white text-indigo-600 border border-indigo-200'}`}
                                                    >
                                                        {n === 0 ? 'Uno' : n}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className="border-t border-slate-100 my-2"></div>

                                <label className="block text-sm font-medium text-slate-700">Categoría</label>
                                <div className="flex gap-2 flex-wrap">
                                    {questionTypes.map(t => (
                                        <button
                                            key={t.id}
                                            onClick={() => setNewExercise({ ...newExercise, type: t.id })}
                                            className={`px-3 py-1.5 text-sm rounded-full border transition-colors ${newExercise.type === t.id
                                                ? 'bg-indigo-600 text-white border-indigo-600'
                                                : 'bg-white text-slate-600 border-slate-300 hover:border-indigo-300'
                                                }`}
                                        >
                                            {t.label}
                                        </button>
                                    ))}
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="md:col-span-2">
                                        <div className="flex justify-between items-center mb-1">
                                            <label className="block text-sm font-medium text-slate-700">Enunciado Principal</label>
                                            <button
                                                onClick={handleSyncAll}
                                                disabled={isGenerating || !newExercise.content?.trim()}
                                                className="flex items-center gap-2 bg-amber-100 text-amber-700 px-3 py-1 rounded-full text-xs font-bold hover:bg-amber-200 transition-all border border-amber-200"
                                            >
                                                {isGenerating ? <Loader2 size={12} className="animate-spin" /> : <Sparkles size={12} />}
                                                Sincronizar Dibujo y Solución
                                            </button>
                                        </div>
                                        <textarea
                                            value={newExercise.content}
                                            onChange={(e) => setNewExercise({ ...newExercise, content: e.target.value })}
                                            placeholder="Calcula el límite..."
                                            className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 min-h-[120px] font-mono text-sm"
                                        />
                                        <p className="text-[10px] text-slate-400 mt-1 italic">
                                            Si cambias datos (ángulos, metros...), pulsa "Sincronizar" para que la IA actualice el dibujo y la solución.
                                        </p>
                                    </div>
                                    <div className="md:col-span-2">
                                        <label className="block text-sm font-medium text-emerald-700 mb-1 flex items-center justify-between">
                                            <span className="flex items-center gap-1"><Save size={14} /> Solución / Pasos (Se actualiza al sincronizar)</span>
                                        </label>
                                        <textarea
                                            value={newExercise.solution}
                                            onChange={(e) => setNewExercise({ ...newExercise, solution: e.target.value })}
                                            placeholder="Escribe la solución aquí..."
                                            className="w-full p-3 border border-emerald-200 bg-emerald-50/30 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 min-h-[100px] font-mono text-sm text-slate-500"
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="space-y-4">
                                        <label className="block text-sm font-medium text-slate-700">Imagen Adjunta (opcional)</label>
                                        <div className="flex items-start gap-4">
                                            <div className="flex-1">
                                                <label className="w-full flex flex-col items-center px-4 py-4 bg-white text-indigo-400 rounded-lg tracking-wide border border-dashed border-indigo-200 cursor-pointer hover:bg-slate-50 hover:text-indigo-600 transition-all">
                                                    <ImageIcon size={24} />
                                                    <span className="mt-1 text-xs">Subir imagen</span>
                                                    <input
                                                        type="file"
                                                        className="hidden"
                                                        accept="image/*"
                                                        onChange={(e) => {
                                                            const file = e.target.files?.[0];
                                                            if (file) {
                                                                const reader = new FileReader();
                                                                reader.onloadend = () => {
                                                                    setNewExercise({ ...newExercise, imageUrl: reader.result as string });
                                                                };
                                                                reader.readAsDataURL(file);
                                                            }
                                                        }}
                                                    />
                                                </label>
                                            </div>
                                            {newExercise.imageUrl && (
                                                <div className="relative w-24 h-24 border border-slate-200 rounded-lg overflow-hidden group">
                                                    <img src={newExercise.imageUrl} alt="Preview" className="w-full h-full object-contain" />
                                                    <button
                                                        onClick={() => setNewExercise({ ...newExercise, imageUrl: '' })}
                                                        className="absolute top-1 right-1 bg-white/80 p-1 rounded-full text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                                                    >
                                                        <X size={14} />
                                                    </button>
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    <div className="space-y-4">
                                        <div className="flex justify-between items-center">
                                            <label className="block text-sm font-medium text-slate-700">Diagrama SVG (IA)</label>
                                            {newExercise.svgDiagram && (
                                                <button
                                                    onClick={() => setNewExercise({ ...newExercise, svgDiagram: '' })}
                                                    className="text-xs text-red-500 hover:text-red-700 font-medium"
                                                >
                                                    Eliminar
                                                </button>
                                            )}
                                        </div>

                                        {newExercise.svgDiagram ? (
                                            <div className="border border-slate-200 rounded-lg p-2 bg-white flex flex-col items-center gap-2">
                                                <div
                                                    className="max-w-full min-h-[150px] flex items-center justify-center border border-slate-100 p-2 rounded bg-slate-50 overflow-hidden [&>svg]:max-w-full [&>svg]:h-auto [&>svg]:block"
                                                    dangerouslySetInnerHTML={{ __html: newExercise.svgDiagram }}
                                                />
                                                <div className="flex w-full gap-2">
                                                    <textarea
                                                        value={newExercise.svgDiagram}
                                                        onChange={(e) => setNewExercise({ ...newExercise, svgDiagram: extractSvg(e.target.value) || e.target.value })}
                                                        className="flex-1 h-12 p-1 text-[10px] font-mono border border-slate-200 rounded bg-slate-50 text-slate-400 focus:text-slate-900 transition-colors"
                                                        placeholder="Código SVG..."
                                                    />
                                                    <button
                                                        onClick={handleSyncAll}
                                                        disabled={isGenerating}
                                                        className="bg-indigo-50 text-indigo-600 px-2 rounded-md hover:bg-indigo-100 transition-colors flex items-center justify-center"
                                                        title="Actualizar dibujo y solución desde el enunciado"
                                                    >
                                                        {isGenerating ? <Loader2 size={16} className="animate-spin" /> : <Sparkles size={16} />}
                                                    </button>
                                                </div>
                                            </div>
                                        ) : (
                                            <div className="text-center py-4 border-2 border-dashed border-slate-100 rounded-lg bg-slate-50/50 flex flex-col items-center gap-2">
                                                <p className="text-[10px] text-slate-400">¿Quieres un diagrama para este enunciado?</p>
                                                <button
                                                    onClick={handleSyncAll}
                                                    disabled={isGenerating || !newExercise.content?.trim()}
                                                    className="text-xs bg-indigo-100 text-indigo-700 px-3 py-1 rounded-full font-bold hover:bg-indigo-200 transition-all disabled:opacity-50"
                                                >
                                                    {isGenerating ? 'Generando...' : 'Generar con IA'}
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                </div>

                                {/* Subsections Editor */}
                                {newExercise.subQuestions && newExercise.subQuestions.length > 0 && (
                                    <div className="space-y-4 pl-4 border-l-2 border-indigo-100">
                                        <label className="block text-sm font-bold text-indigo-700">Apartados:</label>
                                        {newExercise.subQuestions.map((sq, idx) => (
                                            <div key={sq.id} className="space-y-2 pb-4 border-b border-slate-50 last:border-0">
                                                <div className="flex gap-2 items-start">
                                                    <span className="mt-2 font-bold text-indigo-400">{String.fromCharCode(97 + idx)})</span>
                                                    <div className="flex-1 space-y-2">
                                                        <textarea
                                                            value={sq.content}
                                                            onChange={(e) => handleSubQuestionChange(idx, 'content', e.target.value)}
                                                            className="w-full p-2 border border-slate-200 rounded-md text-sm font-mono min-h-[60px]"
                                                            placeholder="Enunciado del apartado..."
                                                        />
                                                        <textarea
                                                            value={sq.solution}
                                                            onChange={(e) => handleSubQuestionChange(idx, 'solution', e.target.value)}
                                                            className="w-full p-2 border border-emerald-100 bg-emerald-50/20 rounded-md text-xs font-mono min-h-[40px]"
                                                            placeholder="Solución del apartado..."
                                                        />
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}

                                <div className="flex justify-end pt-2">
                                    <button
                                        onClick={handleAddExercise}
                                        disabled={!newExercise.content && (newExercise.subQuestions?.length || 0) === 0}
                                        className="bg-indigo-600 text-white px-6 py-2 rounded-lg font-medium hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                                    >
                                        <Save size={18} />
                                        {editingId ? 'Actualizar Pregunta' : 'Guardar Pregunta'}
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Exercise List */}
                    {state.exercises.map((ex, idx) => (
                        <div key={ex.id} className="bg-white border border-slate-200 rounded-xl shadow-sm hover:shadow-md transition-all group">
                            <div className="p-4 flex gap-4">
                                <div className="flex flex-col gap-2 pt-1">
                                    <button
                                        disabled={idx === 0}
                                        onClick={() => dispatch({ type: 'MOVE_EXERCISE', payload: { id: ex.id, direction: 'up' } })}
                                        className="text-slate-300 hover:text-indigo-600 disabled:opacity-0 transition-colors"
                                    >
                                        <ChevronUp size={20} />
                                    </button>
                                    <button
                                        disabled={idx === state.exercises.length - 1}
                                        onClick={() => dispatch({ type: 'MOVE_EXERCISE', payload: { id: ex.id, direction: 'down' } })}
                                        className="text-slate-300 hover:text-indigo-600 disabled:opacity-0 transition-colors"
                                    >
                                        <ChevronDown size={20} />
                                    </button>
                                </div>
                                <div className="flex-1 space-y-2">
                                    <div className="flex justify-between items-start">
                                        <div className="flex items-center gap-2">
                                            <span className="bg-slate-100 text-slate-600 text-xs font-bold px-2 py-1 rounded uppercase tracking-wider">
                                                {`Q${idx + 1}`}
                                            </span>
                                            <button
                                                onClick={() => dispatch({ type: 'TOGGLE_EXERCISE_SOLUTION', payload: ex.id })}
                                                className={`p-1 rounded-md transition-colors ${ex.showSolution === false ? 'text-slate-300 hover:text-indigo-400' : 'text-indigo-500 hover:text-indigo-700 bg-indigo-50'}`}
                                                title={ex.showSolution === false ? "Mostrar solución" : "Ocultar solución"}
                                            >
                                                {ex.showSolution === false ? <EyeOff size={14} /> : <Eye size={14} />}
                                            </button>
                                            <span className="bg-indigo-50 text-indigo-600 text-xs px-2 py-1 rounded-full border border-indigo-100">
                                                {questionTypes.find(t => t.id === ex.type)?.label}
                                            </span>
                                        </div>
                                        <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                            <button
                                                onClick={() => handleEdit(ex)}
                                                className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-md transition-colors"
                                                title="Editar"
                                            >
                                                <PenTool size={18} />
                                            </button>
                                            <button
                                                onClick={() => handleDelete(ex.id)}
                                                className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors"
                                                title="Eliminar"
                                            >
                                                <Trash2 size={18} />
                                            </button>
                                        </div>
                                    </div>

                                    <div className="prose prose-sm max-w-none text-slate-800">
                                        <MathRenderer content={ex.content} />

                                        {ex.imageUrl && (
                                            <div className="mt-3 relative w-40 h-40 border border-slate-100 rounded-lg overflow-hidden bg-slate-50">
                                                <img src={ex.imageUrl} alt="Diagram" className="w-full h-full object-contain" />
                                            </div>
                                        )}

                                        {ex.svgDiagram && (
                                            <div className="mt-3 relative p-4 border border-slate-100 rounded-lg bg-white inline-block max-w-full [&>svg]:max-w-full [&>svg]:h-auto [&>svg]:block">
                                                <div dangerouslySetInnerHTML={{ __html: ex.svgDiagram }} />
                                            </div>
                                        )}

                                        {/* Subsections List */}
                                        {ex.subQuestions && ex.subQuestions.length > 0 && (
                                            <div className="mt-3 space-y-2 pl-4 border-l-2 border-slate-100">
                                                {ex.subQuestions.map((sq, sIdx) => (
                                                    <div key={sq.id} className="space-y-1">
                                                        <div className="flex gap-2">
                                                            <span className="font-bold text-slate-400">{String.fromCharCode(97 + sIdx)})</span>
                                                            <MathRenderer content={sq.content} />
                                                        </div>
                                                        {ex.showSolution !== false && sq.solution && (
                                                            <div className="pl-6 text-emerald-600 text-xs italic animate-in fade-in duration-300">
                                                                Sol: <MathRenderer content={sq.solution} />
                                                            </div>
                                                        )}
                                                    </div>
                                                ))}
                                            </div>
                                        )}

                                        {/* Main Solution */}
                                        {ex.showSolution !== false && ex.solution && (!ex.subQuestions || ex.subQuestions.length === 0) && (
                                            <div className="mt-2 p-2 bg-emerald-50 rounded text-emerald-700 text-xs italic border-l-2 border-emerald-300 animate-in fade-in duration-300">
                                                Sol: <MathRenderer content={ex.solution} />
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Sidebar / Preview Helper (Right Column) */}
                <div className="hidden lg:block space-y-6">
                    <div className="bg-slate-800 text-slate-200 rounded-xl p-6 sticky top-24">
                        <h4 className="font-bold text-white mb-4">LaTeX Cheat Sheet</h4>
                        <div className="space-y-3 text-sm font-mono">
                            <div className="flex justify-between">
                                <span>Fraction</span>
                                <span className="text-indigo-300">{'\\frac{a}{b}'}</span>
                            </div>
                            <div className="flex justify-between">
                                <span>Power</span>
                                <span className="text-indigo-300">{'x^2'}</span>
                            </div>
                            <div className="flex justify-between">
                                <span>Square Root</span>
                                <span className="text-indigo-300">{'\\sqrt{x}'}</span>
                            </div>
                            <div className="flex justify-between">
                                <span>Integral</span>
                                <span className="text-indigo-300">{'\\int_a^b'}</span>
                            </div>
                            <div className="flex justify-between">
                                <span>Limit</span>
                                <span className="text-indigo-300">{'\\lim_{x \\to 0}'}</span>
                            </div>
                        </div>
                        <div className="mt-6 pt-6 border-t border-slate-700">
                            <p className="text-xs text-slate-400">
                                Need more? <a href="https://katex.org/docs/supported.html" target="_blank" rel="noreferrer" className="text-indigo-400 hover:underline">KaTeX Reference</a>
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ManualCreator;
