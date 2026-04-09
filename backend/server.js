require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');

const app = express();
app.use(cors());
app.use(express.json());

// Costanti da Variabili d'Ambiente
const PORT = process.env.PORT || 3001;
const MONGO_URI = process.env.MONGO_URI;

// MongoDB Connection
mongoose.connect(MONGO_URI)
  .then(() => console.log('MongoDB connesso (SaaS Ready!)'))
  .catch(err => console.log('MongoDB non raggiungibile. Il server funzionerà senza salvare nel DB.'));

// Mongoose Schema
const PlanSchema = new mongoose.Schema({
  createdAt: { type: Date, default: Date.now },
  formData: Object,
  resultData: Object
});
const Plan = mongoose.model('Plan', PlanSchema);

const exerciseDB = {
  gym: {
    'Petto': ['Panca Piana Bilanciere 4x8', 'Spinte Manubri Panca Inclinata 3x10', 'Croci ai Cavi 3x12', 'Chest Press 3x10'],
    'Schiena': ['Lat Machine Avanti 4x8', 'Rematore con Bilanciere 3x10', 'Pulley Basso 3x12', 'Face Pull 3x15'],
    'Gambe': ['Squat 4x8', 'Leg Press 3x10', 'Leg Extension 3x12', 'Leg Curl 3x12', 'Calf Raise 4x15'],
    'Spalle': ['Military Press 4x8', 'Alzate Laterali 3x15', 'Alzate Posteriori ai Cavi 3x15'],
    'Tricipiti': ['Pushdown ai Cavi 3x12', 'French Press 3x10', 'Estensioni dietro nuca 3x12'],
    'Bicipiti': ['Curl Bilanciere 3x10', 'Curl a Martello panca inclinata 3x12'],
    'Core': ['Crunch al Cavo 3x15', 'Plank 3x60s', 'Leg Raises 3x15'],
    'Total Body': ['Squat 4x8', 'Panca Piana 4x8', 'Rematore 4x8', 'Military Press 3x10', 'Plank 3x60s'],
    'Upper Body': ['Panca Piana 4x8', 'Lat Machine 4x8', 'Military Press 3x10', 'Curl Bilanciere 3x12', 'Pushdown 3x12'],
    'Lower Body': ['Squat 4x8', 'Affondi con Manubri 3x10', 'Leg Curl 3x12', 'Calf Raise 4x15']
  },
  home: {
    'Petto': ['Piegamenti sulle braccia classici 4xMax', 'Piegamenti declinati (piedi rialzati) 3xMax', 'Croci a terra con elastico/bottiglie 3x15'],
    'Schiena': ['Tensioni e Rematore con elastico 4x12', 'Australian Pull-up (sotto tavolo) 4xMax', 'Superman 3x15'],
    'Gambe': ['Squat a corpo libero 4x20', 'Affondi alternati 3x15 per gamba', 'Glute Bridge a una gamba 3x20', 'Calf raise su gradino 4x20'],
    'Spalle': ['Pike Push-ups 4xMax', 'Alzate laterali con bottiglie 3x15', 'Plank tap 3x20'],
    'Tricipiti': ['Dip su sedia/divano 4x12', 'Piegamenti stretti a diamante 3xMax'],
    'Bicipiti': ['Curl con elastico/casse d\'acqua 4x12', 'Trazioni supine (se hai sbarra) 3xMax'],
    'Core': ['Crunch a terra 3x20', 'Plank 3x60s', 'Russian Twist 3x20'],
    'Total Body': ['Squat Corpo Libero 4x20', 'Piegamenti 4xMax', 'Rematore Elastico 4x15', 'Pike Push-up 3x10', 'Plank 3x60s'],
    'Upper Body': ['Piegamenti a terra 4xMax', 'Rematore Elastico 4x15', 'Pike Push-up 3x10', 'Dip sedia 3x12', 'Plank 3x60s'],
    'Lower Body': ['Squat Corpo Libero 4x20', 'Affondi 3x15', 'Glute bridge isolato 3x20', 'Calf Raise 4x20']
  }
};

app.post('/generate', async (req, res) => {
  const data = req.body;

  const workout = generateWorkout(data.days, data.level, data.location, data.time);
  const metrics = calculateMetrics(data);
  const postureExercises = generatePostureExercises(data.posture);
  const diet = generateDiet(metrics.macros);

  const responseData = {
    workout,
    postureExercises,
    calories: metrics.calories,
    metrics,
    diet
  };

  try {
    const newPlan = new Plan({ formData: data, resultData: responseData });
    await newPlan.save();
    responseData.savedId = newPlan._id;
  } catch(e) {
    console.log('Salvataggio DB fallito, proseguo senza ID');
  }

  res.json(responseData);
});

