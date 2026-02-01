
/**
 * Simple keyword-based math generator.
 * In a real-world app, this could call an LLM API, but here we use template logic.
 */


const getRandomInt = (min: number, max: number) => Math.floor(Math.random() * (max - min + 1)) + min;

interface GeneratedExercise {
    content: string;
    solution: string;
}

const generateLimit = (prompt: string): GeneratedExercise => {
    const isInf = prompt.includes('inf');
    const variable = 'x';

    if (isInf) {
        const numCoeff = getRandomInt(2, 9);
        const denCoeff = getRandomInt(2, 9);
        const numExp = getRandomInt(2, 3);
        const denExp = numExp;

        return {
            content: `Calcula el siguiente límite: $ \\lim_{${variable} \\to \\infty} \\frac{${numCoeff}${variable}^${numExp} - ${getRandomInt(1, 9)}${variable} + 1}{${denCoeff}${variable}^${denExp} + ${getRandomInt(2, 5)}} $`,
            solution: `Como los grados del numerador y denominador son iguales (${numExp}), el límite es la razón de los coeficientes principales: $ \\frac{${numCoeff}}{${denCoeff}} $.`
        };
    } else {
        const target = getRandomInt(1, 3);
        const a = getRandomInt(1, 5);
        const b = getRandomInt(6, 9);

        return {
            content: `Resuelve el límite: $ \\lim_{${variable} \\to ${target}} \\frac{${variable}^2 + ${a - target}${variable} - ${a * target}}{${variable}^2 + ${b - target}${variable} - ${b * target}} $`,
            solution: `Factorizando: $ \\frac{(x-${target})(x+${a})}{(x-${target})(x+${b})} = \\frac{x+${a}}{x+${b}} $. Sustituyendo $x=${target}$, el límite es $ \\frac{${target}+${a}}{${target}+${b}} = \\frac{${target + a}}{${target + b}} $.`
        };
    }
};

const generateIntegral = (prompt: string): GeneratedExercise => {
    const isDef = prompt.includes('defined') || prompt.includes('definida');
    const a = getRandomInt(1, 5);
    const b = getRandomInt(1, 5);
    const exp = getRandomInt(2, 4);
    const constant = getRandomInt(1, 9);

    const poly = `${a}x^${exp} - ${b}x + ${constant}`;

    // Antiderivative: (a/(exp+1))x^(exp+1) - (b/2)x^2 + constant*x
    const anti = `\\frac{${a}}{${exp + 1}}x^{${exp + 1}} - \\frac{${b}}{2}x^2 + ${constant}x`;

    if (isDef) {
        const lower = getRandomInt(0, 2);
        const upper = getRandomInt(3, 5);
        return {
            content: `Calcula la integral definida: $ \\int_{${lower}}^{${upper}} (${poly}) \\, dx $`,
            solution: `La primitiva es $ F(x) = ${anti} $. Aplicando Barrow: $ F(${upper}) - F(${lower}) $.`
        };
    }
    return {
        content: `Halla la integral indefinida: $ \\int (${poly}) \\, dx $`,
        solution: `Integrando término a término: $ ${anti} + C $.`
    };
};

const generateExponential = (): GeneratedExercise => {
    const base = getRandomInt(2, 5);
    const targetExp = getRandomInt(2, 4);
    const resultVal = Math.pow(base, targetExp);
    const a = getRandomInt(1, 3);

    return {
        content: `Resuelve la ecuación exponencial: $ ${base}^{x + ${a}} = ${resultVal * Math.pow(base, a)} $`,
        solution: `Ponemos ambos miembros en base ${base}: $ ${base}^{x+${a}} = ${base}^{${targetExp + a}} \\implies x+${a} = ${targetExp + a} \\implies x = ${targetExp} $.`
    };
};

const generateLogarithmic = (prompt: string): GeneratedExercise => {
    const isComplex = prompt.includes('varios') || prompt.includes('suma') || prompt.includes(' resta');
    const base = getRandomInt(2, 5);
    const a = getRandomInt(1, 9);
    const b = getRandomInt(1, 3);
    const result = Math.pow(base, b) - a;

    if (isComplex) {
        return {
            content: `Resuelve: $ \\log_{${base}}(x + ${a}) + \\log_{${base}}(2) = \\log_{${base}}(20) $`,
            solution: `Usando propiedades: $ \\log_{${base}}(2(x+${a})) = \\log_{${base}}(20) \\implies 2x + ${2 * a} = 20 \\implies x = ${10 - a} $.`
        };
    }

    return {
        content: `Resuelve la ecuación logarítmica: $ \\log_{${base}}(x + ${a}) = ${b} $`,
        solution: `Aplicando la definición: $ x + ${a} = ${base}^${b} = ${Math.pow(base, b)} \\implies x = ${result} $.`
    };
};

