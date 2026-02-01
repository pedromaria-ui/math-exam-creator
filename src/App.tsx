import React from 'react';
import { ExamProvider, useExam } from './components/ExamContext';
import { MainLayout } from './components/MainLayout';
import { MathRenderer } from './components/MathRenderer';

import SetupScreen from './screens/SetupScreen';
import ManualCreator from './screens/ManualCreator';
import PdfImportScreen from './screens/PdfImportScreen';
import ExamPreview from './screens/ExamPreview';

// Placeholder components for screens
const WelcomeScreen = () => {
  const { dispatch } = useExam();
  return (
    <div className="flex flex-col items-center justify-center h-[60vh] text-center space-y-8">
      <h1 className="text-5xl font-extrabold text-slate-900 tracking-tight">
        Create Beautiful <span className="text-indigo-600">Math Exams</span>
      </h1>
      <p className="text-xl text-slate-600 max-w-2xl mx-auto">
        Professional tools for teachers. Design, format, and export mathematics examinations with ease.
        Featuring <MathRenderer content="$LaTeX$" className="font-mono text-indigo-500 font-bold mx-1" /> support.
      </p>
      <button
        onClick={() => dispatch({ type: 'NAVIGATE', payload: 'setup' })}
        className="bg-indigo-600 hover:bg-indigo-700 text-white px-8 py-4 rounded-xl text-lg font-semibold shadow-lg hover:shadow-xl transition-all transform hover:-translate-y-1"
      >
        Start Creating
      </button>
    </div>
  );
}

function AppContent() {
  const { state } = useExam();

  return (
    <MainLayout>
      {state.currentScreen === 'welcome' && <WelcomeScreen />}
      {state.currentScreen === 'setup' && <SetupScreen />}
      {state.currentScreen === 'pdf_import' && <PdfImportScreen />}
      {state.currentScreen === 'creator' && <ManualCreator />}
      {state.currentScreen === 'preview' && <ExamPreview />}
    </MainLayout>
  );
}

function App() {
  return (
    <ExamProvider>
      <AppContent />
    </ExamProvider>
  );
}

export default App;
