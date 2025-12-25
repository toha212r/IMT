// ================================
// STATE MANAGEMENT
// ================================
let userState = {
    height: null,
    weight: null,
    age: null,
    gender: null,
    bmi: null,
    category: null,
    activityLevel: null,
    goal: null,
    tdee: null,
    bmr: null,
    healthScore: 0
};

// ================================
// INITIALIZATION
// ================================
document.addEventListener('DOMContentLoaded', function() {
    initNavigation();
    initMobileMenu();
    addInputListeners();
});

// ================================
// NAVIGATION LOGIC
// ================================
function initNavigation() {
    const navLinks = document.querySelectorAll('.nav-link');
    
    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const section = this.getAttribute('data-section');
            navigateToSection(section);
            closeNavMenu();
        });
    });
}

function navigateToSection(sectionId) {
    // Hide all sections
    const sections = document.querySelectorAll('.section');
    sections.forEach(section => {
        section.classList.remove('active');
    });

    // Show selected section
    const targetSection = document.getElementById(sectionId);
    if (targetSection) {
        targetSection.classList.add('active');
    }

    // Update navbar links
    const navLinks = document.querySelectorAll('.nav-link');
    navLinks.forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('data-section') === sectionId) {
            link.classList.add('active');
        }
    });

    // Scroll to top
    window.scrollTo(0, 0);
}

function scrollToSection(sectionId) {
    navigateToSection(sectionId);
}

// ================================
// MOBILE MENU
// ================================
function initMobileMenu() {
    const hamburger = document.querySelector('.hamburger');
    const navMenu = document.querySelector('.nav-menu');

    if (hamburger) {
        hamburger.addEventListener('click', function() {
            navMenu.classList.toggle('active');
        });
    }
}

function closeNavMenu() {
    const navMenu = document.querySelector('.nav-menu');
    if (navMenu) {
        navMenu.classList.remove('active');
    }
}

// ================================
// INPUT LISTENERS
// ================================
function addInputListeners() {
    document.getElementById('height')?.addEventListener('input', updateUserState);
    document.getElementById('weight')?.addEventListener('input', updateUserState);
    document.getElementById('age')?.addEventListener('input', updateUserState);
    document.getElementById('gender')?.addEventListener('change', updateUserState);
    document.getElementById('activityLevel')?.addEventListener('change', updateHealthMetrics);
    document.getElementById('goal')?.addEventListener('change', updateHealthMetrics);
}

function updateUserState() {
    userState.height = parseFloat(document.getElementById('height').value);
    userState.weight = parseFloat(document.getElementById('weight').value);
    userState.age = parseInt(document.getElementById('age').value);
    userState.gender = document.getElementById('gender').value;
}

// ================================
// BMI CALCULATOR
// ================================
function calculateBMI() {
    updateUserState();

    // Validation
    if (!userState.height || !userState.weight || !userState.age || !userState.gender) {
        alert('Пожалуйста, заполни все поля');
        return;
    }

    if (userState.height < 100 || userState.height > 250) {
        alert('Рост должен быть от 100 до 250 см');
        return;
    }

    if (userState.weight < 20 || userState.weight > 300) {
        alert('Вес должен быть от 20 до 300 кг');
        return;
    }

    // Calculate BMI
    const heightInMeters = userState.height / 100;
    userState.bmi = parseFloat((userState.weight / (heightInMeters ** 2)).toFixed(1));

    // Determine category
    if (userState.bmi < 18.5) {
        userState.category = 'Недостаточный вес';
    } else if (userState.bmi < 25) {
        userState.category = 'Нормальный вес';
    } else if (userState.bmi < 30) {
        userState.category = 'Избыточный вес';
    } else {
        userState.category = 'Ожирение';
    }

    // Calculate BMR (Харрис-Бенедикт)
    calculateBMR();

    // Display results
    displayBMIResult();
    displayTips();
    updateHealthMetrics();
}

function calculateBMR() {
    if (userState.gender === 'male') {
        userState.bmr = 88.362 + 
            (13.397 * userState.weight) + 
            (4.799 * userState.height) - 
            (5.677 * userState.age);
    } else if (userState.gender === 'female') {
        userState.bmr = 447.593 + 
            (9.247 * userState.weight) + 
            (3.098 * userState.height) - 
            (4.330 * userState.age);
    }
    
    userState.bmr = Math.round(userState.bmr);
}