const generateIrrational = (prompt: string): GeneratedExercise => {
    const hasXOutside = prompt.includes('fuera') || prompt.includes(' x ') || prompt.includes('vari');
    const a = getRandomInt(1, 9);
    const res = getRandomInt(2, 6);

    if (hasXOutside) {
        const sol = getRandomInt(4, 7);
        const c = getRandomInt(1, 3);
        const k = sol - c;
        const kSq = k * k;
        const A = getRandomInt(1, 3);
        const B = kSq - A * sol;
        const signB = B >= 0 ? '+' : '-';
        const absB = Math.abs(B);

        return {
            content: `Resuelve la ecuación irracional: $ \\sqrt{${A === 1 ? '' : A}x ${signB} ${absB}} = x - ${c} $`,
            solution: `Elevando al cuadrado: $ ${A === 1 ? '' : A}x ${signB} ${absB} = (x - ${c})^2 $. Resolviendo la ecuación de segundo grado, obtenemos $ x = ${sol} $.`
        };
    }

    return {
        content: `Resuelve la ecuación irracional: $ \\sqrt{x + ${a}} = ${res} $`,
        solution: `Elevando al cuadrado: $ x + ${a} = ${res * res} \\implies x = ${res * res - a} $.`
    };
};

const generateRational = (): GeneratedExercise => {
    const a = getRandomInt(2, 5);
    const b = getRandomInt(1, 4);
    const c = getRandomInt(1, 3);
    return {
        content: `Resuelve la ecuación racional: $ \\frac{${a}}{x + ${b}} = ${c} $`,
        solution: `$ ${a} = ${c}(x + ${b}) = ${c}x + ${c * b} \\implies ${c}x = ${a - c * b} \\implies x = ${((a - c * b) / c).toFixed(2)} $.`
    };
};

const generateTrig = (): GeneratedExercise => {
    const funcs = [
        { name: '\\sin', sols: ['0^\\circ', '30^\\circ', '45^\\circ', '60^\\circ', '90^\\circ'], vals: ['0', '1/2', '\\frac{\\sqrt{2}}{2}', '\\frac{\\sqrt{3}}{2}', '1'] },
        { name: '\\cos', sols: ['90^\\circ', '60^\\circ', '45^\\circ', '30^\\circ', '0^\\circ'], vals: ['0', '1/2', '\\frac{\\sqrt{2}}{2}', '\\frac{\\sqrt{3}}{2}', '1'] }
    ];
    const pick = getRandomInt(0, 1);
    const valIdx = getRandomInt(0, 4);
    const f = funcs[pick];

    return {
        content: `Halla el valor de $x$ en el primer cuadrante: $ ${f.name}(x) = ${f.vals[valIdx]} $`,
        solution: `Por ángulos notables, $ x = ${f.sols[valIdx]} $.`
    };
};

const generateEquation = (prompt: string): GeneratedExercise => {
    if (prompt.includes('expon')) return generateExponential();
    if (prompt.includes('log')) return generateLogarithmic(prompt);
    if (prompt.includes('irra')) return generateIrrational(prompt);
    if (prompt.includes('racio')) return generateRational();
    if (prompt.includes('trigo')) return generateTrig();

    const a = getRandomInt(1, 2);
    const sol1 = getRandomInt(-5, 5);
    const sol2 = getRandomInt(-5, 5);
    // a(x-s1)(x-s2) = a(x^2 - (s1+s2)x + s1*s2)
    const b = -a * (sol1 + sol2);
    const c = a * sol1 * sol2;

    return {
        content: `Resuelve la ecuación: $ ${a === 1 ? '' : a}x^2 ${b >= 0 ? '+' : ''}${b}x ${c >= 0 ? '+' : ''}${c} = 0 $`,
        solution: `Factorizando: $ ${a === 1 ? '' : a}(x ${sol1 >= 0 ? '-' : '+'}${Math.abs(sol1)})(x ${sol2 >= 0 ? '-' : '+'}${Math.abs(sol2)}) = 0 $. Soluciones: $ x_1 = ${sol1}, x_2 = ${sol2} $.`
    };
};

