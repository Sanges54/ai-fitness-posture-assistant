# 🏋️‍♂️ AI Fitness & Posture Assistant

Un'applicazione web Full-Stack progettata per generare piani di allenamento personalizzati, diete calcolate algoritmicamente sui macronutrienti e specifiche routine di correzione posturale.

Questo progetto è stato sviluppato adottando lo stack **MERN/Next.js**, mantenendo un'architettura rigorosamente disaccoppiata (Client-Server RESTful) ideale per un approccio Software-as-a-Service (SaaS).

---

## 🏗️ Architettura e Stack Tecnologico

L'applicazione segue un paradigma a micro-moduli separando la business logic nel backend dalla renderizzazione grafica nel frontend.

### 1. Frontend (Next.js / React)
- **Framework**: Sviluppato con [Next.js](https://nextjs.org/) sfruttando le funzionalità di CSR (Client-Side Rendering) tramite la direttiva `'use client'`, garantendo una gestione immediata dello stato del form senza reload del DOM.
- **Styling**: L'interfaccia utente è interamente scritta con le utility class di **Tailwind CSS**, per un design moderno, state-of-the-art e nativamente responsive (mobile-first).
- **Export PDF**: Implementazione nativa sul Browser di `html2pdf.js` prelevando l'istanza del DOM React per creare un file PDF in locale senza gravare sul backend.

### 2. Backend (Node.js / Express.js)
- **Logica Core**: Costruisce l'algoritmo di split degli allenamenti basandosi su parametri condizionali stringenti (frequenza settimanale, livello d'esperienza, tempo di workout, location).
- **Gestione Sicurezza e Cors**: Utilizzo dei middleware `cors` per accettare le richieste del client disaccoppiato e `dotenv` per un injetc sicuro delle environment variables.

### 3. Database (MongoDB)
- **ORM / Mongoose**: Il salvataggio asincrono dei dati (Input utente + Output algoritmico generato) è mediato da **Mongoose** verso un'istanza MongoDB locale. Consente di conservare le informazioni (Analytics Mode) ed estrapolare l'ID univoco documentale del database per un rendering istantaneo per l'utente.

---

## 🧠 Algoritmi Implementati

L'hub di calcolo al centro dell'applicazione risolve matematicamente svariati output in frazioni di secondo:

1. **Formula Mifflin-St Jeor (BMR & TDEE)**:
   Calcola il Metabolismo Basale e dispendio calorico tenendo conto del sesso, peso, altezza ed età. Il calore base subisce un modifer (+300 o -500 kcal) in base all'obiettivo di *Bulk* o *Cut*.
   
2. **Partizionamento Matematico Macronutrienti**:
   Algoritmo che assegna *x* grammi pro chilo per le macrocategorie detraendo le calorie totali basandosi sul peso utente, e calcola inversamente il peso specifico di una singola porzione di pasto.

3. **Matrice Multi-Dimensionale degli Esercizi**:
   Il sistema genera lo sdoppiamento *Upper/Lower/Total* in base ai giorni prescelti. Mappa l'output da un dataset di Array filtrato su IF statements della Location (Casa vs Palestra) e del Livello (se beginner, blocca ad una frequenza Full-Body continua).

4. **Calcolo Dinamico Tempo Stimato**:
   Viene eseguita una proporzione tra il deficit settimanale (es. 500 kcal * 7) e la nota costante biologica dei lipidi umani (1 kg equivale a circa 7700 Kcal) per formulare un output sul tempo effettivo per raggiungere l'obiettivo.

---

## 🚀 Istruzioni di Avvio Rapido (Testing Locale)

Assicurati di avere `Node.js` installato sul tuo sistema operativo. Il progetto è diviso in due terminali distinti.

**Avvio del Backend server (API & Algoritmo)**
1. Apri un terminale nella cartella `/backend`
2. Usa il comando `npm install` per installare le flag mancanti (Express, Mongoose)
3. Crea un file `.env` basato su `PORT=3001`
4. Lancia il servizio nodemon o generico con `node server.js`

**Avvio del Server Frontend (Web UI)**
1. Apri un terminale nella cartella radice (che ospita Next.js)
2. Assicurati dipendenze aggiornate con `npm install`
3. Lancia il server locale Next con `npm run dev`
4. Apri il browser all'indirizzo `http://localhost:3000`

---
*Progetto ideato e sviluppato ponendo focus su logica scalabile, API architetturali distinte, e calcolo matematico dei dati.*