function displayBMIResult() {
    const resultContainer = document.getElementById('resultContainer');
    const bmiValue = document.getElementById('bmiValue');
    const bmiCategory = document.getElementById('bmiCategory');
    const resultDescription = document.getElementById('resultDescription');
    const normalRange = document.getElementById('normalRange');
    const tdeeValue = document.getElementById('tdeeValue');
    const idealWeight = document.getElementById('idealWeight');
    const scaleIndicator = document.getElementById('scaleIndicator');

    // Update values
    bmiValue.textContent = userState.bmi;
    bmiCategory.textContent = userState.category;

    // Update scale indicator position
    let position = ((userState.bmi - 10) / 40) * 100; // Scale from 10 to 50
    position = Math.max(0, Math.min(100, position)); // Clamp 0-100
    scaleIndicator.style.left = position + '%';

    // Update category color
    if (userState.bmi < 18.5) {
        bmiCategory.style.color = '#3498db';
    } else if (userState.bmi < 25) {
        bmiCategory.style.color = '#2ecc71';
    } else if (userState.bmi < 30) {
        bmiCategory.style.color = '#f39c12';
    } else {
        bmiCategory.style.color = '#e74c3c';
    }

    // Description
    const descriptions = {
        'Недостаточный вес': 'Твой вес ниже нормы. Рекомендуется сбалансированное питание с достаточным количеством калорий и белка.',
        'Нормальный вес': 'Отлично! Твой вес находится в норме. Продолжай поддерживать здоровый образ жизни.',
        'Избыточный вес': 'У тебя избыточный вес. Рекомендуется умеренное снижение калорийности и регулярная физическая активность.',
        'Ожирение': 'Необходимо снижение веса. Консультация с врачом или диетологом поможет составить персональный план.'
    };
    resultDescription.textContent = descriptions[userState.category];

    // Normal range
    const heightInMeters = userState.height / 100;
    const minWeight = Math.round(18.5 * (heightInMeters ** 2));
    const maxWeight = Math.round(24.9 * (heightInMeters ** 2));
    normalRange.textContent = `${minWeight} - ${maxWeight} кг`;

    // Ideal weight (center of normal range)
    const idealWeightValue = Math.round((minWeight + maxWeight) / 2);
    idealWeight.textContent = `${minWeight}-${maxWeight} кг`;

    // Show results
    resultContainer.style.display = 'block';
}

// ================================
// HEALTH TIPS
// ================================
function displayTips() {
    if (!userState.category) return;

    const tips = getTipsByCategory(userState.category);
    const tipsContainer = document.getElementById('tipsContainer');
    
    tipsContainer.innerHTML = '';
    
    tips.forEach(tip => {
        const tipCard = document.createElement('div');
        tipCard.className = 'tip-card';
        tipCard.innerHTML = `
            <div class="tip-icon">${tip.icon}</div>
            <h3 class="tip-title">${tip.title}</h3>
            <p class="tip-content">${tip.content}</p>
            <a href="#" class="tip-link" onclick="showTipDetail(event, '${tip.title}', '${tip.fullContent}')">Подробнее →</a>
        `;
        tipsContainer.appendChild(tipCard);
    });
}