const generateSystem = (prompt: string): GeneratedExercise => {
    const is3x3 = prompt.includes('tres') || prompt.includes('3');
    const size = is3x3 ? 3 : 2;
    const vars = size === 3 ? ['x', 'y', 'z'] : ['x', 'y'];
    const solX = getRandomInt(-4, 4);
    const solY = getRandomInt(-4, 4);
    const solZ = size === 3 ? getRandomInt(-4, 4) : 0;
    const solutions = [solX, solY, solZ];

    const generateEquationString = (coeffs: number[], constant: number) => {
        const terms: string[] = [];
        vars.forEach((v, idx) => {
            const coeff = coeffs[idx];
            if (coeff === 0) return;
            let term = coeff === 1 ? v : coeff === -1 ? `-${v}` : `${coeff}${v}`;
            terms.push(term);
        });
        let result = terms[0];
        for (let i = 1; i < terms.length; i++) {
            result += terms[i].startsWith('-') ? ` - ${terms[i].substring(1)}` : ` + ${terms[i]}`;
        }
        return result + ` = ${constant}`;
    };

    const equations: string[] = [];
    for (let i = 0; i < size; i++) {
        const coeffs = vars.map(() => getRandomInt(-4, 4));
        let constant = 0;
        coeffs.forEach((c, idx) => { constant += c * solutions[idx]; });
        equations.push(generateEquationString(coeffs, constant));
    }

    return {
        content: `Resuelve el sistema de ecuaciones:
$$ \\begin{cases} ${equations.join(' \\\\ ')} \\end{cases} $$`,
        solution: `Resolviendo por el método deseado (sustitución, igualación o reducción), obtenemos: $ x = ${solX}, y = ${solY}${size === 3 ? `, z = ${solZ}` : ''} $.`
    };
};

const generateMatrix = (prompt: string): GeneratedExercise => {
    const isMult = prompt.includes('multi') || prompt.includes('producto');
    const size = 2; // Always 2x2 for simple solutions
    const values = Array.from({ length: size * size }, () => getRandomInt(-3, 3));

    const createMat = (v: number[]) => `\\begin{pmatrix} ${v[0]} & ${v[1]} \\\\ ${v[2]} & ${v[3]} \\end{pmatrix}`;

    if (isMult) {
        const values2 = Array.from({ length: 4 }, () => getRandomInt(-3, 3));
        const res = [
            values[0] * values2[0] + values[1] * values2[2], values[0] * values2[1] + values[1] * values2[3],
            values[2] * values2[0] + values[3] * values2[2], values[2] * values2[1] + values[3] * values2[3]
        ];
        return {
            content: `Multiplica las matrices $ A = ${createMat(values)} $ y $ B = ${createMat(values2)} $.`,
            solution: `$ A \\cdot B = ${createMat(res)} $.`
        };
    }

    const det = values[0] * values[3] - values[1] * values[2];
    return {
        content: `Calcula el determinante de la matriz $ A = ${createMat(values)} $.`,
        solution: `$ |A| = (${values[0]} \\cdot ${values[3]}) - (${values[1]} \\cdot ${values[2]}) = ${det} $.`
    };
};

export const generateQuestion = (input: string): GeneratedExercise => {
    const prompt = input.toLowerCase();

    if (prompt.includes('sistema')) return generateSystem(prompt);
    if (prompt.includes('lim') || prompt.includes('lím')) return generateLimit(prompt);
    if (prompt.includes('int')) return generateIntegral(prompt);
    if (prompt.includes('matri') || prompt.includes('deter')) return generateMatrix(prompt);
    if (prompt.includes('expon')) return generateExponential();
    if (prompt.includes('log')) return generateLogarithmic(prompt);
    if (prompt.includes('irra')) return generateIrrational(prompt);
    if (prompt.includes('racio')) return generateRational();
    if (prompt.includes('trigo')) return generateTrig();
    if (prompt.includes('ecuacion') || prompt.includes('equation')) return generateEquation(prompt);

    return {
        content: `Ejercicio generado (${input}): $ x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a} $`,
        solution: "Aplica la fórmula general de la ecuación de segundo grado."
    };
};

export const generateMultipleQuestions = (input: string, count: number): GeneratedExercise[] => {
    return Array.from({ length: count }, () => generateQuestion(input));
};
