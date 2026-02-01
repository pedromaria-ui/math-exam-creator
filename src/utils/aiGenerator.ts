import { GoogleGenerativeAI } from "@google/generative-ai";

/**
 * Generates a full exam variant based on a PDF file.
 */
export async function generateVariantFromPdf(
    fileBase64: string,
    instructions: string,
    apiKey: string,
    modelName: string = "gemini-1.5-flash"
): Promise<{
    header: { institution: string; title: string; subtitle: string; date: string };
    exercises: any[]
}> {
    try {
        const genAI = new GoogleGenerativeAI(apiKey);
        const model = genAI.getGenerativeModel({
            model: modelName,
            generationConfig: { responseMimeType: "application/json" }
        });

        const systemPrompt = `
            Eres un profesor experto que recibe un PDF de un examen real.
            Tu tarea es:
            1. Analizar el examen y extraer: Institución, Título, Subtítulo y Fecha.
            2. Identificar todos los ejercicios.
            3. Para cada ejercicio, generar una VARIANTE SIMILAR pero con DATOS DIFERENTES (ej: cambia números, nombres, funciones).
            4. Instrucciones adicionales del usuario: "${instructions}"

            REGLAS CRÍTICAS:
            - Usa LaTeX ($ o $$) EXCLUSIVAMENTE para fórmulas y expresiones matemáticas.
            - Usa Markdown (**negrita**) para resaltar texto o títulos dentro de las soluciones. NUNCA uses \\textbf{...}.
            - NUNCA uses comandos de etiquetado como \\label o \\ref.
            - Para geometría, genera un 'svgDiagram' siguiendo las reglas de márgenes (40px) y siluetas realistas.
            - Idioma: Español.

            RESPONDE EXCLUSIVAMENTE CON ESTE JSON:
            {
              "header": { "institution": "...", "title": "...", "subtitle": "...", "date": "..." },
              "exercises": [
                {
                  "type": "algebra/geometry/etc",
                  "content": "...",
                  "solution": "...",
                  "svgDiagram": "...",
                  "subQuestions": []
                }
              ]
            }
        `;

        const result = await model.generateContent([
            systemPrompt,
            {
                inlineData: {
                    data: fileBase64,
                    mimeType: "application/pdf"
                }
            }
        ]);

        const response = await result.response;
        let text = response.text().trim();

        if (text.startsWith('```json')) {
            text = text.substring(7, text.lastIndexOf('```')).trim();
        } else if (text.startsWith('```')) {
            text = text.substring(3, text.lastIndexOf('```')).trim();
        }

        try {
            const parsed = JSON.parse(text);
            const clean = (s: string) => {
                if (!s) return '';
                return s
                    .replace(/\\(label|ref|tag)(\{[^}]*\}|[\w:]+)/g, '')
                    .replace(/^(\d+[\.\)]|([a-z]\s*[\.\)]))\s*/i, '')
                    .trim();
            };

            if (parsed.exercises) {
                parsed.exercises = parsed.exercises.map((ex: any) => ({
                    ...ex,
                    id: crypto.randomUUID(),
                    content: clean(ex.content || ''),
                    solution: clean(ex.solution || ''),
                    subQuestions: (ex.subQuestions || []).map((sq: any) => ({
                        ...sq,
                        id: crypto.randomUUID(),
                        content: clean(sq.content || ''),
                        solution: clean(sq.solution || '')
                    }))
                }));
            }
            return parsed;
        } catch (e) {
            console.warn("JSON Parse failed, attempting to fix backslashes...");
            const fixedText = text.replace(/(?<!\\)\\(?![\\\/"])/g, '\\\\');
            try {
                const parsed = JSON.parse(fixedText);
                const clean = (s: string) => {
                    if (!s) return '';
                    return s
                        .replace(/\\(label|ref|tag)(\{[^}]*\}|[\w:]+)/g, '')
                        .replace(/^(\d+[\.\)]|([a-z]\s*[\.\)]))\s*/i, '')
                        .trim();
                };
                if (parsed.exercises) {
                    parsed.exercises = parsed.exercises.map((ex: any) => ({
                        ...ex,
                        id: crypto.randomUUID(),
                        content: clean(ex.content || ''),
                        solution: clean(ex.solution || ''),
                        subQuestions: (ex.subQuestions || []).map((sq: any) => ({
                            ...sq,
                            id: crypto.randomUUID(),
                            content: clean(sq.content || ''),
                            solution: clean(sq.solution || '')
                        }))
                    }));
                }
                return parsed;
            } catch (e2) {
                throw new Error("La IA no pudo procesar el PDF correctamente. Intenta con un archivo más claro.");
            }
        }
    } catch (error: any) {
        console.error("PDF Scan Error:", error);
        throw new Error(error.message || "Error al procesar el PDF con Gemini.");
    }
}

