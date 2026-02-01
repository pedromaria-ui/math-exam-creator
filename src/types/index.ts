export type EducationLevel = '1ESO' | '2ESO' | '3ESO' | '4ESO' | '1BACH' | '2BACH' | 'UNI' | null;

export type ExamMode = 'manual' | 'pdf' | null;

export interface ExamHeader {
    institution: string;
    title: string;
    subtitle: string;
    date: string;
    logoUrl?: string; // Optional for now
}

export type QuestionType = 'algebra' | 'calculus' | 'geometry' | 'statistics' | 'other';

export interface SubQuestion {
    id: string;
    content: string; // Formatting with LaTeX support
    solution?: string;
    points: number;
}

export interface Exercise {
    id: string;
    type: QuestionType;
    title?: string;
    content: string; // The main question text/latex
    solution?: string;
    subQuestions: SubQuestion[];
    isExpanded?: boolean; // For UI state in the editor
    showSolution?: boolean;
    imageUrl?: string;
    svgDiagram?: string;
}

export interface ExamState {
    level: EducationLevel;
    mode: ExamMode;
    header: ExamHeader;
    exercises: Exercise[];
    currentScreen: 'welcome' | 'setup' | 'pdf_import' | 'creator' | 'preview';
    apiKey?: string;
    modelName?: string;
    showSolutions: boolean;
    fontSize: number;
}