function getTipsByCategory(category) {
    const tipsDatabase = {
        'Недостаточный вес': [
            {
                icon: '🥗',
                title: 'Питание',
                content: 'Увеличь калорийность рациона. Добавь белковые продукты: мясо, рыбу, яйца, молочные продукты.',
                fullContent: 'Для набора веса нужно потреблять больше калорий, чем ты тратишь. Рекомендуется добавить к своему TDEE 300-500 ккал. Основной упор - на белки (1.6-2.2 г на кг веса) и сложные углеводы. Орехи, авокадо, масло - источники здоровых жиров.'
            },
            {
                icon: '💪',
                title: 'Тренировки',
                content: 'Силовые тренировки 3-4 раза в неделю для набора мышечной массы и здорового веса.',
                fullContent: 'Сфокусируйся на базовых упражнениях: приседания, жимы, тяги. Прогрессивная перегрузка - ключ к росту мышц. Достаточный отдых между тренировками (48 часов для одной группы мышц).'
            },
            {
                icon: '😴',
                title: 'Сон',
                content: 'Спи 7-9 часов в сутки. Хороший сон важен для восстановления и набора веса.',
                fullContent: 'Недостаток сна замедляет метаболизм и снижает аппетит. Регулярный режим сна, проветривание комнаты и отсутствие гаджетов за час до сна улучшат качество.'
            },
            {
                icon: '🎯',
                title: 'Образ жизни',
                content: 'Ешь чаще (4-5 раз в день), включи калорийные снеки: батончики, смузи, орехи.',
                fullContent: 'Частые приёмы пищи помогают накопить больше калорий без чувства переедания. Готовые смеси для набора веса, протеин-шейки - удобный способ увеличить калорийность.'
            }
        ],
        'Нормальный вес': [
            {
                icon: '🥗',
                title: 'Питание',
                content: 'Сбалансированная диета: 40% углеводов, 30% белков, 30% жиров. Ешь по своему TDEE.',
                fullContent: 'Поддерживай баланс макронутриентов. Белки (1.6-2.0 г/кг) - мышцы, углеводы (3-5 г/кг) - энергия, жиры (0.8-1.2 г/кг) - гормоны. Включай цельнозерновые, овощи, фрукты.'
            },
            {
                icon: '💪',
                title: 'Тренировки',
                content: 'Сочетай кардио (150 мин/неделю) и силовые тренировки (2-3 раза/неделю).',
                fullContent: 'Кардио улучшает выносливость и здоровье сердца. Силовые - тонус мышц. Чередование видов активности - разнообразие и эффективность.'
            },
            {
                icon: '😴',
                title: 'Сон',
                content: 'Спи 7-9 часов ежедневно. Это основа здоровья и восстановления.',
                fullContent: 'Стабильный режим сна регулирует гормоны, улучшает иммунитет и психоэмоциональное состояние. Важна не только длительность, но и качество.'
            },
            {
                icon: '🎯',
                title: 'Образ жизни',
                content: 'Пей 2-3 литра воды в день. Минимизируй стресс. Проводи время на свежем воздухе.',
                fullContent: 'Вода поддерживает метаболизм и здоровье кожи. Прогулки на природе, медитация, йога - отличные способы снять стресс и улучшить самочувствие.'
            }
        ],
        'Избыточный вес': [
            {
                icon: '🥗',
                title: 'Питание',
                content: 'Умеренный дефицит калорий (300-500 ккал от TDEE). Увеличь белок до 2.0-2.2 г/кг.',
                fullContent: 'Дефицит 500 ккал = потеря ~0.5 кг в неделю (безопасный темп). Белок помогает сохранить мышцы при похудении. Снизь сахар и простые углеводы. Больше овощей и клетчатки.'
            },
            {
                icon: '💪',
                title: 'Тренировки',
                content: 'Кардио 3-4 раза в неделю (30-45 мин) + силовые тренировки 2-3 раза/неделю.',
                fullContent: 'Кардио сжигает калории быстро, силовые - сохраняют мышцы. HIIT-тренировки особенно эффективны. Ходьба, бег, плавание, велосипед - выбери по предпочтениям.'
            },
            {
                icon: '😴',
                title: 'Сон',
                content: 'Спи 7-9 часов. Плохой сон замедляет потерю веса и снижает мотивацию.',
                fullContent: 'Недостаток сна повышает кортизол (гормон стресса) и аппетит. Соблюдай режим, избегай кофеина вечером, создай комфортные условия для сна.'
            },
            {
                icon: '🎯',
                title: 'Образ жизни',
                content: 'Пей 2.5-3 литра воды в день. Избегай быстрых углеводов и алкоголя. Ужинай за 2-3 часа до сна.',
                fullContent: 'Вода ускоряет метаболизм. Раннее ужин способствует лучшему пищеварению. Включай больше белка в каждый приём пищи. Отслеживай прогресс еженедельно.'
            }
        ],
        'Ожирение': [
            {
                icon: '🥗',
                title: 'Питание',
                content: 'Значительный дефицит калорий (500-750 ккал). Минимизируй простые углеводы и сахар.',
                fullContent: 'Проконсультируйся с диетологом для персональной программы. Основа - белок (2.0-2.5 г/кг), овощи, цельные зёрна. Исключи напитки с сахаром, фастфуд, жирное. Готовь дома.'
            },
            {
                icon: '💪',
                title: 'Тренировки',
                content: 'Начни с лёгких упражнений: ходьба, плавание. Постепенно увеличивай интенсивность.',
                fullContent: 'Проконсультируйся с врачом перед началом. Низкоударные упражнения (плавание, велосипед) - щадящий вариант. 150 мин умеренной активности в неделю - стартовая цель. Силовые упражнения укрепляют суставы.'
            },
            {
                icon: '😴',
                title: 'Сон',
                content: 'Спи 7-9 часов. Качественный сон критичен для похудения и здоровья.',
                fullContent: 'Нарушения сна часто сопутствуют ожирению. Правильный режим, комфортная спальня, отсутствие гаджетов перед сном - первые шаги к улучшению.'
            },
            {
                icon: '🎯',
                title: 'Образ жизни',
                content: 'Пей 3+ литра воды в день. Обратись к врачу и диетологу. Вести дневник питания.',
                fullContent: 'Профессиональная помощь увеличивает шансы успеха. Дневник питания помогает осознать привычки. Избегай пропусков приёмов пищи. Меньше сидячей работы - каждый час - 5 мин активности.'
            }
        ]
    };

    return tipsDatabase[category] || [];
}

function showTipDetail(event, title, content) {
    event.preventDefault();
    const modal = document.getElementById('tipsModal');
    const modalBody = document.getElementById('modalBody');
    
    modalBody.innerHTML = `
        <h3>${title}</h3>
        <p>${content}</p>
    `;
    
    modal.classList.add('active');
}

