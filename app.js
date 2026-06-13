// PankhAI App - Core Logic and AI Engines

// Web Audio API Synthesizer Helper
let audioCtx = null;

function playTone(frequency, type = 'sine', duration = 0.1, volume = 0.1) {
  try {
    if (!audioCtx) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume();
    }
    
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    
    osc.type = type;
    osc.frequency.setValueAtTime(frequency, audioCtx.currentTime);
    
    gain.gain.setValueAtTime(volume, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.00001, audioCtx.currentTime + duration);
    
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    
    osc.start();
    osc.stop(audioCtx.currentTime + duration);
  } catch (e) {
    console.warn("Web Audio API not supported or blocked: ", e);
  }
}

// Play UI Sounds
const soundClick = () => playTone(600, 'sine', 0.08, 0.05);
const soundSuccess = () => {
  playTone(523.25, 'triangle', 0.15, 0.08); // C5
  setTimeout(() => playTone(659.25, 'triangle', 0.2, 0.08), 100); // E5
};
const soundComplete = () => {
  playTone(523.25, 'sine', 0.15, 0.08);
  setTimeout(() => playTone(659.25, 'sine', 0.15, 0.08), 100);
  setTimeout(() => playTone(783.99, 'sine', 0.3, 0.08), 200); // G5
};
const soundAlert = () => {
  playTone(220, 'sawtooth', 0.25, 0.05);
};

// Global App State
const state = {
  theme: localStorage.getItem('pankhai-theme') || 'dark',
  apiMode: localStorage.getItem('pankhai-api-mode') || 'simulation',
  apiKey: localStorage.getItem('pankhai-api-key') || '',
  chatMemory: [],
  selectedCause: 'education',
  plannerMode: 'donation',
  plannerValue: 1500,
  
  // Volunteer alignment flow variables
  workflow: {
    active: false,
    step: 0, // 0: inactive, 1: name, 2: skills, 3: cause, 4: confirmation
    name: '',
    skills: '',
    cause: '',
    hours: ''
  }
};

// --- BACKGROUND CANVAS PARTICLES ---
function initParticles() {
  const canvas = document.getElementById('particle-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  
  let particles = [];
  
  function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  
  window.addEventListener('resize', resize);
  resize();
  
  class Particle {
    constructor() {
      this.reset();
    }
    
    reset() {
      this.x = Math.random() * canvas.width;
      this.y = Math.random() * canvas.height + canvas.height;
      this.size = Math.random() * 3 + 1;
      this.speedY = -(Math.random() * 0.8 + 0.2);
      this.speedX = (Math.random() * 0.4 - 0.2);
      this.alpha = Math.random() * 0.5 + 0.1;
      this.hue = Math.random() * 60 + 260; // Purple to Cyan range
    }
    
    update() {
      this.y += this.speedY;
      this.x += this.speedX;
      
      if (this.y < 0 || this.x < 0 || this.x > canvas.width) {
        this.reset();
      }
    }
    
    draw() {
      ctx.save();
      ctx.globalAlpha = this.alpha;
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      // Soft glow
      ctx.fillStyle = `hsla(${this.hue}, 80%, 70%, ${this.alpha})`;
      ctx.shadowBlur = 10;
      ctx.shadowColor = `hsla(${this.hue}, 80%, 70%, 1)`;
      ctx.fill();
      ctx.restore();
    }
  }
  
  // Create particles
  const particleCount = Math.min(60, Math.floor(window.innerWidth / 25));
  for (let i = 0; i < particleCount; i++) {
    particles.push(new Particle());
  }
  
  function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles.forEach(p => {
      p.update();
      p.draw();
    });
    requestAnimationFrame(animate);
  }
  
  animate();
}

// --- TAB ROUTING ---
function initTabs() {
  const tabs = document.querySelectorAll('.nav-item');
  const contents = document.querySelectorAll('.tab-content');
  
  const titleText = document.getElementById('dashboard-title-text');
  const subtitleText = document.getElementById('dashboard-subtitle-text');
  
  const headersMap = {
    'chat-tab': {
      title: 'PankhAI Assistant',
      subtitle: 'Chat, volunteer alignment, and personalized impact co-creation'
    },
    'planner-tab': {
      title: 'Impact Planner & Synthesizer',
      subtitle: 'Simulate campaign contributions and generate AI social execution blueprints'
    },
    'dashboard-tab': {
      title: 'Impact Dashboard & Credentials',
      subtitle: 'Active community metrics and downloadable commitment certificates'
    }
  };
  
  tabs.forEach(tab => {
    tab.addEventListener('click', (e) => {
      e.preventDefault();
      soundClick();
      
      const targetTab = tab.getAttribute('data-tab');
      
      tabs.forEach(t => t.classList.remove('active'));
      contents.forEach(c => c.classList.remove('active'));
      
      tab.classList.add('active');
      document.getElementById(targetTab).classList.add('active');
      
      // Update header details
      if (headersMap[targetTab]) {
        titleText.textContent = headersMap[targetTab].title;
        subtitleText.textContent = headersMap[targetTab].subtitle;
      }
      
      // If entering dashboard tab, draw/refresh certificate preview
      if (targetTab === 'dashboard-tab') {
        drawCertificate();
      }
    });
  });
}

// --- THEME MANAGEMENT ---
function initTheme() {
  const switchEl = document.getElementById('theme-switch');
  
  if (state.theme === 'light') {
    document.documentElement.setAttribute('data-theme', 'light');
    if (switchEl) switchEl.checked = true;
  } else {
    document.documentElement.removeAttribute('data-theme');
    if (switchEl) switchEl.checked = false;
  }
  
  if (switchEl) {
    switchEl.addEventListener('change', (e) => {
      soundClick();
      if (e.target.checked) {
        state.theme = 'light';
        document.documentElement.setAttribute('data-theme', 'light');
      } else {
        state.theme = 'dark';
        document.documentElement.removeAttribute('data-theme');
      }
      localStorage.setItem('pankhai-theme', state.theme);
      
      // Refresh certificate canvas if active tab is dashboard
      const activeTab = document.querySelector('.nav-item.active').getAttribute('data-tab');
      if (activeTab === 'dashboard-tab') {
        drawCertificate();
      }
    });
  }
}

