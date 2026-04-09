'use client';
import { useState } from 'react';

export default function Home() {
  const [form, setForm] = useState({
    goal: '',
    gender: '',
    age: '',
    height: '',
    weight: '',
    level: '',
    days: '',
    time: '',
    targetZones: '',
    location: '',
    posture: 'none'
  });

  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  const exportPDF = async () => {
    const element = document.getElementById('results-container');
    if (!element) return;
    
    // Importazione dinamica per evitare problemi con SSR in Next.js
    const html2pdf = (await import('html2pdf.js')).default;
    
    const opt = {
      margin:       [0.3, 0.3, 0.3, 0.3],
      filename:     'AI_Fitness_Plan_Personalizzato.pdf',
      image:        { type: 'jpeg', quality: 0.98 },
      html2canvas:  { scale: 2, useCORS: true },
      jsPDF:        { unit: 'in', format: 'a4', orientation: 'portrait' }
    };
    
    html2pdf().set(opt).from(element).save();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch('http://localhost:3001/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(form)
      });
      const data = await res.json();
      setResult(data);
    } catch (error) {
      console.error("Errore di connessione al server:", error);
      alert("Impossibile connettersi al Server. Assicurati che il backend sia avviato sulla porta 3001.");
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 font-sans p-4 sm:p-8 md:p-12">
      <div className="max-w-4xl mx-auto">
        <header className="mb-10 text-center">
          <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-indigo-600 mb-3">
            AI Fitness & Posture
          </h1>
          <p className="text-gray-500 text-lg">Il tuo assistente intelligente per l'allenamento perfetto.</p>
        </header>

        <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-xl p-6 sm:p-10 mb-10 space-y-6 border border-gray-100">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            
            <div className="space-y-2">
              <label className="text-sm font-semibold text-gray-700">Obiettivo <span className="text-red-500">*</span></label>
              <select name="goal" onChange={handleChange} required className="w-full p-3 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none transition cursor-pointer">
                <option value="">Seleziona obiettivo</option>
                <option value="cut">Dimagrimento</option>
                <option value="bulk">Massa Muscolare</option>
                <option value="recomp">Tonificazione</option>
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-semibold text-gray-700">Sesso <span className="text-red-500">*</span></label>
              <select name="gender" onChange={handleChange} required className="w-full p-3 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none transition cursor-pointer">
                <option value="">Seleziona sesso</option>
                <option value="male">Uomo</option>
                <option value="female">Donna</option>
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-semibold text-gray-700">Età <span className="text-red-500">*</span></label>
              <input type="number" name="age" onChange={handleChange} required min="14" max="100" placeholder="Es. 25" className="w-full p-3 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none transition" />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-semibold text-gray-700">Altezza (cm) <span className="text-red-500">*</span></label>
              <input type="number" name="height" onChange={handleChange} required min="100" max="250" placeholder="Es. 175" className="w-full p-3 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none transition" />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-semibold text-gray-700">Peso (kg) <span className="text-red-500">*</span></label>
              <input type="number" step="0.1" name="weight" onChange={handleChange} required min="30" max="250" placeholder="Es. 70" className="w-full p-3 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none transition" />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-semibold text-gray-700">Livello Attuale <span className="text-red-500">*</span></label>
              <select name="level" onChange={handleChange} required className="w-full p-3 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none transition cursor-pointer">
                <option value="">Seleziona livello</option>
                <option value="beginner">Principiante (0-6 mesi)</option>
                <option value="intermediate">Intermedio (6+ mesi)</option>
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-semibold text-gray-700">Giorni a Settimana <span className="text-red-500">*</span></label>
              <select name="days" onChange={handleChange} required className="w-full p-3 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none transition cursor-pointer">
                <option value="">Seleziona giorni</option>
                <option value="2">2 Giorni</option>
                <option value="3">3 Giorni</option>
                <option value="4">4 Giorni</option>
                <option value="5">5 Giorni</option>
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-semibold text-gray-700">Tempo per Sessione <span className="text-red-500">*</span></label>
              <select name="time" onChange={handleChange} required className="w-full p-3 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none transition cursor-pointer">
                <option value="">Seleziona tempo</option>
                <option value="30">30 Minuti</option>
                <option value="45">45 Minuti</option>
                <option value="60">60 Minuti</option>
                <option value="90">90+ Minuti</option>
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-semibold text-gray-700">Dove ti alleni? <span className="text-red-500">*</span></label>
              <select name="location" onChange={handleChange} required className="w-full p-3 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none transition cursor-pointer">
                <option value="">Seleziona luogo</option>
                <option value="home">A Casa</option>
                <option value="gym">In Palestra</option>
              </select>
            </div>

          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-4 border-t border-gray-100">
            <div className="space-y-2">
              <label className="text-sm font-semibold text-gray-700">Zone di Grasso da Ridurre (Opzionale)</label>
              <input type="text" name="targetZones" onChange={handleChange} placeholder="Es. Addome, Fianchi" className="w-full p-3 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none transition" />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-semibold text-gray-700">Problemi di Postura (Opzionale)</label>
              <select name="posture" onChange={handleChange} defaultValue="none" className="w-full p-3 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none transition cursor-pointer">
                <option value="none">Nessuno / Non lo so</option>
                <option value="kyphosis">Cifosi (Spalle curvi in avanti)</option>
                <option value="lordosis">Lordosi (Inarcamento zona lombare)</option>
                <option value="scoliosis">Scoliosi Lieve</option>
              </select>
            </div>
          </div>

          <button type="submit" disabled={loading} className="w-full mt-8 bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-4 rounded-xl shadow-lg hover:shadow-indigo-500/30 transition-all transform active:scale-[0.98] disabled:opacity-70 disabled:cursor-not-allowed text-lg">
            {loading ? 'Generazione in corso...' : 'Genera Programma Personalizzato'}
          </button>
        </form>

        {result && (
          <div id="results-container" className="space-y-6 transition-all duration-500 ease-in-out opacity-100 translate-y-0">
            
            {/* Cloud Save / SaaS Card */}
            {result.savedId && (
              <div className="bg-gray-900 rounded-2xl shadow-xl p-6 border border-gray-800 text-white flex flex-col sm:flex-row items-center justify-between">
                <div className="flex items-center space-x-4 mb-4 sm:mb-0">
                  <div className="bg-indigo-600 p-2 rounded-xl text-lg shadow-inner">☁️</div>
                  <div>
                    <h2 className="text-lg font-bold">Scheda Salvata nel Cloud</h2>
                    <p className="text-gray-400 text-xs mt-1">Sincronizzazione DB completata.</p>
                  </div>
                </div>
                <div className="bg-black/50 px-4 py-2 rounded-lg border border-gray-700 text-sm font-mono text-indigo-300">
                  ID: {result.savedId}
                </div>
              </div>
            )}

            {/* Health Metrics & Diet Card */}
            <div className="bg-gradient-to-br from-indigo-500 via-purple-500 to-purple-600 rounded-2xl p-8 text-white shadow-xl relative overflow-hidden">
              <div className="absolute top-0 right-0 -mt-4 -mr-4 w-40 h-40 bg-white opacity-10 rounded-full blur-2xl"></div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 relative z-10">
                {/* Calories & Macros */}
                <div>
                  <h2 className="text-2xl font-bold mb-1">Il tuo Fabbisogno</h2>
                  <p className="text-indigo-100 mb-4">Calcolato in base all'obiettivo selezionato.</p>
                  <div className="text-5xl font-extrabold mb-6">
                    {result.metrics.calories} <span className="text-2xl font-medium opacity-80">kcal</span>
                  </div>
                  
                  <div className="flex space-x-3 bg-white/10 rounded-xl p-4">
                    <div className="flex-1 relative">
                      <div className="text-xs text-indigo-100 uppercase tracking-wider mb-1">Proteine</div>
                      <div className="text-xl font-bold">{result.metrics.macros.proteins}g</div>
                    </div>
                    <div className="w-px bg-white/20"></div>
                    <div className="flex-1 relative">
                      <div className="text-xs text-indigo-100 uppercase tracking-wider mb-1">Carbo</div>
                      <div className="text-xl font-bold">{result.metrics.macros.carbs}g</div>
                    </div>
                    <div className="w-px bg-white/20"></div>
                    <div className="flex-1 relative">
                      <div className="text-xs text-indigo-100 uppercase tracking-wider mb-1">Grassi</div>
                      <div className="text-xl font-bold">{result.metrics.macros.fats}g</div>
                    </div>
                  </div>
                </div>

                {/* Body Metrics section */}
                <div className="bg-white/10 rounded-xl p-6 border border-white/20 flex flex-col justify-center">
                  <h3 className="text-xl font-bold mb-4 flex items-center"><span className="text-2xl mr-2">🎯</span> Parametri Corporei</h3>
                  <div className="space-y-4">
                    <div className="flex justify-between border-b border-white/20 pb-2">
                      <span className="text-indigo-100">BMI Attuale:</span>
                      <span className="font-bold">{result.metrics.bmi}</span>
                    </div>
                    <div className="flex justify-between border-b border-white/20 pb-2">
                      <span className="text-indigo-100">Metabolismo Basale (BMR):</span>
                      <span className="font-bold">{result.metrics.bmr} kcal</span>
                    </div>
                    <div className="pt-2">
                      <div className="text-sm text-indigo-100 mb-1">Tempo Obiettivo Stimato:</div>
                      <div className="font-bold text-yellow-300 bg-black/20 p-2 rounded-lg">{result.metrics.timeEstimate}</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Workout Split Card */}
            <div className="bg-white rounded-2xl shadow-xl p-8 border border-gray-50">
              <div className="flex items-center justify-between mb-8">
                <div className="flex items-center space-x-4">
                  <div className="bg-blue-100 p-3 rounded-xl text-xl shadow-inner">🏋️‍♂️</div>
                  <div>
                    <h2 className="text-2xl font-bold text-gray-800">Piano di Allenamento</h2>
                    <p className="text-gray-500 text-sm mt-1">
                      Split settimanale in {form.location === 'home' ? 'Casa' : 'Palestra'}
                    </p>
                  </div>
                </div>
                {form.time && (
                   <div className="hidden sm:block bg-indigo-50 text-indigo-700 px-4 py-2 rounded-full font-bold border border-indigo-100">
                     ⏱ {form.time} min / sessione
                   </div>
                )}
              </div>
              <div className="space-y-4">
                {result.workout.map((day, index) => (
                  <div key={index} className="flex flex-col p-5 bg-gray-50 rounded-xl border border-gray-100 hover:border-indigo-100 hover:shadow-md transition-all">
                    <div className="flex justify-between items-center mb-3">
                      <span className="font-bold text-gray-400 uppercase tracking-wider text-xs sm:text-sm">Giorno {index + 1}</span>
                      <span className="font-extrabold text-indigo-700 text-lg">{day.dayName}</span>
                    </div>
                    <ul className="space-y-2 mt-1 border-t border-gray-100 pt-3">
                      {day.exercises.map((ex, i) => (
                        <li key={i} className="flex items-start text-sm text-gray-700 font-medium">
                          <span className="text-indigo-400 mr-2">▹</span> {ex}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
              {form.targetZones && (
                <div className="mt-6 p-4 bg-yellow-50 rounded-xl border border-yellow-100">
                  <p className="text-yellow-800 text-sm">
                    <strong>Nota:</strong> Hai indicato <em>"{form.targetZones}"</em> come zone critiche. Non è possibile dimagrire in modo localizzato, ma perderai grasso da queste zone restando aderente alle calorie sopra indicate!
                  </p>
                </div>
              )}
            </div>

            {/* Diet Plan Card */}
            {result.diet && (
              <div className="bg-white rounded-2xl shadow-xl p-8 border border-gray-50 mb-8">
                <div className="flex items-center space-x-4 mb-6">
                  <div className="bg-orange-100 p-3 rounded-xl text-xl shadow-inner">🥗</div>
                  <div>
                    <h2 className="text-2xl font-bold text-gray-800">Esempio Piano Alimentare</h2>
                    <p className="text-gray-500 text-sm mt-1">{result.diet.description}</p>
                  </div>
                </div>
                
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  {result.diet.meals.map((meal, index) => (
                    <div key={index} className="bg-gray-50 rounded-xl p-5 border border-gray-100 hover:border-orange-100 hover:shadow-md transition-all">
                      <h3 className="font-extrabold text-orange-600 uppercase tracking-widest text-xs mb-3">{meal.meal}</h3>
                      <ul className="space-y-3">
                        {meal.options.map((opt, i) => (
                          <li key={i} className="flex items-start text-sm text-gray-700 font-medium">
                            <span className="text-orange-400 mr-2 mt-0.5">•</span> 
                            <span>{opt}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
                <div className="mt-6 p-4 bg-orange-50 rounded-xl border border-orange-100">
                  <p className="text-orange-800 text-sm">
                    <strong>💡 Regola d'oro:</strong> Le grammature mostrate sono <strong>calcolate su misura</strong> dal nostro algoritmo intelligente per combaciare coi tuoi target! Scegli liberamente un'opzione per pasto (sono interscambiabili) e inizia la tua ricomposizione corporea sicura!
                  </p>
                </div>
              </div>
            )}

            {/* Posture Correction Card */}
            {result.postureExercises && result.postureExercises.length > 0 && (
              <div className="bg-white rounded-2xl shadow-xl p-8 border border-gray-50 mb-8 relative overflow-hidden">
                <div className="absolute top-0 left-0 w-2 h-full bg-emerald-400"></div>
                <div className="flex items-center space-x-4 mb-6">
                  <div className="bg-emerald-100 p-3 rounded-xl text-xl shadow-inner">🧘‍♂️</div>
                  <div>
                    <h2 className="text-2xl font-bold text-gray-800">Routine Posturale</h2>
                    <p className="text-gray-500 text-sm mt-1">Esercizi correttivi personalizzati</p>
                  </div>
                </div>
                <p className="text-gray-600 mb-6 font-medium">Da eseguire alla fine di ogni tuo allenamento o nei giorni di riposo.</p>
                <div className="flex flex-wrap gap-3">
                  {result.postureExercises.map((ex, i) => (
                    <span key={i} className="bg-emerald-50 text-emerald-700 px-4 py-2 rounded-xl text-sm font-bold border border-emerald-200 hover:bg-emerald-100 transition-colors cursor-default">
                      {ex}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* PDF Export Button (Ignorata nel PDF generato) */}
            <div data-html2canvas-ignore="true" className="pt-2 flex justify-center pb-6">
              <button 
                onClick={exportPDF}
                className="bg-gray-900 border border-gray-700 text-white font-bold py-4 px-10 rounded-xl shadow-2xl hover:bg-black hover:scale-105 transition-all flex items-center space-x-3"
              >
                <span className="text-xl">📄</span>
                <span>Scarica Scheda in PDF (Pro)</span>
              </button>
            </div>

          </div>
        )}
      </div>
    </div>
  );
}
