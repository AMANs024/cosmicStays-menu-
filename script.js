let menuData = {};
let guestsCount = 1;
let daysCount = 1;

// Load menu data
fetch('menu-data.json')
    .then(response => response.json())
    .then(data => {
        menuData = data;
        initializeApp();
    })
    .catch(error => console.error('Error loading menu data:', error));

function initializeApp() {
    setupCounters();
    generateDays();
    loadImportantNotes();
}

function setupCounters() {
    const guestsInput = document.getElementById('guests-count');
    const daysInput = document.getElementById('days-count');
    
    document.getElementById('guests-minus').addEventListener('click', () => {
        if (guestsCount > 1) {
            guestsCount--;
            guestsInput.value = guestsCount;
            updateAllMealCounts();
        }
    });
    
    document.getElementById('guests-plus').addEventListener('click', () => {
        if (guestsCount < 16) {
            guestsCount++;
            guestsInput.value = guestsCount;
            updateAllMealCounts();
        }
    });
    
    document.getElementById('days-minus').addEventListener('click', () => {
        if (daysCount > 1) {
            daysCount--;
            daysInput.value = daysCount;
            generateDays();
        }
    });
    
    document.getElementById('days-plus').addEventListener('click', () => {
        if (daysCount < 10) {
            daysCount++;
            daysInput.value = daysCount;
            generateDays();
        }
    });
    
    document.getElementById('calculate-btn').addEventListener('click', calculateTotal);
}

function generateDays() {
    const container = document.getElementById('days-container');
    container.innerHTML = '';
    
    for (let day = 1; day <= daysCount; day++) {
        const daySection = createDaySection(day);
        container.appendChild(daySection);
    }
}

function createDaySection(dayNum) {
    const section = document.createElement('div');
    section.className = 'day-section';
    section.innerHTML = `
        <div class="day-header">Day ${dayNum}</div>
        
        <div class="meal-section">
            <div class="meal-title">
                Lunch
                <span class="meal-time">(1 PM - 2 PM)</span>
            </div>
            ${createMealToggleSection(dayNum, 'lunch')}
        </div>
        
        <div class="meal-section">
            <div class="meal-title">
                Hi-Tea
                <span class="meal-time">(5 PM - 6 PM)</span>
            </div>
            ${createHiTeaSection(dayNum)}
        </div>
        
        <div class="meal-section">
            <div class="meal-title">
                Dinner
                <span class="meal-time">(9 PM - 10 PM)</span>
            </div>
            ${createMealToggleSection(dayNum, 'dinner')}
        </div>
    `;
    
    attachEventListeners(section, dayNum);
    return section;
}

function createMealToggleSection(day, meal) {
    const mealId = `day${day}-${meal}`;
    return `
        <div class="meal-toggle-section">
            <div class="toggle-group">
                <label>Include ${meal.charAt(0).toUpperCase() + meal.slice(1)}</label>
                <label class="toggle-switch">
                    <input type="checkbox" id="${mealId}-toggle">
                    <span class="slider"></span>
                </label>
            </div>
            <div class="meal-options" id="${mealId}-options">
                ${createMealOption(day, meal, 'veg')}
                ${createMealOption(day, meal, 'non-veg')}
            </div>
        </div>
    `;
}

function createMealOption(day, meal, type) {
    const isVeg = type === 'veg';
    const label = isVeg ? 'Veg Meal' : 'Non-Veg Meal';
    const id = `day${day}-${meal}-${type}`;
    
    return `
        <div class="meal-option">
            <div class="option-header">
                <span class="option-label">${label}</span>
                <div class="count-selector">
                    <button class="count-minus" data-id="${id}">-</button>
                    <span class="count-display" id="${id}-count">0</span>
                    <button class="count-plus" data-id="${id}">+</button>
                </div>
            </div>
            ${isVeg ? createVegMenuDropdowns(id) : createNonVegDropdown(id)}
        </div>
    `;
}