// --- SETTINGS MODAL & API CONFIGURATION ---
function initSettings() {
  const modal = document.getElementById('settings-modal');
  const openBtn = document.getElementById('open-settings-btn');
  const closeBtn = document.getElementById('close-settings-btn');
  const saveBtn = document.getElementById('save-settings-btn');
  
  const apiModeRadios = document.getElementsByName('api-mode');
  const apiKeyGroup = document.getElementById('api-key-input-group');
  const apiKeyInput = document.getElementById('gemini-api-key');
  const statusBadge = document.getElementById('api-status-badge');
  const statusText = document.getElementById('api-status-text');
  
  // Load initial settings UI
  apiKeyInput.value = state.apiKey;
  
  const activeRadio = Array.from(apiModeRadios).find(r => r.value === state.apiMode);
  if (activeRadio) {
    activeRadio.checked = true;
    if (state.apiMode === 'live') {
      apiKeyGroup.style.display = 'block';
    }
  }
  
  updateBadge();
  
  openBtn.addEventListener('click', () => {
    soundClick();
    modal.classList.add('active');
  });
  
  closeBtn.addEventListener('click', () => {
    soundClick();
    modal.classList.remove('active');
  });
  
  // Handle click outside modal to close
  modal.addEventListener('click', (e) => {
    if (e.target === modal) {
      soundClick();
      modal.classList.remove('remove');
      modal.classList.remove('active');
    }
  });
  
  // Radio toggle for showing key input
  apiModeRadios.forEach(radio => {
    radio.addEventListener('change', (e) => {
      soundClick();
      if (e.target.value === 'live') {
        apiKeyGroup.style.display = 'block';
      } else {
        apiKeyGroup.style.display = 'none';
      }
    });
  });
  
  saveBtn.addEventListener('click', () => {
    const selectedMode = Array.from(apiModeRadios).find(r => r.checked).value;
    const inputKey = apiKeyInput.value.trim();
    
    if (selectedMode === 'live' && !inputKey) {
      soundAlert();
      alert('Please enter a valid Gemini API Key to enable Live Mode!');
      return;
    }
    
    state.apiMode = selectedMode;
    state.apiKey = inputKey;
    
    localStorage.setItem('pankhai-api-mode', state.apiMode);
    localStorage.setItem('pankhai-api-key', state.apiKey);
    
    updateBadge();
    soundSuccess();
    modal.classList.remove('active');
  });
  
  function updateBadge() {
    if (state.apiMode === 'live') {
      statusBadge.className = 'api-badge live';
      statusText.textContent = 'Gemini Live';
    } else {
      statusBadge.className = 'api-badge simulation';
      statusText.textContent = 'Local Simulation';
    }
  }
}

// --- LOCAL SIMULATION ENGINE (RESPONSES) ---
const simulateAIResponse = (userMessage) => {
  const query = userMessage.toLowerCase();
  
  // Greetings
  if (query.match(/\b(hi|hello|hey|namaste|greetings)\b/)) {
    return `Namaste! Pleased to meet you. 

I am the **PankhAI Connect Engine**. I can guide you through:
1. **Initiative information** (Education campaigns, Sanitary drives, Ration distribution, Stray feeding).
2. **Interactive volunteering onboarding** (Click "Start Guided Alignment" on the side).
3. **Smart calculations** (Input figures in the **Impact Planner** tab).

How can NayePankh and I assist you today?`;
  }
  
  // Education
  if (query.match(/\b(education|study|school|child|children|teach|learning|sonu)\b/)) {
    return `🎓 **NayePankh Child Education Drive (Project Sonu)**

NayePankh Foundation identifies young kids in underprivileged sectors (like Sonu, who used to work at a tea stall) and provides:
- Enrollment support to local government schools.
- Complete school supply kits (sturdy bags, notebooks, textbooks, geometry kits).
- Ongoing free tutoring and mentoring camps.

*How you can help:* A donation of ₹1,500 sponsors a child's complete study materials and stationery kits for a year. You can also volunteer 4 hours a week as a remedial educator!`;
  }
  
  // Hygiene & Health
  if (query.match(/\b(hygiene|health|pad|pads|sanitary|menstrual|women|radhika|camp)\b/)) {
    return `🩸 **Menstrual Health & Hygiene Camp (Project Radhika)**

In many rural regions, menstruation is still heavily stigmatized, and girls often miss school due to a lack of hygienic resources. 
NayePankh runs:
- Sanitary napkin distribution camps (providing biodegradable pads).
- Guided clinical awareness drives led by volunteers like Radhika.
- Open counseling to shatter age-old societal taboos.

*How you can help:* ₹500 supplies eco-friendly pads to 3 women for six months. Or align as a Campaign Volunteer to coordinate local health workshops.`;
  }
  
  // Necessities / Food
  if (query.match(/\b(necessity|necessities|ration|food|hungry|meals|poor|feed|poverty)\b/)) {
    return `🍲 **Basic Necessities & Nutrition Distribution**

NayePankh is active in community outreach:
- Serving fresh hot meals to daily wage laborers, slum dwellers, and families during emergency crises.
- Delivering dry ration kits (containing rice, flour, pulses, oil, sugar, spices) to sustain poor households.
- Organizing winter clothing distribution drives.

*How you can help:* ₹1,000 serves 20 hot, nutritious meals. Or join our distribution team to hand out essentials in slums!`;
  }
  
  // Animal Relief
  if (query.match(/\b(animal|animals|dog|dogs|stray|strays|cow|sheru|rescue|feed dog)\b/)) {
    return `🐾 **Project Sheru: Stray Animal Welfare & Relief**

NayePankh extends care to our voiceless street animals:
- Sourcing daily meals (pedigree, milk, wheat rotis) for stray dogs and cows.
- Offering basic medical first aid for wounded animals.
- Installing reflective collars to prevent vehicular accidents at night.
- Sponsoring temporary local street kennels during heavy monsoons.

*How you can help:* ₹2,000 supports feed and first aid supplies for 10 stray dogs for a month. Or volunteer as an animal rescue associate!`;
  }
  
  // Donation / Money / Exemption
  if (query.match(/\b(donate|donation|money|fund|tax|exempt|80g|12a|exemption|contribute)\b/)) {
    return `💰 **Contributions & Financial Impact**

NayePankh Foundation is a government-registered NGO with certified **12A** and **80G** tax exemption status.
- Every donation made by citizens inside India qualifies for a **50% tax deduction** under section 80G.
- 100% of public funds are transparently allocated to field activities (reports are shared quarterly).
- You can utilize our **Smart Impact Planner** (in the second tab) to see an instant mathematical breakdown of how your funds would change lives!`;
  }
  
  // Volunteering
  if (query.match(/\b(volunteer|intern|join|apply|help|role|career|work)\b/)) {
    return `🤝 **Volunteering & Internship Opportunities**

We believe in empowering youth! You can join us in multiple roles:
- **Remedial Teacher**: Tutor children in local slums.
- **Campaign Organizer**: Coordinate distribution drives.
- **Social Media Intern**: Elevate our digital reach.
- **AI Web Developer**: Work on technology tools (like this selection portal!).

To immediately evaluate your profile and get an alignment, click the **"Start Guided Alignment"** button on the right, and we'll build your blueprint!`;
  }
  
  // Founder / History
  if (query.match(/\b(founder|founded|who made|prashant|shukla|start|history|when)\b/)) {
    return `🪶 **NayePankh History & Leadership**

NayePankh Foundation was founded in **2021** (during the height of the COVID-19 pandemic) by **Prashant Shukla**. 
- The NGO started as a grassroot volunteer effort to distribute food and medicines to families in distress.
- Seeing the profound structural deficits, it expanded into a registered organization focusing heavily on education, menstrual health, and animal rescue.
- Headquartered in Uttar Pradesh, India, it is entirely powered by youth and student volunteers.`;
  }
  
  // General Fallback
  return `I have noted your query. Could you elaborate slightly or specify which campaign you are asking about? 

You can ask me questions like:
- *"Tell me about the child education drive"*
- *"How does Project Radhika help rural women?"*
- *"Can I get tax deductions for donating?"*
- *"What is Project Sheru for animals?"*

Or type **"start alignment"** to begin your volunteer profiling!`;
};

