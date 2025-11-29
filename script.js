
// Static goal templates with basic attributes
const GOAL_TEMPLATES = [
  {
    id: "emergency",
    name: "Emergency Cushion",
    category: "Safety",
    risk: "Low",
    baseFactor: 0.4, // 40% of monthly income
    minMonths: 2,
    description: "Build a basic cushion for medical or sudden expenses."
  },
  {
    id: "rentBuffer",
    name: "1 Month Rent Buffer",
    category: "Safety",
    risk: "Low",
    baseFactor: 0.6,
    minMonths: 3,
    description: "Keep one month of rent aside as a peace-of-mind buffer."
  },
  {
    id: "upgradeFund",
    name: "Lifestyle Upgrade Fund",
    category: "Lifestyle",
    risk: "Medium",
    baseFactor: 0.5,
    minMonths: 4,
    description: "Save for a phone, laptop or small lifestyle upgrade."
  },
  {
    id: "learning",
    name: "Learning & Upskilling",
    category: "Growth",
    risk: "Medium",
    baseFactor: 0.3,
    minMonths: 3,
    description: "Budget for a course, certification or skill-building."
  },
  {
    id: "familySupport",
    name: "Family Support Pot",
    category: "Family",
    risk: "Low",
    baseFactor: 0.4,
    minMonths: 4,
    description: "A small recurring pot to support parents or dependents."
  },
  {
    id: "travel",
    name: "Mini Travel Fund",
    category: "Lifestyle",
    risk: "Medium",
    baseFactor: 0.35,
    minMonths: 5,
    description: "A short break or hometown trip without guilt."
  },
  {
    id: "taxBuffer",
    name: "Tax / Big Bill Buffer",
    category: "Safety",
    risk: "Low",
    baseFactor: 0.5,
    minMonths: 5,
    description: "For annual insurance, tax or other predictable big bills."
  },
  {
    id: "freedomFund",
    name: "Freedom Option Fund",
    category: "Wealth",
    risk: "Medium-High",
    baseFactor: 0.6,
    minMonths: 6,
    description: "Slow compounding pot to give you future options."
  }
];

const COLLECTIONS = [
  {
    id: "starterSafety",
    name: "Starter Safety Pack",
    emoji: "🛡️",
    description: "For early earners who want to stop living paycheck-to-paycheck.",
    goalIds: ["emergency", "rentBuffer", "taxBuffer"]
  },
  {
    id: "growthAndSkills",
    name: "Career Growth Pack",
    emoji: "📈",
    description: "Upskill while keeping a basic cushion.",
    goalIds: ["emergency", "learning", "freedomFund"]
  },
  {
    id: "familyFirst",
    name: "Family First Pack",
    emoji: "👨‍👩‍👧",
    description: "Prioritise stability and support for dependents.",
    goalIds: ["emergency", "familySupport", "taxBuffer"]
  },
  {
    id: "gigWorker",
    name: "Gig Worker Stability",
    emoji: "🎧",
    description: "Buffer against volatile income with optional upside.",
    goalIds: ["rentBuffer", "emergency", "freedomFund"]
  }
];

const personaLabels = {
  student: "Student • Starting small, big runway",
  earner: "Working professional • Stable growth",
  family: "Family stage • Multi-responsibility juggler",
  gig: "Gig / Freelancer • Volatile income manager"
};

document.addEventListener("DOMContentLoaded", () => {
  const btn = document.getElementById("generateBtn");
  btn.addEventListener("click", () => handleGenerate());

  renderCollections();

  // Default profile: 50k, balanced, working professional, stable
  const incomeInput = document.getElementById("income");
  if (!incomeInput.value) {
    incomeInput.value = 50000;
  }
  document.getElementById("spending").value = "medium";
  document.getElementById("life").value = "earner";
  document.getElementById("volatility").value = "stable";

  // Auto-generate default stack on load
  handleGenerate();
});

// Generate goals based on user inputs
function handleGenerate(optionalCollectionId) {
  const income = Number(document.getElementById("income").value || 0);
  const spending = document.getElementById("spending").value;
  const life = document.getElementById("life").value;
  const volatility = document.getElementById("volatility").value;

  if (!income || income < 1000) {
    alert("Please enter a realistic monthly income (₹10,000 – ₹2,00,000).");
    return;
  }

  const personaChip = document.getElementById("personaChip");
  personaChip.textContent = personaLabels[life] || "Personalised Jar persona";

  let goals;
  if (optionalCollectionId) {
    const col = COLLECTIONS.find(c => c.id === optionalCollectionId);
    const filterIds = col ? col.goalIds : null;
    goals = buildGoalsForProfile(income, spending, life, volatility, filterIds);
  } else {
    goals = buildGoalsForProfile(income, spending, life, volatility);
  }

  updatePlan(goals, income, spending, life, volatility);
}