function createVegMenuDropdowns(id) {
    return `
        <div style="margin-top: 12px; display: grid; gap: 10px;">
            <select id="${id}-dry" disabled>
                <option value="">Select Dry Sabji</option>
                ${menuData.veg_dry_dishes.map(dish => `<option value="${dish}">${dish}</option>`).join('')}
            </select>
            <select id="${id}-gravy" disabled>
                <option value="">Select Gravy Sabji</option>
                ${menuData.veg_gravy_dishes.map(dish => `<option value="${dish}">${dish}</option>`).join('')}
            </select>
            <select id="${id}-dal" disabled>
                <option value="">Select Dal</option>
                ${menuData.dal_options.map(dal => `<option value="${dal}">${dal}</option>`).join('')}
            </select>
        </div>
    `;
}

function createNonVegDropdown(id) {
    return `
        <div style="margin-top: 12px;">
            <select id="${id}-prep" disabled>
                <option value="">Select Prep Style</option>
                ${menuData.non_veg_prep_styles.map(style => `<option value="${style}">${style}</option>`).join('')}
            </select>
        </div>
    `;
}

function createHiTeaSection(day) {
    return `
        <div class="hitea-section">
            <div class="toggle-group">
                <label>Include Hi-Tea</label>
                <label class="toggle-switch">
                    <input type="checkbox" id="day${day}-hitea-toggle">
                    <span class="slider"></span>
                </label>
            </div>
            <div class="hitea-menu" id="day${day}-hitea-menu">
                <select id="day${day}-hitea-select">
                    <option value="">Select Hi-Tea Item</option>
                    ${menuData.hi_tea_menu.map(item => `<option value="${item}">${item}</option>`).join('')}
                </select>
            </div>
        </div>
    `;
}

function attachEventListeners(section, day) {
    // Lunch toggle
    const lunchToggle = section.querySelector(`#day${day}-lunch-toggle`);
    const lunchOptions = section.querySelector(`#day${day}-lunch-options`);
    
    lunchToggle.addEventListener('change', () => {
        if (lunchToggle.checked) {
            lunchOptions.classList.add('active');
        } else {
            lunchOptions.classList.remove('active');
            resetMealCounts(day, 'lunch');
        }
    });
    
    // Dinner toggle
    const dinnerToggle = section.querySelector(`#day${day}-dinner-toggle`);
    const dinnerOptions = section.querySelector(`#day${day}-dinner-options`);
    
    dinnerToggle.addEventListener('change', () => {
        if (dinnerToggle.checked) {
            dinnerOptions.classList.add('active');
        } else {
            dinnerOptions.classList.remove('active');
            resetMealCounts(day, 'dinner');
        }
    });
    
    // Hi-tea toggle
    const toggle = section.querySelector(`#day${day}-hitea-toggle`);
    const menu = section.querySelector(`#day${day}-hitea-menu`);
    
    toggle.addEventListener('change', () => {
        if (toggle.checked) {
            menu.classList.add('active');
        } else {
            menu.classList.remove('active');
        }
    });
    
    // Meal count buttons
    section.querySelectorAll('.count-minus, .count-plus').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const id = e.target.dataset.id;
            const countSpan = document.getElementById(`${id}-count`);
            let count = parseInt(countSpan.textContent);
            
            if (btn.classList.contains('count-plus') && count < guestsCount) {
                count++;
            } else if (btn.classList.contains('count-minus') && count > 0) {
                count--;
            }
            
            countSpan.textContent = count;
            toggleDropdowns(id, count > 0);
        });
    });
}

function resetMealCounts(day, meal) {
    ['veg', 'non-veg'].forEach(type => {
        const id = `day${day}-${meal}-${type}`;
        const countSpan = document.getElementById(`${id}-count`);
        if (countSpan) {
            countSpan.textContent = '0';
            toggleDropdowns(id, false);
        }
    });
}