// --- GEMINI LIVE CLIENT ENGINE ---
async function callGeminiAPI(messages, apiKey) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`;
  
  // Format conversational history to Gemini API specification
  const formattedContents = messages.map(msg => ({
    role: msg.role === 'user' ? 'user' : 'model',
    parts: [{ text: msg.text }]
  }));
  
  const systemPrompt = `You are PankhAI, the highly intelligent AI ambassador and assistant for the NayePankh Foundation (registered NGO in UP, India). 
The foundation works in:
1. Child Education (Project Sonu: school enrollments, bags, remedial teaching).
2. Menstrual Hygiene & Health (Project Radhika: breaking taboos, distributing sanitary pads).
3. Basic Necessities (delivering ration packages, distributing fresh hot meals to laborers).
4. Animal Welfare (Project Sheru: feeding strays, first aid, installing reflective collars).

Rules:
- Be warm, professional, encouraging, and highly collaborative.
- Use emojis appropriately to highlight key points.
- If asked about donations, mention NayePankh has 12A and 80G tax certifications (50% tax deduction).
- Encourage the user to explore the 'Impact Planner' tab to model distributions, and the 'Onboarding Flow' to start profiling.
- Keep responses concise and formatted nicely in markdown (bold, bullet points).`;

  const requestBody = {
    contents: formattedContents,
    systemInstruction: {
      parts: [{ text: systemPrompt }]
    },
    generationConfig: {
      temperature: 0.7,
      maxOutputTokens: 500
    }
  };
  
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(requestBody)
  });
  
  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.error?.message || 'Gemini API Error');
  }
  
  const data = await response.json();
  return data.candidates?.[0]?.content?.parts?.[0]?.text || "I was unable to formulate a response. Please try again.";
}

// --- CHAT UI ENGINE ---
function appendMessage(sender, text) {
  const container = document.getElementById('chat-messages-container');
  const bubble = document.createElement('div');
  bubble.className = `message ${sender}`;
  
  const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const displayName = sender === 'user' ? 'You' : 'PankhAI';
  
  // Format response formatting (crude markdown translation to HTML)
  let formattedText = text
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.*?)\*/g, '<em>$1</em>')
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\n/g, '<br>');
  
  bubble.innerHTML = `
    <div class="message-bubble">${formattedText}</div>
    <div class="message-meta">${displayName} • ${time}</div>
  `;
  
  container.appendChild(bubble);
  container.scrollTop = container.scrollHeight;
  
  // Update memory counter
  const memoryInfo = document.getElementById('chat-memory-info');
  memoryInfo.textContent = `Memory: ${state.chatMemory.length} turns`;
}

function showTyping(show) {
  const indicator = document.getElementById('chat-typing-indicator');
  indicator.style.display = show ? 'flex' : 'none';
  const container = document.getElementById('chat-messages-container');
  container.scrollTop = container.scrollHeight;
}

// Handle User Sending Message
async function handleUserMessage(text) {
  if (!text.trim()) return;
  
  // Append user message
  appendMessage('user', text);
  state.chatMemory.push({ role: 'user', text: text });
  
  showTyping(true);
  
  // Check if we are inside the volunteer alignment onboarding state machine
  if (state.workflow.active) {
    setTimeout(async () => {
      await runWorkflowStep(text);
    }, 1000);
    return;
  }
  
  // Normal QA Chat Flow
  try {
    let replyText = "";
    if (state.apiMode === 'live' && state.apiKey) {
      replyText = await callGeminiAPI(state.chatMemory, state.apiKey);
    } else {
      // Wait for a natural beat
      await new Promise(resolve => setTimeout(resolve, 800));
      replyText = simulateAIResponse(text);
    }
    
    showTyping(false);
    appendMessage('bot', replyText);
    state.chatMemory.push({ role: 'model', text: replyText });
    soundSuccess();
  } catch (error) {
    showTyping(false);
    soundAlert();
    const errorText = `⚠️ **Connection Error**: ${error.message}. Returning to Local Simulation Mode automatically.`;
    appendMessage('bot', errorText);
    state.chatMemory.push({ role: 'model', text: errorText });
    
    // Auto-fallback
    state.apiMode = 'simulation';
    document.getElementById('api-status-badge').className = 'api-badge simulation';
    document.getElementById('api-status-text').textContent = 'Local Simulation';
  }
}

// --- GUIDED ONBOARDING FLOW STATE MACHINE ---
async function startWorkflow() {
  soundClick();
  state.workflow.active = true;
  state.workflow.step = 1;
  
  // Update UI Stepper visually
  updateStepper();
  
  const actionBtn = document.getElementById('workflow-action-btn');
  actionBtn.textContent = "Alignment In Progress...";
  actionBtn.style.opacity = '0.7';
  actionBtn.disabled = true;
  
  const welcomeText = `🚀 **Initiating NayePankh Volunteer Alignment Flow** 
  
  Let's connect your personal skills to field actions. First, **please enter your Full Name & Educational Background** (e.g. "Rohan Sharma, 2nd year B.Tech").`;
  
  showTyping(true);
  await new Promise(resolve => setTimeout(resolve, 600));
  showTyping(false);
  appendMessage('bot', welcomeText);
  state.chatMemory.push({ role: 'model', text: welcomeText });
}

