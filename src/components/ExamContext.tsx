import React, { createContext, useContext, useReducer, useEffect, type ReactNode } from 'react';
import type { ExamState, EducationLevel, ExamMode, Exercise, ExamHeader } from '../types';

// Initial State
const initialState: ExamState = {
    level: null,
    mode: null,
    header: {
        institution: 'IES Example',
        title: 'Mathematics Exam',
        subtitle: 'Assessment 1',
        date: new Date().toLocaleDateString(),
    },
    exercises: [],
    currentScreen: 'welcome',
    apiKey: '',
    modelName: 'gemini-1.5-flash',
    showSolutions: true,
    fontSize: 16,
};

const STORAGE_KEY = 'math_exam_creator_state';

// Initial State helper
const getInitialState = (): ExamState => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
        try {
            const parsed = JSON.parse(saved);
            return {
                ...initialState,
                ...parsed,
                // Ensure institutions defaults are kept if missing, etc.
                header: { ...initialState.header, ...parsed.header },
                showSolutions: parsed.showSolutions !== undefined ? parsed.showSolutions : initialState.showSolutions,
                fontSize: parsed.fontSize !== undefined ? parsed.fontSize : initialState.fontSize
            };
        } catch (e) {
            console.error("Failed to parse saved state", e);
        }
    }
    return initialState;
};

// Actions
type Action =
    | { type: 'SET_LEVEL'; payload: EducationLevel }
    | { type: 'SET_MODE'; payload: ExamMode }
    | { type: 'UPDATE_HEADER'; payload: Partial<ExamHeader> }
    | { type: 'ADD_EXERCISE'; payload: Exercise }
    | { type: 'UPDATE_EXERCISE'; payload: Exercise }
    | { type: 'REMOVE_EXERCISE'; payload: string }
    | { type: 'REORDER_EXERCISES'; payload: Exercise[] }
    | { type: 'MOVE_EXERCISE'; payload: { id: string; direction: 'up' | 'down' } }
    | { type: 'NAVIGATE'; payload: ExamState['currentScreen'] }
    | { type: 'SET_API_KEY'; payload: string }
    | { type: 'SET_MODEL_NAME'; payload: string }
    | { type: 'TOGGLE_SOLUTIONS' }
    | { type: 'TOGGLE_EXERCISE_SOLUTION'; payload: string }
    | { type: 'SET_FONT_SIZE'; payload: number }
    | { type: 'SET_EXAM'; payload: { header: ExamHeader; exercises: Exercise[] } }
    | { type: 'RESET' };

// Reducer
function examReducer(state: ExamState, action: Action): ExamState {
    switch (action.type) {
        case 'SET_LEVEL':
            return { ...state, level: action.payload };
        case 'SET_MODE':
            return { ...state, mode: action.payload };
        case 'UPDATE_HEADER':
            return { ...state, header: { ...state.header, ...action.payload } };
        case 'ADD_EXERCISE':
            return { ...state, exercises: [...state.exercises, action.payload] };
        case 'UPDATE_EXERCISE':
            return {
                ...state,
                exercises: state.exercises.map((ex) =>
                    ex.id === action.payload.id ? action.payload : ex
                ),
            };
        case 'REMOVE_EXERCISE':
            return {
                ...state,
                exercises: state.exercises.filter((ex) => ex.id !== action.payload),
            };
        case 'REORDER_EXERCISES':
            return { ...state, exercises: action.payload };
        case 'MOVE_EXERCISE': {
            const index = state.exercises.findIndex(ex => ex.id === action.payload.id);
            if (index === -1) return state;

            const newExercises = [...state.exercises];
            const direction = action.payload.direction;

            if (direction === 'up' && index > 0) {
                [newExercises[index], newExercises[index - 1]] = [newExercises[index - 1], newExercises[index]];
            } else if (direction === 'down' && index < newExercises.length - 1) {
                [newExercises[index], newExercises[index + 1]] = [newExercises[index + 1], newExercises[index]];
            }

            return { ...state, exercises: newExercises };
        }
        case 'NAVIGATE':
            return { ...state, currentScreen: action.payload };
        case 'SET_API_KEY':
            return { ...state, apiKey: action.payload };
        case 'SET_MODEL_NAME':
            return { ...state, modelName: action.payload };
        case 'TOGGLE_SOLUTIONS':
            return {
                ...state,
                showSolutions: !state.showSolutions,
                exercises: state.exercises.map(ex => ({ ...ex, showSolution: !state.showSolutions }))
            };
        case 'TOGGLE_EXERCISE_SOLUTION':
            return {
                ...state,
                exercises: state.exercises.map(ex =>
                    ex.id === action.payload ? { ...ex, showSolution: !ex.showSolution } : ex
                )
            };
        case 'SET_FONT_SIZE':
            return { ...state, fontSize: action.payload };
        case 'SET_EXAM':
            return {
                ...state,
                header: action.payload.header,
                exercises: action.payload.exercises
            };
        default:
            return state;
    }
}

// Context
const ExamContext = createContext<{
    state: ExamState;
    dispatch: React.Dispatch<Action>;
} | null>(null);

// Provider
export function ExamProvider({ children }: { children: ReactNode }) {
    const [state, dispatch] = useReducer(examReducer, initialState, () => getInitialState());

    useEffect(() => {
        const { apiKey, level, header, exercises, modelName, showSolutions, fontSize } = state;
        localStorage.setItem(STORAGE_KEY, JSON.stringify({ apiKey, level, header, exercises, modelName, showSolutions, fontSize }));
    }, [state]);

    return (
        <ExamContext.Provider value={{ state, dispatch }}>
            {children}
        </ExamContext.Provider>
    );
}

// Hook
export function useExam() {
    const context = useContext(ExamContext);
    if (!context) {
        throw new Error('useExam must be used within an ExamProvider');
    }
    return context;
}