function closeModal() {
    const modal = document.getElementById('tipsModal');
    modal.classList.remove('active');
}

// Close modal when clicking outside
window.addEventListener('click', function(event) {
    const modal = document.getElementById('tipsModal');
    if (event.target === modal) {
        modal.classList.remove('active');
    }
});

// ================================
// HEALTH METRICS UPDATE
// ================================
function updateHealthMetrics() {
    if (!userState.bmi) return;

    updateActivityLevel();
    updateTDEE();
    updateWaterIntake();
    updateHealthScore();
    updateGoalCalories();
    updateBMRDisplay();
}

function updateActivityLevel() {
    userState.activityLevel = document.getElementById('activityLevel').value;
}

function updateTDEE() {
    if (!userState.bmr || !userState.activityLevel) {
        userState.tdee = Math.round(userState.bmr * 1.55 || 2000);
    } else {
        const multipliers = {
            'sedentary': 1.2,
            'light': 1.375,
            'moderate': 1.55,
            'active': 1.725,
            'very_active': 1.9
        };
        userState.tdee = Math.round(userState.bmr * (multipliers[userState.activityLevel] || 1.55));
    }
    
    document.getElementById('tdeeValue').textContent = userState.tdee + ' ккал';
}

function updateWaterIntake() {
    // Рекомендация: 30-35 мл на кг веса, или 2-3 литра в день
    let waterLiters = Math.round((userState.weight * 0.035) * 10) / 10;
    waterLiters = Math.max(2, Math.min(waterLiters, 4)); // 2-4 литра
    
    document.getElementById('waterIntake').textContent = waterLiters + ' л';
    
    const waterTip = document.getElementById('waterTip');
    if (userState.activityLevel === 'very_active' || userState.activityLevel === 'active') {
        waterTip.textContent = 'При высокой активности пей больше!';
    } else {
        waterTip.textContent = 'Распредели воду равномерно в течение дня';
    }
}

function updateGoalCalories() {
    const goal = document.getElementById('goal').value;
    let goalCalories = userState.tdee;

    if (goal === 'lose') {
        goalCalories = Math.round(userState.tdee - 500);
        document.getElementById('goalDescription').textContent = 'для здорового похудения (дефицит 500 ккал)';
    } else if (goal === 'gain') {
        goalCalories = Math.round(userState.tdee + 300);
        document.getElementById('goalDescription').textContent = 'для набора мышечной массы (профицит 300 ккал)';
    } else {
        document.getElementById('goalDescription').textContent = 'для поддержания текущего веса';
    }

    document.getElementById('goalCalories').textContent = goalCalories;
}

function updateBMRDisplay() {
    document.getElementById('bmrValue').textContent = userState.bmr + ' ккал';
}

function updateHealthScore() {
    // Расчёт индекса здоровья (0-100)
    let score = 50; // Base score

    // BMI factor (25 points)
    if (userState.category === 'Нормальный вес') {
        score += 25;
    } else if (userState.category === 'Избыточный вес' || userState.category === 'Недостаточный вес') {
        score += 12;
    }

    // Activity factor (25 points)
    const activityMultipliers = {
        'sedentary': 0,
        'light': 8,
        'moderate': 16,
        'active': 22,
        'very_active': 25
    };
    score += activityMultipliers[userState.activityLevel] || 0;

    userState.healthScore = Math.min(100, score);

    // Update display
    const healthScoreCircle = document.getElementById('healthScore');
    const healthScoreFill = document.getElementById('healthScoreFill');
    
    healthScoreCircle.textContent = userState.healthScore;
    healthScoreFill.style.width = userState.healthScore + '%';

    // Color based on score
    if (userState.healthScore >= 75) {
        healthScoreFill.style.background = 'linear-gradient(90deg, #2ecc71, #27ae60)';
    } else if (userState.healthScore >= 50) {
        healthScoreFill.style.background = 'linear-gradient(90deg, #f39c12, #e67e22)';
    } else {
        healthScoreFill.style.background = 'linear-gradient(90deg, #e74c3c, #c0392b)';
    }
}

// ================================
// CONTACT FORM
// ================================
function handleContactForm(event) {
    event.preventDefault();

    const name = document.getElementById('contactName').value;
    const email = document.getElementById('contactEmail').value;
    const message = document.getElementById('contactMessage').value;

    // Simple validation
    if (!name || !email || !message) {
        alert('Пожалуйста, заполни все поля');
        return;
    }

    // Simulate sending (since there's no backend)
    console.log('Form submitted:', { name, email, message });

    // Show success message
    const form = document.getElementById('contactForm');
    form.style.display = 'none';
    document.getElementById('formSuccess').style.display = 'block';

    // Reset form after 3 seconds
    setTimeout(() => {
        form.reset();
        form.style.display = 'block';
        document.getElementById('formSuccess').style.display = 'none';
    }, 3000);
}