async function runWorkflowStep(input) {
  showTyping(false);
  
  if (state.workflow.step === 1) {
    state.workflow.name = input;
    state.workflow.step = 2;
    updateStepper();
    
    const reply = `Nice to meet you, **${state.workflow.name}**! 

Next: **What are your primary skills or hobbies?** 
(e.g., teaching, coding, web development, graphic design, social media marketing, organizing events, writing)`;
    
    appendMessage('bot', reply);
    state.chatMemory.push({ role: 'model', text: reply });
    soundSuccess();
  } 
  else if (state.workflow.step === 2) {
    state.workflow.skills = input;
    state.workflow.step = 3;
    updateStepper();
    
    const reply = `Understood. You possess skills in **${state.workflow.skills}**. Excellent!

Which of our campaigns are you **most passionate about supporting**?
1. 🎓 **Child Education** (Project Sonu)
2. 🩸 **Menstrual Hygiene** (Project Radhika)
3. 🍲 **Basic Necessities** (Ration & Meal distribution)
4. 🐾 **Animal Relief** (Project Sheru)

*Please type the number or name of the campaign.*`;
    
    appendMessage('bot', reply);
    state.chatMemory.push({ role: 'model', text: reply });
    soundSuccess();
  } 
  else if (state.workflow.step === 3) {
    state.workflow.cause = input;
    state.workflow.step = 4;
    updateStepper();
    
    const reply = `Got it. Passionate about **${state.workflow.cause}**.

Finally, **how many hours per week** can you commit? (e.g. "5 hours", "10 hours")`;
    
    appendMessage('bot', reply);
    state.chatMemory.push({ role: 'model', text: reply });
    soundSuccess();
  } 
  else if (state.workflow.step === 4) {
    state.workflow.hours = input;
    state.workflow.step = 5; // Completed state
    
    // Complete Stepper UI
    const step4 = document.getElementById('step-4');
    step4.classList.remove('active');
    step4.classList.add('completed');
    
    // Generate Blueprint
    const roleSuggestion = suggestRole(state.workflow.skills, state.workflow.cause);
    const blueprint = `🎉 **ALIGNMENT SUCCESSFUL! HERE IS YOUR SOCIAL IMPACT BLUEPRINT**

**Candidate:** ${state.workflow.name}
**Commitment:** ${state.workflow.hours} per week
**Passion:** ${state.workflow.cause}
**Skills leveraged:** ${state.workflow.skills}

### 💼 Suggested Volunteer Role: 
**${roleSuggestion}**

### 📋 Custom Action Roadmap:
- **Week 1 (Orientation):** Welcome call, volunteer portal setup, and campaign guidelines review.
- **Week 2 (Outreach):** Direct participation in our active campaigns aligning with ${state.workflow.cause}.
- **Week 3 (Skill Application):** Leverage your skills in ${state.workflow.skills} to create campaigns and coordinate assets.
- **Monthly Milestones:** Review progress, gather community feedback, and document impacts.

---
👉 **Get Your Certificate!** Go to the **Impact Dashboard** tab. Your details have been synchronized! Input your name to download your **Certificate of Social Commitment**!`;
    
    appendMessage('bot', blueprint);
    state.chatMemory.push({ role: 'model', text: blueprint });
    soundComplete();
    
    // Sync to Certificate Form
    const nameInput = document.getElementById('cert-name');
    const roleSelect = document.getElementById('cert-role');
    
    if (nameInput) nameInput.value = state.workflow.name;
    if (roleSelect) {
      // Add custom option dynamically if it doesn't exist
      let exists = Array.from(roleSelect.options).some(opt => opt.value === roleSuggestion);
      if (!exists) {
        const newOpt = document.createElement('option');
        newOpt.value = roleSuggestion;
        newOpt.text = roleSuggestion;
        roleSelect.add(newOpt);
      }
      roleSelect.value = roleSuggestion;
    }
    
    // Reset side triggers
    const actionBtn = document.getElementById('workflow-action-btn');
    actionBtn.textContent = "Alignment Generated!";
    actionBtn.style.opacity = '1';
    actionBtn.disabled = false;
    
    state.workflow.active = false;
  }
}

function updateStepper() {
  // Reset all steps
  for (let i = 1; i <= 4; i++) {
    const el = document.getElementById(`step-${i}`);
    if (el) el.className = 'step-item';
  }
  
  // Apply state
  for (let i = 1; i < state.workflow.step; i++) {
    const el = document.getElementById(`step-${i}`);
    if (el) el.className = 'step-item completed';
  }
  
  const activeEl = document.getElementById(`step-${state.workflow.step}`);
  if (activeEl) activeEl.className = 'step-item active';
}

