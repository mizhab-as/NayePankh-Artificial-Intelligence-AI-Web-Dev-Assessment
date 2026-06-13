# 🤖🌐 PankhAI: The Intelligent Social Impact Hub

**PankhAI Connect** is a premium, interactive web application built for the **NayePankh Foundation** internship selection tasks. It is designed to satisfy the criteria for both the **Artificial Intelligence (AI) Internship** and the **AI Web Development Internship**.

The application combines a modern, responsive glassmorphic UI with advanced client-side features, including a dual-engine AI chatbot (local simulation or live Google Gemini API), a guided volunteer alignment workflow, a smart impact calculator, programmatically synthesized audio, and a dynamic PDF/PNG certificate generator.

---

## 🌟 Key Features

1. **Dual-Engine AI Chatbot (PankhAI Assistant)**:
   - **Local Simulation Mode**: Fully functional offline chatbot that handles queries about NayePankh's initiatives, donation structures, animal welfare, and internship questions using regex-based local patterns.
   - **Live Gemini API Mode**: Easily toggled in the settings modal. Accepts a standard Gemini API Key and communicates directly with `gemini-1.5-flash` using browser-native fetch requests. It maintains complete conversation history memory.

2. **Guided Volunteer Onboarding Workflow**:
   - A multi-step interactive wizard that collects candidate names, skills, and campaign passions.
   - Automatically computes a **Personalized Social Impact Blueprint** recommending a specific volunteer role and weeks-long roadmap.
   - Dynamically synchronizes onboarding details with the certificate builder.

3. **Smart Impact Planner & Estimator**:
   - Accepts slider inputs for donation amounts (₹) or volunteer hours per week.
   - Uses localized distribution equations to project community metrics (meals served, hygiene kits distributed, school bags provided) and outputs a detailed execution phase guide.

4. **HTML5 Canvas Certificate Generator**:
   - Renders a custom, high-resolution certificate on a `<canvas>` element using user-provided credentials.
   - Features customized variables for Dark and Light themes, border glows, abstract wing patterns, signature vectors, and a download function (`canvas.toDataURL`).

5. **Premium Glassmorphic UI & Sound Synthesis**:
   - Clean slate-to-dark gradient backing with HSL theme variable switching (Dark/Light modes).
   - Dynamic canvas-based floating particle background.
   - **Programmatic Audio Synth**: Emits interactive sound tones (clicks, success chimes, warning tones) using native browser oscillators (no external `.mp3`/`.wav` media assets required).

---

## 📁 Project Structure

- `index.html`: Holds the main structural dashboard, modals, sidebar, and canvases.
- `styles.css`: CSS Variables, keyframes, frosted glass designs, and responsive viewport guidelines.
- `app.js`: Main state machinery, chatbot routing, audio synth, and certificate drawing.
- `package.json`: Developer settings for Vite local deployment.

---

## 🚀 How to Run the Project

### Option A: Local Dev Server (Recommended)
1. Navigate to the project folder in your terminal.
2. Install the necessary development dependencies:
   ```bash
   npm install
   ```
3. Run the development server:
   ```bash
   npm run dev
   ```
4. Open the displayed local URL in your browser (usually `http://localhost:5173/`).

### Option B: Direct Open
Since the project is built entirely on vanilla front-end tech (HTML, CSS, JS), you can also run it by double-clicking the `index.html` file to launch it directly in any modern browser. Note that Live Gemini API Mode requires running under a local origin (`localhost` server) or HTTPS secure context due to browser API security permissions.