// Shared update logic used by both primary generate and collection selection
function updatePlan(goals, income, spending, life, volatility) {
  renderGoals(goals);
  renderSummary(goals, income, volatility, spending);
  renderInsights(goals, income, spending, life, volatility);

  document.getElementById("emptyState").classList.add("hidden");
  document.getElementById("resultsWrapper").classList.remove("hidden");
}

// Create concrete goal recommendations from templates
// goalIdFilter: optional array of template IDs for a pre-built collection
function buildGoalsForProfile(income, spending, life, volatility, goalIdFilter) {
  const spendingFactor = spending === "low" ? 1.1 : spending === "medium" ? 1.0 : 0.8;
  const volatilityFactor = volatility === "stable" ? 1.0 : volatility === "some" ? 0.9 : 0.8;

  // Prioritise template IDs based on life stage
  let priorityOrder;
  if (life === "student") {
    priorityOrder = ["learning", "emergency", "upgradeFund", "travel", "freedomFund"];
  } else if (life === "family") {
    priorityOrder = ["familySupport", "emergency", "rentBuffer", "taxBuffer", "freedomFund"];
  } else if (life === "gig") {
    priorityOrder = ["rentBuffer", "emergency", "taxBuffer", "freedomFund", "travel"];
  } else {
    // earner
    priorityOrder = ["emergency", "rentBuffer", "learning", "upgradeFund", "freedomFund"];
  }

  let selectedTemplates;
  if (goalIdFilter && goalIdFilter.length) {
    selectedTemplates = goalIdFilter
      .map(id => GOAL_TEMPLATES.find(t => t.id === id))
      .filter(Boolean);
  } else {
    selectedTemplates = GOAL_TEMPLATES.filter(t => priorityOrder.includes(t.id));
  }

  const results = selectedTemplates.map((tpl, index) => {
    // scale amount to income & behaviour
    const baseAmount = income * tpl.baseFactor;
    const tunedAmount = Math.round(baseAmount * spendingFactor * volatilityFactor);

    const maxRecommendedMonthlyCommit = income * 0.25; // don't overshoot 25% of income per goal
    const baseMonths = Math.max(tpl.minMonths, 2 + index); // later goals naturally longer

    // daily save and months tuned to keep monthly burden sane
    let months = baseMonths;
    let dailySave = tunedAmount / (months * 30);
    while (dailySave * 30 > maxRecommendedMonthlyCommit && months < 18) {
      months += 1;
      dailySave = tunedAmount / (months * 30);
    }

    const monthlyCommit = dailySave * 30;

    // feasibility: start from 90 and penalise for spending, volatility and aggressiveness
    let feasibility = 90;
    if (spending === "high") feasibility -= 12;
    if (spending === "medium") feasibility -= 4;
    if (volatility === "some") feasibility -= 8;
    if (volatility === "high") feasibility -= 18;
    if (monthlyCommit > income * 0.22) feasibility -= 15;
    if (monthlyCommit > income * 0.3) feasibility -= 20;

    feasibility = Math.max(25, Math.min(98, Math.round(feasibility)));

    const returnBand = tpl.risk === "Low" ? "3–5% (low risk)" :
                       tpl.risk === "Medium" ? "6–10% (balanced)" :
                       "10%+ (market linked)";

    return {
      id: tpl.id,
      name: tpl.name,
      category: tpl.category,
      risk: tpl.risk,
      description: tpl.description,
      amount: Math.round(tunedAmount / 100) * 100, // round to nearest 100
      months,
      dailySave: Math.round(dailySave / 10) * 10 || 50,
      feasibility,
      monthlyCommit: Math.round(monthlyCommit),
      returnBand
    };
  });

  // keep top 4–5 so that plan is realistic
  return results.slice(0, 5);
}

// Render goal cards
function renderGoals(goals) {
  const grid = document.getElementById("goalsGrid");
  grid.innerHTML = "";

  goals.forEach(goal => {
    const card = document.createElement("div");
    card.className = "goal-card";

    const scoreLevel = goal.feasibility >= 80 ? "high" :
                       goal.feasibility >= 60 ? "medium" : "low";

    card.innerHTML = `
      <div class="goal-main">
        <div class="goal-title-row">
          <div class="goal-title">${goal.name}</div>
          <div class="goal-pill">${goal.category}</div>
        </div>
        <div class="goal-meta">
          <span>🎯 Target: <strong>₹${formatINR(goal.amount)}</strong></span>
          <span>📅 ${goal.months} months</span>
          <span>📊 ${goal.returnBand}</span>
        </div>
        <div class="goal-meta">
          <span>💸 Daily save: <strong>₹${formatINR(goal.dailySave)}</strong></span>
          <span>≈ Monthly: ₹${formatINR(goal.monthlyCommit)}</span>
        </div>
        <div class="goal-note">${goal.description}</div>
      </div>
      <div class="goal-side">
        <div>
          <div class="score-badge ${scoreLevel}">
            ${scoreEmoji(scoreLevel)} Feasibility: ${goal.feasibility}/100
          </div>
          <div class="score-bar">
            <div class="score-fill" style="width:${goal.feasibility}%;"></div>
          </div>
        </div>
        <div class="goal-note">
          ${sideNoteForGoal(scoreLevel)}
        </div>
      </div>
    `;

    grid.appendChild(card);
  });
}