function suggestRole(skills, cause) {
  const s = skills.toLowerCase();
  const c = cause.toLowerCase();
  
  if (s.includes('code') || s.includes('web') || s.includes('develop') || s.includes('ai') || s.includes('program')) {
    return "Technology & AI Developer Intern";
  }
  if (s.includes('design') || s.includes('graphic') || s.includes('art') || s.includes('video') || s.includes('photoshop')) {
    return "Creative Branding Coordinator";
  }
  if (s.includes('teach') || s.includes('speak') || s.includes('explain') || s.includes('kids') || s.includes('mentor')) {
    return "Community Educator & Mentor";
  }
  if (c.includes('animal') || c.includes('dog') || c.includes('pet')) {
    return "Stray Relief Operations Associate";
  }
  if (c.includes('hygiene') || c.includes('health') || c.includes('pad') || c.includes('doctor')) {
    return "Hygiene Campaign Coordinator";
  }
  return "Social Impact Campaign Ambassador";
}

// --- SMART IMPACT PLANNER CALCULATOR ---
function initPlanner() {
  const causeCards = document.querySelectorAll('.cause-card');
  const modeRadios = document.getElementsByName('input-mode');
  const slider = document.getElementById('planner-range-slider');
  const sliderLabel = document.getElementById('slider-label-text');
  const sliderVal = document.getElementById('slider-value-display');
  const minText = document.getElementById('slider-min-text');
  const maxText = document.getElementById('slider-max-text');
  
  const generateBtn = document.getElementById('generate-blueprint-btn');
  
  causeCards.forEach(card => {
    card.addEventListener('click', () => {
      soundClick();
      causeCards.forEach(c => c.classList.remove('active'));
      card.classList.add('active');
      state.selectedCause = card.getAttribute('data-cause');
    });
  });
  
  modeRadios.forEach(radio => {
    radio.addEventListener('change', (e) => {
      soundClick();
      state.plannerMode = e.target.value;
      
      if (state.plannerMode === 'donation') {
        sliderLabel.textContent = 'Donation Amount';
        slider.min = 500;
        slider.max = 25000;
        slider.step = 500;
        slider.value = 1500;
        minText.textContent = '₹ 500';
        maxText.textContent = '₹ 25,000';
        sliderVal.textContent = '₹ 1,500';
      } else {
        sliderLabel.textContent = 'Weekly Volunteer Hours';
        slider.min = 2;
        slider.max = 40;
        slider.step = 2;
        slider.value = 6;
        minText.textContent = '2 Hours';
        maxText.textContent = '40 Hours';
        sliderVal.textContent = '6 Hours';
      }
      state.plannerValue = parseInt(slider.value);
    });
  });
  
  slider.addEventListener('input', (e) => {
    state.plannerValue = parseInt(e.target.value);
    if (state.plannerMode === 'donation') {
      sliderVal.textContent = `₹ ${state.plannerValue.toLocaleString('en-IN')}`;
    } else {
      sliderVal.textContent = `${state.plannerValue} Hours`;
    }
  });
  
  generateBtn.addEventListener('click', async () => {
    soundSuccess();
    await generateImpactBlueprint();
  });
}