function generateWorkout(days, level, location, time) {
  days = Number(days);
  const timeLimit = Number(time) || 60; 
  let split = [];

  if (level === 'beginner') {
    split = ['Full Body', 'Full Body', 'Full Body'].slice(0, days);
  } else if (days <= 2) {
    split = ['Upper Body', 'Lower Body'];
  } else if (days === 3) {
    split = ['Upper Body', 'Lower Body', 'Total Body'];
  } else if (days === 4) {
    split = ['Petto + Tricipiti', 'Schiena + Bicipiti', 'Gambe', 'Spalle + Core'];
  } else {
    split = ['Petto', 'Schiena', 'Gambe', 'Spalle', 'Core + Total Body'];
  }

  const db = exerciseDB[location] || exerciseDB['gym'];

  return split.map(dayName => {
    let exercises = [];
    
    // Identifica le parti del corpo presenti nel nome del giorno
    const groups = dayName.split(' + ');
    
    groups.forEach(group => {
      if (db[group]) {
        exercises = exercises.concat(db[group]);
      }
    });

    // Filtra in base al tempo a disposizione (circa 10 minuti per esercizio inclusi i recuperi)
    let maxExercises = 5;
    if (timeLimit <= 30) maxExercises = 3;
    else if (timeLimit <= 45) maxExercises = 4;
    else if (timeLimit >= 90) maxExercises = 7;

    if (exercises.length > maxExercises) {
      exercises = exercises.slice(0, maxExercises);
    } else if (exercises.length === 0) {
      // Fallback
      exercises = ['Piegamenti/Panca 4x10', 'Squat/Affondi 4x15', 'Plank 3x60'];
    }

    return {
      dayName,
      exercises
    };
  });
}

function calculateMetrics({ weight, height, age, gender = 'male', goal }) {
  weight = Number(weight);
  height = Number(height);
  age = Number(age);

  // BMI
  const heightInMeters = height / 100;
  const bmi = (weight / (heightInMeters * heightInMeters)).toFixed(1);

  // BMR
  let bmr;
  if (gender === 'female') {
    bmr = 10 * weight + 6.25 * height - 5 * age - 161;
  } else {
    bmr = 10 * weight + 6.25 * height - 5 * age + 5;
  }

  const tdee = bmr * 1.5;
  let calories = tdee;

  // Goal logic
  let weeklyChangeKg = 0;
  let timeEstimate = "";

  if (goal === 'cut') {
    calories -= 500;
    weeklyChangeKg = (500 * 7) / 7700;
    timeEstimate = `Per perdere 5kg stimo: ${Math.round(5 / weeklyChangeKg)} - ${Math.round(5 / weeklyChangeKg) + 2} settimane`;
  } else if (goal === 'bulk') {
    calories += 300;
    weeklyChangeKg = (300 * 7) / 7700;
    timeEstimate = `Per mettere 3kg stimo: ${Math.round(3 / weeklyChangeKg)} - ${Math.round(3 / weeklyChangeKg) + 2} settimane`;
  } else {
    timeEstimate = "Ricomposizione: risultati visibili in 8-12 settimane";
  }

  // Macros
  let proPerKg = goal === 'cut' ? 2.2 : (goal === 'bulk' ? 1.8 : 2.0);
  let fatPerKg = 0.9;

  let proteins = Math.round(weight * proPerKg);
  let fats = Math.round(weight * fatPerKg);
  let carboCals = calories - (proteins * 4) - (fats * 9);
  let carbs = Math.max(0, Math.round(carboCals / 4));

  return {
    bmi: Number(bmi),
    bmr: Math.round(bmr),
    tdee: Math.round(tdee),
    calories: Math.round(calories),
    macros: { proteins, fats, carbs },
    timeEstimate
  };
}

function generatePostureExercises(posture) {
  if (posture === 'kyphosis') {
    return ['Face Pulls (3x15)', 'Stretching Petto', 'Y-Raises (3x12)'];
  }
  if (posture === 'lordosis') {
    return ['Plank (3x45s)', 'Glute Bridge (3x15)', 'Stretching Ileo-Psoas'];
  }
  if (posture === 'scoliosis') {
    return ['Bird-Dog (3x12 per lato)', 'Side Plank (3x30s per lato)'];
  }
  return [];
}