function toggleDropdowns(id, enable) {
    const drySelect = document.getElementById(`${id}-dry`);
    const gravySelect = document.getElementById(`${id}-gravy`);
    const dalSelect = document.getElementById(`${id}-dal`);
    const prepSelect = document.getElementById(`${id}-prep`);
    
    if (drySelect) {
        drySelect.disabled = !enable;
        gravySelect.disabled = !enable;
        dalSelect.disabled = !enable;
    }
    if (prepSelect) {
        prepSelect.disabled = !enable;
    }
}

function updateAllMealCounts() {
    document.querySelectorAll('.count-display').forEach(span => {
        const currentCount = parseInt(span.textContent);
        if (currentCount > guestsCount) {
            span.textContent = guestsCount;
        }
    });
}

function calculateTotal() {
    let vegMealCount = 0;
    let nonVegMealCount = 0;
    let breakdown = [];
    
    for (let day = 1; day <= daysCount; day++) {
        let dayVeg = 0;
        let dayNonVeg = 0;
        
        ['lunch', 'dinner'].forEach(meal => {
            const vegCountEl = document.getElementById(`day${day}-${meal}-veg-count`);
            const nonVegCountEl = document.getElementById(`day${day}-${meal}-non-veg-count`);
            
            if (vegCountEl && nonVegCountEl) {
                const vegCount = parseInt(vegCountEl.textContent);
                const nonVegCount = parseInt(nonVegCountEl.textContent);
                
                dayVeg += vegCount;
                dayNonVeg += nonVegCount;
            }
        });
        
        if (dayVeg > 0 || dayNonVeg > 0) {
            breakdown.push({
                day: day,
                veg: dayVeg,
                nonVeg: dayNonVeg
            });
        }
        
        vegMealCount += dayVeg;
        nonVegMealCount += dayNonVeg;
    }
    
    const vegCost = vegMealCount * menuData.pricing.veg_per_head;
    const nonVegCost = nonVegMealCount * menuData.pricing.chicken_per_head;
    const totalCost = vegCost + nonVegCost;
    
    const totalCostDiv = document.getElementById('total-cost');
    
    if (vegMealCount === 0 && nonVegMealCount === 0) {
        totalCostDiv.innerHTML = '<p style="color: #f59e0b;">Please select at least one meal to calculate total.</p>';
        totalCostDiv.classList.add('active');
        return;
    }
    
    let tableHTML = `
        <table class="cost-table">
            <thead>
                <tr>
                    <th>Description</th>
                    <th>Count</th>
                    <th>Rate (per head)</th>
                    <th class="amount">Amount</th>
                </tr>
            </thead>
            <tbody>
    `;
    
    if (vegMealCount > 0) {
        tableHTML += `
            <tr>
                <td>Veg Meals (${daysCount} day${daysCount > 1 ? 's' : ''})</td>
                <td>${vegMealCount} meals</td>
                <td>₹${menuData.pricing.veg_per_head}</td>
                <td class="amount">₹${vegCost.toLocaleString('en-IN')}</td>
            </tr>
        `;
    }
    
    if (nonVegMealCount > 0) {
        tableHTML += `
            <tr>
                <td>Non-Veg Meals (${daysCount} day${daysCount > 1 ? 's' : ''})</td>
                <td>${nonVegMealCount} meals</td>
                <td>₹${menuData.pricing.chicken_per_head}</td>
                <td class="amount">₹${nonVegCost.toLocaleString('en-IN')}</td>
            </tr>
        `;
    }
    
    tableHTML += `
            </tbody>
        </table>
        <table class="cost-table">
            <tbody>
                <tr class="total-row">
                    <td><strong>TOTAL AMOUNT</strong></td>
                    <td colspan="2"></td>
                    <td class="amount"><strong>₹${totalCost.toLocaleString('en-IN')}</strong></td>
                </tr>
            </tbody>
        </table>
    `;
    
    totalCostDiv.innerHTML = tableHTML;
    totalCostDiv.classList.add('active');
}

function loadImportantNotes() {
    const notesList = document.getElementById('notes-list');
    menuData.important_notes.forEach(note => {
        const li = document.createElement('li');
        li.textContent = note;
        notesList.appendChild(li);
    });
}