async function generateImpactBlueprint() {
  const content = document.getElementById('blueprint-body-content');
  const title = document.getElementById('blueprint-title-label');
  const meta = document.getElementById('blueprint-meta-label');
  
  content.innerHTML = `
    <div style="display:flex; flex-direction:column; align-items:center; justify-content:center; height:100%; gap: 1rem;">
      <div class="typing-indicator" style="display:flex;">
        <span></span><span></span><span></span>
      </div>
      <p style="font-size:0.85rem; color:var(--text-secondary);">Synthesizing data model projections...</p>
    </div>
  `;
  
  // Model execution wait time
  await new Promise(resolve => setTimeout(resolve, 1000));
  
  const val = state.plannerValue;
  const mode = state.plannerMode;
  const cause = state.selectedCause;
  
  let metric1Val = 0;
  let metric1Label = "";
  let metric2Val = 0;
  let metric2Label = "";
  
  let markdownHTML = "";
  
  if (cause === 'education') {
    title.textContent = "Education Campaign Blueprint";
    if (mode === 'donation') {
      metric1Val = Math.floor(val / 1500);
      metric1Label = "Children Sponsored";
      metric2Val = Math.floor(val / 300);
      metric2Label = "School Supplies Kits";
      
      meta.textContent = `Donation of ₹${val.toLocaleString('en-IN')}`;
      markdownHTML = `
        <h3>🎓 Financial Projections</h3>
        <ul>
          <li><strong>Direct Enrollment Sponsorship:</strong> Allocates tuition fees and admission processing for <strong>${metric1Val} child(ren)</strong> at regional municipal schools.</li>
          <li><strong>Materials Support:</strong> Provides <strong>${metric2Val} comprehensive backpacks</strong> including notebooks, geometry tools, textbooks, and writing supplies.</li>
        </ul>
        <h3>📅 4-Phase Field Implementation</h3>
        <p><strong>Phase 1: Student Mapping (Days 1-7)</strong><br>Identifying child tea-stall/brick-kiln workers via localized street surveys.</p>
        <p><strong>Phase 2: Sourcing Materials (Days 8-12)</strong><br>Bulk procurement of school supplies from certified green local businesses.</p>
        <p><strong>Phase 3: Admission Ceremonies (Days 13-18)</strong><br>Executing public school enrollments and distribution ceremonies with parents.</p>
        <p><strong>Phase 4: Impact Audits (Quarterly)</strong><br>Monthly tracking of attendance and report card distributions.</p>
      `;
    } else {
      metric1Val = Math.floor(val * 4);
      metric1Label = "Remedial Lessons Delivered";
      metric2Val = Math.floor(val / 2);
      metric2Label = "Students Mentored";
      
      meta.textContent = `Volunteering ${val} hrs/week`;
      markdownHTML = `
        <h3>🎓 Volunteering Projections</h3>
        <ul>
          <li><strong>Lesson Delivery:</strong> Direct conduction of <strong>${metric1Val} individual academic tutoring classes</strong> in math or English per month.</li>
          <li><strong>Student Mentoring:</strong> Dedicated educational handholding for <strong>${metric2Val} under-performing students</strong> to reduce dropouts.</li>
        </ul>
        <h3>📋 Task List & Deliverables</h3>
        <p>- Designing simple multimedia learning aids (flashcards, charts).<br>- Leading weekend fun science experiments at community centers.<br>- Hosting interactive reading hours for children.</p>
      `;
    }
  } 
  else if (cause === 'hygiene') {
    title.textContent = "Hygiene Campaign Blueprint";
    if (mode === 'donation') {
      metric1Val = Math.floor(val / 150);
      metric1Label = "Women Supplied (6 Months)";
      metric2Val = Math.floor(val / 25);
      metric2Label = "Sanitary Pads Distributed";
      
      meta.textContent = `Donation of ₹${val.toLocaleString('en-IN')}`;
      markdownHTML = `
        <h3>🩸 Financial Projections</h3>
        <ul>
          <li><strong>Supply Chain Management:</strong> Procurement of <strong>${metric2Val} high-grade biodegradable sanitary pads</strong>.</li>
          <li><strong>Camp Operations:</strong> Sponsors hygiene supply logistics supporting <strong>${metric1Val} rural women</strong>.</li>
        </ul>
        <h3>📅 4-Phase Field Implementation</h3>
        <p><strong>Phase 1: Target Identification (Days 1-5)</strong><br>Coordinating with village block panchayats to map girls in low-income families.</p>
        <p><strong>Phase 2: Sanitary Logistics (Days 6-10)</strong><br>Dispatching biodegradable items to field storage centers.</p>
        <p><strong>Phase 3: Camp Conduction (Days 11-15)</strong><br>Hosting hygiene camps, providing medical consultations, and distributing pads.</p>
        <p><strong>Phase 4: Stigma Mitigation (Continuous)</strong><br>Focus groups with adolescent girls to discuss menstrual health cleanly.</p>
      `;
    } else {
      metric1Val = Math.floor(val * 2);
      metric1Label = "Awareness Seminars Facilitated";
      metric2Val = Math.floor(val * 3);
      metric2Label = "Kits Distributed Directly";
      
      meta.textContent = `Volunteering ${val} hrs/week`;
      markdownHTML = `
        <h3>🩸 Volunteering Projections</h3>
        <ul>
          <li><strong>Education Workshops:</strong> Organizing and co-facilitating <strong>${metric1Val} biological health awareness discussions</strong> monthly.</li>
          <li><strong>Field Coordination:</strong> Direct management and deployment of <strong>${metric2Val} sanitary packages</strong> directly to women.</li>
        </ul>
        <h3>📋 Task List & Deliverables</h3>
        <p>- Creating visual infographs about menstrual health guidelines.<br>- Supporting clinical doctors during local health camps.<br>- Debunking cultural taboos through community speeches.</p>
      `;
    }
  } 
  else if (cause === 'necessities') {
    title.textContent = "Necessities Campaign Blueprint";
    if (mode === 'donation') {
      metric1Val = Math.floor(val / 50);
      metric1Label = "Nutritious Meals Served";
      metric2Val = Math.floor(val / 500);
      metric2Label = "Dry Ration Kits Delivered";
      
      meta.textContent = `Donation of ₹${val.toLocaleString('en-IN')}`;
      markdownHTML = `
        <h3>🍲 Financial Projections</h3>
        <ul>
          <li><strong>Ration Supplies:</strong> Sourcing and delivering <strong>${metric2Val} dry ration boxes</strong> containing grains, pulses, spices, oil, and flour.</li>
          <li><strong>Prepared Food Outlets:</strong> Direct cooking and packaging of <strong>${metric1Val} warm meals</strong> for daily laborers.</li>
        </ul>
        <h3>📅 4-Phase Field Implementation</h3>
        <p><strong>Phase 1: Need Assessment (Days 1-3)</strong><br>Locating construction sites, slum corridors, and homeless centers.</p>
        <p><strong>Phase 2: Ration Packing (Days 4-7)</strong><br>Procuring bulk food items, portioning, and sealing dry bags.</p>
        <p><strong>Phase 3: Mobile Food Vans (Days 8-12)</strong><br>Deploying transport vehicles to distribute warm foods and ration packages.</p>
        <p><strong>Phase 4: Feedback collection (Days 13-15)</strong><br>Reviewing menu choices and dietary standards.</p>
      `;
    } else {
      metric1Val = Math.floor(val * 6);
      metric1Label = "Portions Cooked & Packed";
      metric2Val = Math.floor(val / 2);
      metric2Label = "Distribution Areas Managed";
      
      meta.textContent = `Volunteering ${val} hrs/week`;
      markdownHTML = `
        <h3>🍲 Volunteering Projections</h3>
        <ul>
          <li><strong>Kitchen Logistics:</strong> Supervising the cooking, hygienic packaging, and portioning of <strong>${metric1Val} meals</strong>.</li>
          <li><strong>Outreach Locations:</strong> Managing dispatch security across <strong>${metric2Val} key slum pockets</strong>.</li>
        </ul>
        <h3>📋 Task List & Deliverables</h3>
        <p>- Assisting head chefs in standardizing recipes.<br>- Packing food containers into thermal vans.<br>- Serving meals and managing field distribution lines safely.</p>
      `;
    }
  } 
  else if (cause === 'animal') {
    title.textContent = "Animal Welfare Blueprint";
    if (mode === 'donation') {
      metric1Val = Math.floor(val / 200);
      metric1Label = "Stray Animals Fed (1 Month)";
      metric2Val = Math.floor(val / 500);
      metric2Label = "First Aid & Vet Visits";
      
      meta.textContent = `Donation of ₹${val.toLocaleString('en-IN')}`;
      markdownHTML = `
        <h3>🐾 Financial Projections</h3>
        <ul>
          <li><strong>Feed Sourcing:</strong> Sponsoring healthy meals (kibble, milk, rice) to feed <strong>${metric1Val} stray dogs and cows</strong>.</li>
          <li><strong>Clinical Aid:</strong> Funds vet checkups, rabies vaccinations, and first-aid dressings for <strong>${metric2Val} injured animals</strong>.</li>
        </ul>
        <h3>📅 4-Phase Field Implementation</h3>
        <p><strong>Phase 1: Location Surveys (Days 1-5)</strong><br>Mapping street animal densities in city sectors.</p>
        <p><strong>Phase 2: Sourcing Feed (Days 6-8)</strong><br>Collaborating with pet food brands for bulk high-quality kibble.</p>
        <p><strong>Phase 3: Rescue & Feed Drives (Days 9-14)</strong><br>Feeding strays and dressing non-severe wounds programmatically.</p>
        <p><strong>Phase 4: Tagging & Collars (Days 15-20)</strong><br>Securing reflective glow collars onto stray dogs to prevent road accidents.</p>
      `;
    } else {
      metric1Val = Math.floor(val * 5);
      metric1Label = "Voiceless Strays Fed Daily";
      metric2Val = Math.floor(val / 3);
      metric2Label = "Injured Animals Assisted";
      
      meta.textContent = `Volunteering ${val} hrs/week`;
      markdownHTML = `
        <h3>🐾 Volunteering Projections</h3>
        <ul>
          <li><strong>Feeding Drives:</strong> Directly organizing feeding trails supporting <strong>${metric1Val} stray animals</strong>.</li>
          <li><strong>Rescue Support:</strong> Aiding first-aid applications and veterinary visits for <strong>${metric2Val} sick strays</strong>.</li>
        </ul>
        <h3>📋 Task List & Deliverables</h3>
        <p>- Organizing local community stray census.<br>- Helping put reflective protective collars on dogs.<br>- Setting up earthen clay drinking water bowls around city trees.</p>
      `;
    }
  }
  
  content.innerHTML = `
    <div class="stat-grid">
      <div class="stat-item">
        <div class="stat-value">${metric1Val.toLocaleString('en-IN')}</div>
        <div class="stat-label">${metric1Label}</div>
      </div>
      <div class="stat-item">
        <div class="stat-value">${metric2Val.toLocaleString('en-IN')}</div>
        <div class="stat-label">${metric2Label}</div>
      </div>
    </div>
    
    <div class="markdown-output">
      ${markdownHTML}
    </div>
  `;
}