/**
 * Generates a math exercise using Gemini AI.
 * @param prompt The user's description of the exercise.
 * @param apiKey The user's Google AI API Key.
 * @param modelName The Gemini model to use.
 * @returns An object containing the exercise and solution in LaTeX format.
 */
export async function generateExerciseWithAI(prompt: string, apiKey: string, modelName: string = "gemini-1.5-flash"): Promise<{ content: string; solution: string; svgDiagram?: string }> {
    try {
        const genAI = new GoogleGenerativeAI(apiKey);
        const model = genAI.getGenerativeModel({
            model: modelName,
            generationConfig: { responseMimeType: "application/json" }
        });

        const systemPrompt = `
            Eres un profesor experto en matemáticas. Genera UN ÚNICO ejercicio basado en la descripción suministrada.
            
            DEBES RESPONDER EXCLUSIVAMENTE CON UN OBJETO JSON VÁLIDO.
            Cualquier fallo en el formato JSON (como caracteres mal escapados) hará que el sistema falle.

            FORMATO REQUERIDO:
            {
              "content": "...",
              "solution": "...",
              "svgDiagram": "..."
            }

            REGLAS CRÍTICAS DE ESCAPE JSON:
            1. TODAS las barras invertidas (\\) de LaTeX deben estar doblemente escapadas (\\\\). 
               Ejemplo: "\\\\frac{a}{b}" es correcto, "\\frac{a}{b}" es INCORRECTO y romperá el JSON.
            2. Todas las comillas dobles (") dentro de las cadenas deben estar escapadas con barra invertida (\\").

            REGLAS DE CONTENIDO:
            1. Usa LaTeX ($ o $$) EXCLUSIVAMENTE para fórmulas matemáticas.
            2. Usa Markdown (**negrita**) para resaltar texto. NUNCA uses \\textbf o comandos similares de LaTeX para texto.
            3. MUY IMPORTANTE: NO USES LaTeX ($) dentro del 'svgDiagram'. Los navegadores NO renderizan LaTeX dentro de un SVG. Usa texto normal (ej: "α = 45°").
            4. LIMPIEZA DE LATEX: Prohibido usar comandos de etiquetado o referenciado como \\label{...}, \\ref{...}, \\tag{...} o entornos like {equation} que los incluyan. Usa solo LaTeX puro para presentar la matemática.
            5. El texto debe estar en Español.
            6. Si es geometría/trigonometría, incluye el SVG en 'svgDiagram'.
            7. FIDELIDAD DE DATOS (CRÍTICO):
               - DEBES observar estrictamente los valores numéricos y etiquetas del enunciado proporcionado. Si el usuario cambia un dato (ej: de 45° a 30°), el SVG y la solución DEBEN reflejar ese cambio exacto.
            8. CALIDAD DE LA SOLUCIÓN (CRÍTICO):
               - La 'solution' debe ser detallada y paso a paso (resolución pedagógica).
               - Debe ser matemáticamente exacta y coherente con los datos exactos del 'content'.
               - Incluye fórmulas intermedias y el resultado final claramente destacado.
            8. REGLAS ULTRA-ESTRICTAS PARA EL SVG:
               - MÁRGENES (CRÍTICO): Usa un viewBox amplio (ej: 0 0 400 250). Deja SIEMPRE al menos 40px de espacio libre entre los bordes del viewBox y CUALQUIER elemento (línea o texto).
               - REPRESENTACIÓN REALISTA: Torres con celosía, personas con formas básicas, etc.
               - ÁNGULOS: Arcos limpios sin relleno. No dibujes ángulos si son 0 o no tienen sentido.
               - ETIQUETAS: Sin solapamiento, centradas con text-anchor="middle".
            9. El SVG debe ser código puro <svg...></svg>. No incluyas bloques markdown.

            DESCRIPCIÓN DEL USUARIO: ${JSON.stringify(prompt)}
        `;

        const result = await model.generateContent(systemPrompt);
        const response = await result.response;
        let text = response.text().trim();

        // Fallback cleanup if the model ignores the "no markdown" rule
        if (text.startsWith('```json')) {
            text = text.substring(7, text.lastIndexOf('```')).trim();
        } else if (text.startsWith('```')) {
            text = text.substring(3, text.lastIndexOf('```')).trim();
        }

        try {
            const parsed = JSON.parse(text);
            // Robust cleanup 
            const clean = (s: string) => {
                if (!s) return '';
                return s
                    // Remove \label, \ref, \tag
                    .replace(/\\(label|ref|tag)(\{[^}]*\}|[\w:]+)/g, '')
                    // Remove leading numbers/letters like "1. ", "1) ", "a) ", "a. "
                    .replace(/^(\d+[\.\)]|([a-z]\s*[\.\)]))\s*/i, '')
                    .trim();
            };
            if (parsed.content) parsed.content = clean(parsed.content);
            if (parsed.solution) parsed.solution = clean(parsed.solution);
            return parsed;
        } catch (e) {
            console.warn("JSON Parse failed, attempting to fix backslashes...");
            // CRITICAL FIX: The AI often outputs \right which JSON parses as [Carriage Return] + "ight"
            // We need to escape backslashes that are NOT already escaped, EVEN if they are before r, n, t
            // because in LaTeX these are \right, \node, \theta, etc.
            const fixedText = text.replace(/(?<!\\)\\(?![\\\/"])/g, '\\\\');
            try {
                const parsed = JSON.parse(fixedText);
                const clean = (s: string) => {
                    if (!s) return '';
                    return s
                        .replace(/\\(label|ref|tag)(\{[^}]*\}|[\w:]+)/g, '')
                        .replace(/^(\d+[\.\)]|([a-z]\s*[\.\)]))\s*/i, '')
                        .trim();
                };
                if (parsed.content) parsed.content = clean(parsed.content);
                if (parsed.solution) parsed.solution = clean(parsed.solution);
                return parsed;
            } catch (e2) {
                console.error("Final JSON Parse failed:", fixedText);
                throw new Error("La IA generó un formato matemático que no pude procesar. Por favor, intenta de nuevo.");
            }
        }
    } catch (error: any) {
        console.error("AI Generation Error:", error);
        const msg = error.message || "";
        if (msg.includes("404")) {
            throw new Error(`El modelo "${modelName}" no está disponible (404).`);
        }
        if (msg.includes("429")) {
            throw new Error(`Cuota agotada para "${modelName}" (429).`);
        }
        throw new Error("Error de formato en la respuesta de la IA. Por favor, intenta de nuevo.");
    }
}