function generateDiet(macros) {
  const { proteins, carbs, fats } = macros;

  // Distribuzione Macros Pasti (Approssimato: Colazione 20%, Pranzo 35%, Spuntino 10%, Cena 35%)
  const breakfast = { p: proteins * 0.2, c: carbs * 0.25, f: fats * 0.2 };
  const lunch = { p: proteins * 0.35, c: carbs * 0.35, f: fats * 0.35 };
  const snack = { p: proteins * 0.1, c: carbs * 0.1, f: fats * 0.1 };
  const dinner = { p: proteins * 0.35, c: carbs * 0.3, f: fats * 0.35 };

  // Calcolo delle quantità di cibo basate sui macros del pasto
  // -- Colazione --
  const avenaGrams = Math.max(20, Math.round(breakfast.c / 0.6));
  const wheyGrams = Math.max(10, Math.round(breakfast.p / 0.8));
  const mandorleGrams = Math.max(5, Math.round(breakfast.f / 0.5));

  const yogurtGrams = Math.min(300, Math.max(100, Math.round(breakfast.p / 0.1)));
  const honeyGrams = Math.max(5, Math.round(breakfast.c / 0.8));
  const nociGrams = Math.max(5, Math.round(breakfast.f / 0.6));

  // -- Pranzo --
  const risoGrams = Math.max(40, Math.round(lunch.c / 0.8));
  const polloGrams = Math.max(80, Math.round(lunch.p / 0.23));
  const olioGrams = Math.max(5, Math.round(lunch.f / 1.0));

  const pastaGrams = Math.max(50, Math.round(lunch.c / 0.7));
  const tonnoGrams = Math.max(50, Math.round(lunch.p / 0.25));

  // -- Spuntino --
  const bananaGrams = Math.max(50, Math.round(snack.c / 0.2));
  const wheySnack = Math.max(10, Math.round(snack.p / 0.8));
  const mandorleSnack = Math.max(5, Math.round(snack.f / 0.5));
  const risoSoffiatoSnack = Math.max(10, Math.round(snack.c / 0.8));

  // -- Cena --
  const patateGrams = Math.max(80, Math.round(dinner.c / 0.17));
  const pesceGrams = Math.max(100, Math.round(dinner.p / 0.2));
  const olioGramsCena = Math.max(5, Math.round(dinner.f / 1.0));

  const paneGrams = Math.max(30, Math.round(dinner.c / 0.5));
  const manzoGrams = Math.max(100, Math.round(dinner.p / 0.25));

  const plan = [
    {
      meal: 'Colazione',
      options: [
        `Avena (${avenaGrams}g), Latte parz. scremato (150ml), Proteine in polvere (${wheyGrams}g), Mandorle (${mandorleGrams}g)`,
        `Yogurt Greco 0% (${yogurtGrams}g), Frutti di bosco (100g), Miele (${honeyGrams}g), Noci (${nociGrams}g)`
      ]
    },
    {
      meal: 'Pranzo',
      options: [
        `Riso Basmati (${risoGrams}g), Petto di Pollo (${polloGrams}g), Zucchine (200g), Olio EVO (${olioGrams}g - ca. ${Math.round(olioGrams/10)} cucchiai)`,
        `Pasta Integrale (${pastaGrams}g), Tonno al naturale sgocciolato (${tonnoGrams}g), Pomodorini (150g), Olio EVO (${olioGrams}g)`
      ]
    },
    {
      meal: 'Spuntino',
      options: [
        `Frullato: Proteine in polvere (${wheySnack}g), Banana (${bananaGrams}g), Mandorle (${mandorleSnack}g)`,
        `Yogurt magro (150g), Riso soffiato (${risoSoffiatoSnack}g) e Noci (${mandorleSnack}g)`
      ]
    },
    {
      meal: 'Cena',
      options: [
        `Orata/Branzino (${pesceGrams}g), Patate al forno (${patateGrams}g), Insalata mista verdissima, Olio EVO (${olioGramsCena}g)`,
        `Bistecca di Manzo magra (${manzoGrams}g), Verdure grigliate (200g), Pane di segale (${paneGrams}g), Olio EVO (${olioGramsCena}g)`
      ]
    }
  ];

  return {
    description: "Le grammature sono state calcolate e bilanciate matematicamente per i tuoi Macro esatti!",
    meals: plan
  };
}

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