// --- HTML5 CANVAS CERTIFICATE DRAWING ENGINE ---
function drawCertificate() {
  const canvas = document.getElementById('cert-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  
  // Set dimensions to double size for high-DPI crisp rendering
  const width = 800;
  const height = 560;
  canvas.width = width;
  canvas.height = height;
  
  // Get input values
  const nameEl = document.getElementById('cert-name');
  const roleEl = document.getElementById('cert-role');
  
  const recipientName = nameEl ? nameEl.value.trim() || 'NayePankh Supporter' : 'NayePankh Supporter';
  const assignedRole = roleEl ? roleEl.value || 'AI Social Impact Advocate' : 'AI Social Impact Advocate';
  const currentDate = new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });
  
  // Set theme background colors dynamically matching app theme
  let bgGradient;
  let textPrimary, textSecondary, textAccent, borderGlow;
  
  if (state.theme === 'dark') {
    // Elegant Dark Theme Certificate
    bgGradient = ctx.createLinearGradient(0, 0, width, height);
    bgGradient.addColorStop(0, '#0c101d');
    bgGradient.addColorStop(0.5, '#151b2d');
    bgGradient.addColorStop(1, '#080c14');
    
    textPrimary = '#f3f4f6';
    textSecondary = '#9ca3af';
    textAccent = '#c084fc'; // Light purple
    borderGlow = '#8b5cf6';
  } else {
    // Sleek Light Theme Certificate
    bgGradient = ctx.createLinearGradient(0, 0, width, height);
    bgGradient.addColorStop(0, '#ffffff');
    bgGradient.addColorStop(0.5, '#f8fafc');
    bgGradient.addColorStop(1, '#f1f5f9');
    
    textPrimary = '#1e293b';
    textSecondary = '#64748b';
    textAccent = '#7c3aed'; // Deep purple
    borderGlow = '#cbd5e1';
  }
  
  ctx.fillStyle = bgGradient;
  ctx.fillRect(0, 0, width, height);
  
  // Draw glowing abstract wing pattern in the background
  ctx.save();
  ctx.globalAlpha = state.theme === 'dark' ? 0.08 : 0.04;
  ctx.translate(width / 2, height / 2);
  
  ctx.beginPath();
  // Left Wing
  ctx.moveTo(0, 50);
  ctx.bezierCurveTo(-150, -100, -280, -50, -320, 100);
  ctx.bezierCurveTo(-220, 150, -100, 100, 0, 50);
  // Right Wing
  ctx.moveTo(0, 50);
  ctx.bezierCurveTo(150, -100, 280, -50, 320, 100);
  ctx.bezierCurveTo(220, 150, 100, 100, 0, 50);
  
  ctx.fillStyle = borderGlow;
  ctx.fill();
  ctx.restore();
  
  // Draw double borders
  ctx.strokeStyle = borderGlow;
  ctx.lineWidth = 6;
  ctx.strokeRect(20, 20, width - 40, height - 40);
  
  ctx.strokeStyle = textAccent;
  ctx.lineWidth = 1.5;
  ctx.strokeRect(30, 30, width - 60, height - 60);
  
  // Draw decorative corner elements
  const drawCorner = (x, y, xDir, yDir) => {
    ctx.strokeStyle = textAccent;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x, y + yDir * 30);
    ctx.lineTo(x, y);
    ctx.lineTo(x + xDir * 30, y);
    ctx.stroke();
  };
  
  drawCorner(35, 35, 1, 1);
  drawCorner(width - 35, 35, -1, 1);
  drawCorner(35, height - 35, 1, -1);
  drawCorner(width - 35, height - 35, -1, -1);
  
  // --- TEXT LAYOUT ---
  ctx.textAlign = 'center';
  
  // 1. NayePankh Foundation header
  ctx.font = 'bold 24px Outfit';
  ctx.fillStyle = textAccent;
  ctx.fillText('NayePankh Foundation', width / 2, 80);
  
  ctx.font = '600 10px Outfit';
  ctx.fillStyle = textSecondary;
  ctx.letterSpacing = '3px';
  ctx.fillText('REGISTERED SOCIAL NGO • UTTAR PRADESH, INDIA', width / 2, 102);
  ctx.letterSpacing = '0px'; // reset
  
  // Separator
  ctx.strokeStyle = textSecondary;
  ctx.globalAlpha = 0.2;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(width / 2 - 120, 118);
  ctx.lineTo(width / 2 + 120, 118);
  ctx.stroke();
  ctx.globalAlpha = 1.0;
  
  // 2. Certificate title
  ctx.font = '800 32px Outfit';
  ctx.fillStyle = textPrimary;
  ctx.fillText('CERTIFICATE OF COMMITMENT', width / 2, 165);
  
  ctx.font = '400 14px Outfit';
  ctx.fillStyle = textSecondary;
  ctx.fillText('This is proudly awarded to', width / 2, 215);
  
  // 3. Recipient Name (Large)
  ctx.font = 'bold 36px Outfit';
  ctx.fillStyle = textAccent;
  ctx.fillText(recipientName, width / 2, 270);
  
  // Underline for name
  ctx.strokeStyle = textAccent;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(width / 2 - 180, 285);
  ctx.lineTo(width / 2 + 180, 285);
  ctx.stroke();
  
  // 4. Citation statement
  ctx.font = '400 15px Outfit';
  ctx.fillStyle = textSecondary;
  ctx.fillText('for their alignment and support toward social development as a certified', width / 2, 330);
  
  ctx.font = 'bold 18px Outfit';
  ctx.fillStyle = textPrimary;
  ctx.fillText(assignedRole, width / 2, 362);
  
  ctx.font = '400 13px Outfit';
  ctx.fillStyle = textSecondary;
  ctx.fillText('collaborating with NayePankh campaigns to support local communities.', width / 2, 390);
  
  // 5. Footer date and signatures
  // Date Block (Left)
  ctx.textAlign = 'left';
  ctx.font = '500 13px Outfit';
  ctx.fillStyle = textPrimary;
  ctx.fillText(currentDate, 80, 470);
  ctx.font = '400 11px Outfit';
  ctx.fillStyle = textSecondary;
  ctx.fillText('DATE OF EMISSION', 80, 488);
  
  // Signature Block (Right)
  ctx.textAlign = 'right';
  ctx.font = 'italic 500 18px Outfit';
  ctx.fillStyle = textAccent;
  ctx.fillText('Prashant Shukla', width - 80, 465);
  ctx.font = '400 11px Outfit';
  ctx.fillStyle = textSecondary;
  ctx.fillText('FOUNDER, NAYEPANKH FOUNDATION', width - 80, 488);
  
  // Gold Seal / Stamp Graphic (Center Bottom)
  ctx.textAlign = 'center';
  ctx.save();
  ctx.translate(width / 2, 470);
  
  // Draw star-like seal
  ctx.strokeStyle = textAccent;
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let i = 0; i < 16; i++) {
    const angle = (i * Math.PI) / 8;
    const r = i % 2 === 0 ? 25 : 18;
    ctx.lineTo(Math.cos(angle) * r, Math.sin(angle) * r);
  }
  ctx.closePath();
  ctx.fillStyle = state.theme === 'dark' ? 'rgba(192, 132, 252, 0.1)' : 'rgba(124, 58, 237, 0.05)';
  ctx.fill();
  ctx.stroke();
  
  // Inner ring
  ctx.beginPath();
  ctx.arc(0, 0, 14, 0, Math.PI * 2);
  ctx.stroke();
  
  ctx.font = 'bold 7px Outfit';
  ctx.fillStyle = textPrimary;
  ctx.fillText('OFFICIAL', 0, -2);
  ctx.fillText('SEAL', 0, 6);
  
  ctx.restore();
}