/**
 * Generates multiple sub-questions for a single topic.
 */
export async function generateMultipleExercisesWithAI(
    prompt: string,
    count: number,
    apiKey: string,
    modelName: string = "gemini-1.5-flash"
): Promise<{ content: string; solution: string }[]> {
    try {
        const genAI = new GoogleGenerativeAI(apiKey);
        const model = genAI.getGenerativeModel({
            model: modelName,
            generationConfig: { responseMimeType: "application/json" }
        });

        const systemPrompt = `
            Eres un profesor experto en matemáticas. Genera EXACTAMENTE ${count} apartados cortos relacionados con el tema.
            
            DEBES RESPONDER EXCLUSIVAMENTE CON UN ARRAY JSON VÁLIDO.
            
            REGLAS DE ESCAPE:
            - Escapa TODAS las barras invertidas de LaTeX como doble barra: \\\\
            - Ejemplo: "content": "Resuelve \\\\sqrt{x}"

            CONSIGNAS:
            1. Formato: [{"content": "...", "solution": "..."}]
            2. Idioma: Español.
            3. Tema: ${JSON.stringify(prompt)}
        `;

        const result = await model.generateContent(systemPrompt);
        const response = await result.response;
        let text = response.text().trim();

        if (text.startsWith('```json')) {
            text = text.substring(7, text.lastIndexOf('```')).trim();
        } else if (text.startsWith('```')) {
            text = text.substring(3, text.lastIndexOf('```')).trim();
        }

        try {
            const parsed = JSON.parse(text);
            const clean = (s: string) => {
                if (!s) return '';
                return s
                    .replace(/\\(label|ref|tag)(\{[^}]*\}|[\w:]+)/g, '')
                    .replace(/^(\d+[\.\)]|([a-z]\s*[\.\)]))\s*/i, '')
                    .trim();
            };
            return Array.isArray(parsed) ? parsed.map((ex: any) => ({
                content: clean(ex.content || ''),
                solution: clean(ex.solution || '')
            })) : [];
        } catch (e) {
            const fixedText = text.replace(/(?<!\\)\\(?![\\\/"])/g, '\\\\');
            try {
                const parsed = JSON.parse(fixedText);
                const clean = (s: string) => {
                    if (!s) return '';
                    return s
                        .replace(/\\(label|ref|tag)(\{[^}]*\}|[\w:]+)/g, '')
                        .replace(/^(\d+[\.\)]|([a-z]\s*[\.\)]))\s*/i, '')
                        .trim();
                };
                return Array.isArray(parsed) ? parsed.map((ex: any) => ({
                    content: clean(ex.content || ''),
                    solution: clean(ex.solution || '')
                })) : [];
            } catch (e2) {
                throw new Error("Error al procesar la lista de apartados. Intenta de nuevo.");
            }
        }
    } catch (error: any) {
        console.error("AI Multi-Generation Error:", error);
        throw new Error("Error al generar apartados. La IA devolvió un formato inválido.");
    }
}