// Render plan summary pills
function renderSummary(goals, income, volatility, spending) {
  const totalMonthly = goals.reduce((sum, g) => sum + g.monthlyCommit, 0);
  const coverageMonths = goals.reduce((sum, g) => sum + (g.category === "Safety" ? 1 : 0), 0);

  const summary = document.getElementById("planSummary");
  summary.innerHTML = "";

  const items = [
    `Total monthly save: ₹${formatINR(totalMonthly)} (~${Math.round((totalMonthly / income) * 100)}% of income)`,
    `# of active goals: ${goals.length}`,
    `Safety coverage: ${coverageMonths}+ months of basic buffers`,
    `Profile: ${spendingLabel(spending)}, ${volatilityLabel(volatility)}`
  ];

  items.forEach(text => {
    const pill = document.createElement("div");
    pill.className = "summary-pill";
    pill.textContent = text;
    summary.appendChild(pill);
  });
}

// Render collections (static)
function renderCollections() {
  const grid = document.getElementById("collectionsGrid");
  grid.innerHTML = "";
  COLLECTIONS.forEach(col => {
    const card = document.createElement("div");
    card.className = "collection-card";
    card.dataset.collectionId = col.id;
    card.innerHTML = `
      <h4>${col.emoji} ${col.name}</h4>
      <p>${col.description}</p>
      <div class="collection-meta">${col.goalIds.length} goals • Tap to load stack</div>
    `;
    card.addEventListener("click", () => applyCollection(col.id));
    grid.appendChild(card);
  });
}

function applyCollection(id) {
  highlightCollection(id);
  // reuse current profile values but constrain to collection goals
  const income = Number(document.getElementById("income").value || 50000);
  const spending = document.getElementById("spending").value;
  const life = document.getElementById("life").value;
  const volatility = document.getElementById("volatility").value;

  handleGenerate(id); // recompute goals using this collection
}

function highlightCollection(id) {
  const all = document.querySelectorAll(".collection-card");
  all.forEach(card => {
    card.classList.toggle("active", card.dataset.collectionId === id);
  });
}

// Render behaviour & risk insights
function renderInsights(goals, income, spending, life, volatility) {
  const list = document.getElementById("insightsList");
  list.innerHTML = "";

  const avgFeas = Math.round(goals.reduce((s,g)=>s+g.feasibility,0) / goals.length);
  const totalMonthly = goals.reduce((s,g)=>s+g.monthlyCommit,0);

  const insights = [];

  if (avgFeas >= 80) {
    insights.push(["Strong plan", "Your goal stack looks realistic with a high overall feasibility score."]);
  } else if (avgFeas >= 60) {
    insights.push(["Slight stretch", "Your plan is doable but might need discipline around mid-month spends."]);
  } else {
    insights.push(["Aggressive stack", "This plan is ambitious. Consider extending timelines for 1–2 goals."]);
  }

  if (totalMonthly > income * 0.25) {
    insights.push(["Monthly load warning", "You are allocating more than 25% of income to saving. Drop 1 lifestyle goal if this feels tight."]);
  } else {
    insights.push(["Healthy save rate", "You are saving within a comfortable band for your income profile."]);
  }

  if (volatility !== "stable") {
    insights.push(["Volatile income", "Switch on 'auto pause' in real Jar journeys during low-income months to avoid plan guilt."]);
  }

  if (life === "student" || life === "earner") {
    insights.push(["Compounding window", "You have a long runway. Even modest but consistent saving greatly boosts long-term freedom pots."]);
  } else if (life === "family") {
    insights.push(["Many responsibilities", "Keep at least 2 safety-focused goals active before prioritising lifestyle upgrades."]);
  }

  if (spending === "high") {
    insights.push(["Impulse pattern", "Start by locking in very small daily saves and then step-up after 60–90 days of streaks."]);
  }

  insights.forEach(([label, text]) => {
    const item = document.createElement("div");
    item.className = "insight-item";
    item.innerHTML = `<span>${label}:</span> ${text}`;
    list.appendChild(item);
  });
}

// Helpers
function formatINR(num) {
  return num.toLocaleString("en-IN");
}

function scoreEmoji(level) {
  if (level === "high") return "🟢";
  if (level === "medium") return "🟡";
  return "🔴";
}

function sideNoteForGoal(level) {
  if (level === "high") return "Feels well-balanced for your profile.";
  if (level === "medium") return "Slightly stretchy — watch spends around mid-month.";
  return "Aggressive target — consider extending the timeline if it feels heavy.";
}

function spendingLabel(spending) {
  if (spending === "low") return "disciplined spender";
  if (spending === "medium") return "balanced spender";
  return "impulse-prone spender";
}

function volatilityLabel(volatility) {
  if (volatility === "stable") return "stable income";
  if (volatility === "some") return "somewhat volatile income";
  return "highly volatile income";
}