// Download Canvas Image
function downloadCertificate() {
  soundClick();
  const canvas = document.getElementById('cert-canvas');
  if (!canvas) return;
  
  const link = document.createElement('a');
  link.download = 'nayepankh_social_commitment.png';
  link.href = canvas.toDataURL('image/png');
  link.click();
  soundSuccess();
}

// --- INITIALIZE & EVENT ATTACHMENTS ---
document.addEventListener('DOMContentLoaded', () => {
  // Initialize canvas backdrop particles
  initParticles();
  
  // Initialize navigation and tab views
  initTabs();
  
  // Initialize dark/light theme systems
  initTheme();
  
  // Initialize configurations and modals
  initSettings();
  
  // Initialize impact planner page
  initPlanner();
  
  // --- CHAT FORM SUBMISSION ---
  const chatForm = document.getElementById('chat-submit-form');
  const chatInput = document.getElementById('chat-user-input');
  
  if (chatForm && chatInput) {
    chatForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const text = chatInput.value.trim();
      if (!text) return;
      
      chatInput.value = '';
      await handleUserMessage(text);
    });
  }
  
  // --- GUIDED WORKFLOW TRIGGER ---
  const workflowBtn = document.getElementById('workflow-action-btn');
  if (workflowBtn) {
    workflowBtn.addEventListener('click', async () => {
      if (!state.workflow.active) {
        await startWorkflow();
      }
    });
  }
  
  // --- CERTIFICATE FORM TRIGGERS ---
  const certPreviewBtn = document.getElementById('generate-cert-preview-btn');
  const downloadBtn = document.getElementById('download-cert-btn');
  const certNameInput = document.getElementById('cert-name');
  const certRoleSelect = document.getElementById('cert-role');
  
  if (certPreviewBtn) {
    certPreviewBtn.addEventListener('click', () => {
      soundSuccess();
      drawCertificate();
    });
  }
  
  if (downloadBtn) {
    downloadBtn.addEventListener('click', downloadCertificate);
  }
  
  // Refresh certificate preview when name is edited
  if (certNameInput) {
    certNameInput.addEventListener('input', drawCertificate);
  }
  if (certRoleSelect) {
    certRoleSelect.addEventListener('change', drawCertificate);
  }
  
  // First draw on load
  drawCertificate();
  
  // Trigger initial dummy animation for dashboard stat cards on screen
  setTimeout(() => {
    // Update dashboard progress animations slowly
    document.getElementById('stat-edu-progress').style.width = '48%';
    document.getElementById('stat-hyg-progress').style.width = '41%';
    document.getElementById('stat-nec-progress').style.width = '48%';
    document.getElementById('stat-vol-progress').style.width = '68%';
  }, 500);
});
