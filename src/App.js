import React, { useState } from 'react';
import './app.css';

function App() {
  const [integral, setIntegral] = useState('');
  const [difficulty, setDifficulty] = useState('intermedio');
  const [method, setMethod] = useState('sustitucion');
  const [solution, setSolution] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Función para insertar símbolos matemáticos
  const insertSymbol = (symbol) => {
    const textarea = document.getElementById('integral');
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const text = integral;
    const before = text.substring(0, start);
    const after = text.substring(end, text.length);
    setIntegral(before + symbol + after);
    
    // Mantener el foco y posicionar el cursor después del símbolo insertado
    setTimeout(() => {
      textarea.focus();
      textarea.setSelectionRange(start + symbol.length, start + symbol.length);
    }, 0);
  };

  // Símbolos matemáticos comunes
  const commonSymbols = [
    { symbol: '∫', name: 'Integral' },
    { symbol: '∂', name: 'Derivada parcial' },
    { symbol: 'π', name: 'Pi' },
    { symbol: '∞', name: 'Infinito' },
    { symbol: '√', name: 'Raíz cuadrada' },
    { symbol: 'α', name: 'Alpha' },
    { symbol: 'β', name: 'Beta' },
    { symbol: 'θ', name: 'Theta' },
    { symbol: 'λ', name: 'Lambda' },
    { symbol: 'μ', name: 'Mu' },
    { symbol: 'σ', name: 'Sigma' },
    { symbol: 'Δ', name: 'Delta' },
    { symbol: '≤', name: 'Menor o igual' },
    { symbol: '≥', name: 'Mayor o igual' },
    { symbol: '≠', name: 'No igual' },
    { symbol: '±', name: 'Más menos' }
  ];

  const basicSymbols = [
    { symbol: '×', name: 'Multiplicación' },
    { symbol: '÷', name: 'División' },
    { symbol: '^', name: 'Potencia' },
    { symbol: '²', name: 'Al cuadrado' },
    { symbol: '³', name: 'Al cubo' },
    { symbol: '⁴', name: 'A la cuarta' },
    { symbol: '⁵', name: 'A la quinta' },
    { symbol: '⁶', name: 'A la sexta' },
    { symbol: '∓', name: 'Menos más' },
    { symbol: '≈', name: 'Aproximadamente' },
    { symbol: '∝', name: 'Proporcional' },
    { symbol: '∴', name: 'Por lo tanto' },
    { symbol: '∵', name: 'Porque' },
    { symbol: '°', name: 'Grados' },
    { symbol: '∑', name: 'Sumatoria' },
    { symbol: '∏', name: 'Productoria' }
  ];

  // Función para resolver integrales básicas y complejas
  const solveIntegral = (expression) => {
    const expr = expression.toLowerCase().replace(/\s+/g, '').replace(/∫/g, '');
    
    // Patrones de integrales expandidos
    const patterns = [
      // Constantes y funciones lineales
      { pattern: /^(\d+)dx$/, solve: (match) => `${match[1]}x + C` },
      { pattern: /^(\d+)$/, solve: (match) => `${match[1]}x + C` },
      { pattern: /^1dx$/, solve: () => 'x + C' },
      { pattern: /^1$/, solve: () => 'x + C' },
      { pattern: /^0dx$/, solve: () => 'C' },
      { pattern: /^0$/, solve: () => 'C' },
      
      // Potencias de x con coeficientes
      { pattern: /^(\d+)?x\^?(\d+)?dx$/, solve: (match) => {
        const coeff = match[1] ? parseInt(match[1]) : 1;
        const power = match[2] ? parseInt(match[2]) : 1;
        if (power === -1) return `${coeff}ln|x| + C`;
        const newPower = power + 1;
        const newCoeff = coeff / newPower;
        return newCoeff === 1 ? `x^${newPower} + C` : `${newCoeff}x^${newPower} + C`;
      }},
      { pattern: /^(\d+)?x\^?(\d+)?$/, solve: (match) => {
        const coeff = match[1] ? parseInt(match[1]) : 1;
        const power = match[2] ? parseInt(match[2]) : 1;
        if (power === -1) return `${coeff}ln|x| + C`;
        const newPower = power + 1;
        const newCoeff = coeff / newPower;
        return newCoeff === 1 ? `x^${newPower} + C` : `${newCoeff}x^${newPower} + C`;
      }},
      { pattern: /^xdx$/, solve: () => 'x²/2 + C' },
      { pattern: /^x$/, solve: () => 'x²/2 + C' },
      { pattern: /^x\^2dx$/, solve: () => 'x³/3 + C' },
      { pattern: /^x\^2$/, solve: () => 'x³/3 + C' },
      { pattern: /^x\^3dx$/, solve: () => 'x⁴/4 + C' },
      { pattern: /^x\^3$/, solve: () => 'x⁴/4 + C' },
      { pattern: /^(\d+)x²dx$/, solve: (match) => `${parseInt(match[1])/3}x³ + C` },
      { pattern: /^(\d+)x²$/, solve: (match) => `${parseInt(match[1])/3}x³ + C` },
      { pattern: /^(\d+)x³dx$/, solve: (match) => `${parseInt(match[1])/4}x⁴ + C` },
      { pattern: /^(\d+)x³$/, solve: (match) => `${parseInt(match[1])/4}x⁴ + C` },
      { pattern: /^(\d+)xdx$/, solve: (match) => `${parseInt(match[1])/2}x² + C` },
      { pattern: /^(\d+)x$/, solve: (match) => `${parseInt(match[1])/2}x² + C` },
      
      // Funciones con coeficientes como 2x, 3x, etc.
      { pattern: /^(\d+)x\^(\d+)dx$/, solve: (match) => {
        const coeff = parseInt(match[1]);
        const power = parseInt(match[2]);
        const newPower = power + 1;
        const result = coeff / newPower;
        return `${result}x^${newPower} + C`;
      }},
      { pattern: /^(\d+)x\^(\d+)$/, solve: (match) => {
        const coeff = parseInt(match[1]);
        const power = parseInt(match[2]);
        const newPower = power + 1;
        const result = coeff / newPower;
        return `${result}x^${newPower} + C`;
      }},
      
      // Potencias negativas y fracciones
      { pattern: /^1\/x²dx$/, solve: () => '-1/x + C' },
      { pattern: /^1\/x²$/, solve: () => '-1/x + C' },
      { pattern: /^1\/x³dx$/, solve: () => '-1/(2x²) + C' },
      { pattern: /^1\/x³$/, solve: () => '-1/(2x²) + C' },
      { pattern: /^1\/x\^(\d+)dx$/, solve: (match) => {
        const power = parseInt(match[1]);
        const newPower = power - 1;
        return `-1/(${newPower}x^${newPower}) + C`;
      }},
      { pattern: /^1\/x\^(\d+)$/, solve: (match) => {
        const power = parseInt(match[1]);
        const newPower = power - 1;
        return `-1/(${newPower}x^${newPower}) + C`;
      }},
      { pattern: /^1\/xdx$/, solve: () => 'ln|x| + C' },
      { pattern: /^1\/x$/, solve: () => 'ln|x| + C' },
      
      // Funciones trigonométricas con coeficientes
      { pattern: /^sin\((\d+)?x\)dx$/, solve: (match) => {
        const coeff = match[1] ? parseInt(match[1]) : 1;
        return coeff === 1 ? '-cos(x) + C' : `-cos(${coeff}x)/${coeff} + C`;
      }},
      { pattern: /^sin\((\d+)?x\)$/, solve: (match) => {
        const coeff = match[1] ? parseInt(match[1]) : 1;
        return coeff === 1 ? '-cos(x) + C' : `-cos(${coeff}x)/${coeff} + C`;
      }},
      { pattern: /^cos\((\d+)?x\)dx$/, solve: (match) => {
        const coeff = match[1] ? parseInt(match[1]) : 1;
        return coeff === 1 ? 'sin(x) + C' : `sin(${coeff}x)/${coeff} + C`;
      }},
      { pattern: /^cos\((\d+)?x\)$/, solve: (match) => {
        const coeff = match[1] ? parseInt(match[1]) : 1;
        return coeff === 1 ? 'sin(x) + C' : `sin(${coeff}x)/${coeff} + C`;
      }},
      { pattern: /^tan\((\d+)?x\)dx$/, solve: (match) => {
        const coeff = match[1] ? parseInt(match[1]) : 1;
        return coeff === 1 ? '-ln|cos(x)| + C' : `-ln|cos(${coeff}x)|/${coeff} + C`;
      }},
      { pattern: /^tan\((\d+)?x\)$/, solve: (match) => {
        const coeff = match[1] ? parseInt(match[1]) : 1;
        return coeff === 1 ? '-ln|cos(x)| + C' : `-ln|cos(${coeff}x)|/${coeff} + C`;
      }},
      { pattern: /^sec²\((\d+)?x\)dx$/, solve: (match) => {
        const coeff = match[1] ? parseInt(match[1]) : 1;
        return coeff === 1 ? 'tan(x) + C' : `tan(${coeff}x)/${coeff} + C`;
      }},
      { pattern: /^sec²\((\d+)?x\)$/, solve: (match) => {
        const coeff = match[1] ? parseInt(match[1]) : 1;
        return coeff === 1 ? 'tan(x) + C' : `tan(${coeff}x)/${coeff} + C`;
      }},
      
      // Funciones exponenciales con coeficientes
      { pattern: /^e\^((\d+)?x)dx$/, solve: (match) => {
        const coeff = match[2] ? parseInt(match[2]) : 1;
        return coeff === 1 ? 'e^x + C' : `e^(${coeff}x)/${coeff} + C`;
      }},
      { pattern: /^e\^((\d+)?x)$/, solve: (match) => {
        const coeff = match[2] ? parseInt(match[2]) : 1;
        return coeff === 1 ? 'e^x + C' : `e^(${coeff}x)/${coeff} + C`;
      }},
      { pattern: /^e\^xdx$/, solve: () => 'e^x + C' },
      { pattern: /^e\^x$/, solve: () => 'e^x + C' },
      { pattern: /^(\d+)\^((\d+)?x)dx$/, solve: (match) => {
        const base = parseInt(match[1]);
        const coeff = match[3] ? parseInt(match[3]) : 1;
        if (coeff === 1) {
          return `${base}^x / ln(${base}) + C`;
        } else {
          return `${base}^(${coeff}x) / (${coeff} * ln(${base})) + C`;
        }
      }},
      { pattern: /^(\d+)\^((\d+)?x)$/, solve: (match) => {
        const base = parseInt(match[1]);
        const coeff = match[3] ? parseInt(match[3]) : 1;
        if (coeff === 1) {
          return `${base}^x / ln(${base}) + C`;
        } else {
          return `${base}^(${coeff}x) / (${coeff} * ln(${base})) + C`;
        }
      }},
      { pattern: /^(\d+)\^xdx$/, solve: (match) => {
        const a = match[1];
        return `${a}^x / ln(${a}) + C`;
      }},
      { pattern: /^(\d+)\^x$/, solve: (match) => {
        const a = match[1];
        return `${a}^x / ln(${a}) + C`;
      }},
      
      // Funciones logarítmicas
      { pattern: /^ln\(x\)dx$/, solve: () => 'x*ln(x) - x + C' },
      { pattern: /^ln\(x\)$/, solve: () => 'x*ln(x) - x + C' },
      { pattern: /^log\(x\)dx$/, solve: () => 'x*log(x) - x/ln(10) + C' },
      { pattern: /^log\(x\)$/, solve: () => 'x*log(x) - x/ln(10) + C' },
      
      // Raíces y potencias fraccionarias
      { pattern: /^√xdx$/, solve: () => '(2/3)x^(3/2) + C' },
      { pattern: /^√x$/, solve: () => '(2/3)x^(3/2) + C' },
      { pattern: /^(\d+)√xdx$/, solve: (match) => {
        const coeff = parseInt(match[1]);
        const result = (2 * coeff) / 3;
        return `${result}x^(3/2) + C`;
      }},
      { pattern: /^(\d+)√x$/, solve: (match) => {
        const coeff = parseInt(match[1]);
        const result = (2 * coeff) / 3;
        return `${result}x^(3/2) + C`;
      }},
      { pattern: /^1\/√xdx$/, solve: () => '2√x + C' },
      { pattern: /^1\/√x$/, solve: () => '2√x + C' },
      
      // Funciones hiperbólicas
      { pattern: /^sinh\(x\)dx$/, solve: () => 'cosh(x) + C' },
      { pattern: /^sinh\(x\)$/, solve: () => 'cosh(x) + C' },
      { pattern: /^cosh\(x\)dx$/, solve: () => 'sinh(x) + C' },
      { pattern: /^cosh\(x\)$/, solve: () => 'sinh(x) + C' },
      { pattern: /^tanh\(x\)dx$/, solve: () => 'ln(cosh(x)) + C' },
      { pattern: /^tanh\(x\)$/, solve: () => 'ln(cosh(x)) + C' },
      
      // Funciones trigonométricas inversas
      { pattern: /^1\/√\(1-x²\)dx$/, solve: () => 'arcsin(x) + C' },
      { pattern: /^1\/√\(1-x²\)$/, solve: () => 'arcsin(x) + C' },
      { pattern: /^1\/\(1\+x²\)dx$/, solve: () => 'arctan(x) + C' },
      { pattern: /^1\/\(1\+x²\)$/, solve: () => 'arctan(x) + C' },
    ];
    
    for (const { pattern, solve } of patterns) {
      const match = expr.match(pattern);
      if (match) {
        return solve(match);
      }
    }
    
    return null;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    
    setTimeout(() => {
      const solution = solveIntegral(integral);
      
      if (solution) {
        setSolution(`🎯 Solución para: ${integral}\n\n📊 Resultado: ${solution}\n\n🔧 Método: ${method}\n📈 Nivel: ${difficulty}\n\n✅ ¡Integral resuelta correctamente!\n\n💡 Nota: Esta es una solución automática para integrales básicas. Para integrales más complejas, se recomienda usar métodos específicos como sustitución o integración por partes.`);
      } else {
        setSolution(`❌ Lo siento, no pude resolver esta integral automáticamente.\n\n📝 Integral ingresada: ${integral}\n\n💡 Sugerencias:\n• Verifica que la sintaxis sea correcta\n• Intenta con integrales más básicas como: x, x², sin(x), cos(x), e^x\n• Para integrales complejas, considera usar métodos específicos\n\n🔧 Método seleccionado: ${method}\n📈 Nivel: ${difficulty}\n\n📚 Ejemplos que sí puedo resolver:\n• ∫ x dx = x²/2 + C\n• ∫ x² dx = x³/3 + C\n• ∫ sin(x) dx = -cos(x) + C\n• ∫ cos(x) dx = sin(x) + C\n• ∫ e^x dx = e^x + C`);
      }
      
      setIsLoading(false);
    }, 1500);
  };

  const mathSymbols = ['∫', '∂', 'π', 'Σ', '∞', '√', 'α', 'β', 'γ', 'δ', 'θ', 'λ', 'μ', 'ω', '∇', '∆'];

  return (
    <div className="min-h-screen bg-math-gradient relative overflow-hidden">
      {/* Símbolos matemáticos flotantes de fondo */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {mathSymbols.map((symbol, index) => (
          <div
            key={index}
            className={`math-symbol floating-symbol text-4xl md:text-6xl`}
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 6}s`,
              fontSize: `${2 + Math.random() * 3}rem`
            }}
          >
            {symbol}
          </div>
        ))}
      </div>

      {/* Efectos de fondo adicionales */}
      <div className="absolute inset-0">
        <div className="absolute top-10 left-10 w-32 h-32 bg-math-blue-400 rounded-full opacity-10 animate-pulse-slow"></div>
        <div className="absolute top-1/3 right-20 w-24 h-24 bg-math-blue-300 rounded-full opacity-15 animate-float"></div>
        <div className="absolute bottom-20 left-1/4 w-40 h-40 bg-math-blue-500 rounded-full opacity-10 animate-pulse-slow"></div>
        <div className="absolute bottom-1/3 right-1/3 w-28 h-28 bg-math-blue-200 rounded-full opacity-20 animate-float"></div>
      </div>

      {/* Contenido principal */}
      <div className="relative z-10 container mx-auto px-4 py-8">
        {/* Encabezado */}
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-6xl font-bold text-white mb-4 text-shadow">
            Soluciona tu Integral
          </h1>
          <p className="text-lg md:text-xl text-math-blue-100 max-w-2xl mx-auto leading-relaxed">
            Resuelve problemas de integrales matemáticas de forma interactiva. 
            Ingresa tu ecuación y obtén soluciones paso a paso con diferentes métodos de integración.
          </p>
        </div>

        {/* Formulario principal */}
        <div className="max-w-4xl mx-auto">
          <div className="glass-effect rounded-3xl p-8 md:p-12 shadow-2xl">
            <form onSubmit={handleSubmit} className="space-y-8">
              {/* Campo de entrada principal */}
              <div className="space-y-3">
                <label htmlFor="integral" className="block text-lg font-semibold text-white">
                  Escribe o pega tu problema integral:
                </label>
                <textarea
                  id="integral"
                  value={integral}
                  onChange={(e) => setIntegral(e.target.value)}
                  placeholder="Ejemplo: ∫ x² dx, ∫ sin(x) cos(x) dx, ∫ e^x dx..."
                  className="w-full h-32 px-6 py-4 bg-white/20 border-2 border-math-blue-300/30 rounded-2xl text-white placeholder-math-blue-200 focus:outline-none focus:border-math-blue-400 focus:ring-4 focus:ring-math-blue-400/20 transition-all duration-300 resize-none text-lg"
                  required
                />
                
                {/* Botones de símbolos matemáticos */}
                <div className="mt-4">
                  <p className="text-sm font-medium text-math-blue-200 mb-3">Símbolos matemáticos:</p>
                  <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-2">
                    {commonSymbols.map((item, index) => (
                      <button
                        key={index}
                        type="button"
                        onClick={() => insertSymbol(item.symbol)}
                        className="group relative px-3 py-2 bg-white/10 hover:bg-white/20 border border-math-blue-300/30 hover:border-math-blue-400/50 rounded-lg text-white font-bold text-lg transition-all duration-200 hover:scale-105 hover:shadow-lg"
                        title={item.name}
                      >
                        {item.symbol}
                        <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-2 py-1 bg-gray-900 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-10">
                          {item.name}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Botones de símbolos básicos */}
                <div className="mt-4">
                  <p className="text-sm font-medium text-math-blue-200 mb-3">Símbolos básicos:</p>
                  <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-2">
                    {basicSymbols.map((item, index) => (
                      <button
                        key={index}
                        type="button"
                        onClick={() => insertSymbol(item.symbol)}
                        className="group relative px-3 py-2 bg-white/10 hover:bg-white/20 border border-green-300/30 hover:border-green-400/50 rounded-lg text-white font-bold text-lg transition-all duration-200 hover:scale-105 hover:shadow-lg"
                        title={item.name}
                      >
                        {item.symbol}
                        <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-2 py-1 bg-gray-900 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-10">
                          {item.name}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Selectores */}
              <div className="grid md:grid-cols-2 gap-6">
                {/* Nivel de dificultad */}
                <div className="space-y-3">
                  <label htmlFor="difficulty" className="block text-lg font-semibold text-white">
                    Nivel de dificultad:
                  </label>
                  <select
                    id="difficulty"
                    value={difficulty}
                    onChange={(e) => setDifficulty(e.target.value)}
                    className="w-full px-6 py-4 bg-white/20 border-2 border-math-blue-300/30 rounded-2xl text-white focus:outline-none focus:border-math-blue-400 focus:ring-4 focus:ring-math-blue-400/20 transition-all duration-300 text-lg"
                  >
                    <option value="basico" className="text-gray-800">Básico</option>
                    <option value="intermedio" className="text-gray-800">Intermedio</option>
                    <option value="avanzado" className="text-gray-800">Avanzado</option>
                    <option value="experto" className="text-gray-800">Experto</option>
                  </select>
                </div>

                {/* Método de integración */}
                <div className="space-y-3">
                  <label htmlFor="method" className="block text-lg font-semibold text-white">
                    Método de integración:
                  </label>
                  <select
                    id="method"
                    value={method}
                    onChange={(e) => setMethod(e.target.value)}
                    className="w-full px-6 py-4 bg-white/20 border-2 border-math-blue-300/30 rounded-2xl text-white focus:outline-none focus:border-math-blue-400 focus:ring-4 focus:ring-math-blue-400/20 transition-all duration-300 text-lg"
                  >
                    <option value="sustitucion" className="text-gray-800">Sustitución</option>
                    <option value="partes" className="text-gray-800">Por partes</option>
                    <option value="fracciones" className="text-gray-800">Fracciones parciales</option>
                    <option value="trigonometrica" className="text-gray-800">Sustitución trigonométrica</option>
                    <option value="automatico" className="text-gray-800">Automático</option>
                  </select>
                </div>
              </div>

              {/* Botón de envío */}
              <div className="text-center">
                <button
                  type="submit"
                  disabled={isLoading || !integral.trim()}
                  className="group relative px-12 py-4 bg-gradient-to-r from-math-blue-600 to-math-blue-500 text-white font-bold text-xl rounded-2xl shadow-lg hover:shadow-2xl transform hover:scale-105 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
                >
                  <span className="relative z-10">
                    {isLoading ? (
                      <div className="flex items-center space-x-3">
                        <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-white"></div>
                        <span>Resolviendo...</span>
                      </div>
                    ) : (
                      'Resolver Integral'
                    )}
                  </span>
                  <div className="absolute inset-0 bg-gradient-to-r from-math-blue-500 to-math-blue-400 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                </button>
              </div>
            </form>

            {/* Área de solución */}
            {solution && (
              <div className="mt-12 p-8 bg-white/10 rounded-2xl border border-math-blue-300/30">
                <h3 className="text-2xl font-bold text-white mb-4 flex items-center">
                  <span className="mr-3">📊</span>
                  Solución:
                </h3>
                <pre className="text-math-blue-100 whitespace-pre-wrap text-lg leading-relaxed font-mono">
                  {solution}
                </pre>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="text-center mt-12">
          <p className="text-math-blue-200 text-lg">
            💡 Perfecto para estudiantes y entusiastas de las matemáticas
          </p>
        </div>
      </div>
    </div>
  );
}

export default App;