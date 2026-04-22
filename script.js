// ==========================================
// 🍔 СИСТЕМА ЗАМОВЛЕННЯ ЇЖІ (Native Promises)
// ==========================================

const UI = {
    btn: document.getElementById('startOrderBtn'),
    logs: document.getElementById('logs'),
    steps: [
        document.getElementById('step1'),
        document.getElementById('step2'),
        document.getElementById('step3'),
        document.getElementById('step4')
    ],
    
    log(msg, type = 'info') {
        const time = new Date().toLocaleTimeString();
        const div = document.createElement('div');
        div.className = `log-${type}`;
        div.innerText = `[${time}] ${msg}`;
        this.logs.appendChild(div);
        this.logs.scrollTop = this.logs.scrollHeight;
    },

    reset() {
        this.logs.innerHTML = '';
        this.steps.forEach(step => step.className = 'step');
        this.btn.disabled = true;
    },

    setStep(index, status) {
        if (index >= 0 && index < 4) {
            this.steps[index].className = `step ${status}`; // status: 'active', 'completed', 'failed'
        }
    }
};

// --- ФУНКЦІЇ ПРОМІСІВ ---

/** Симуляція випадкової помилки (20% шанс) */
const randomError = (errorMessage) => {
    return Math.random() < 0.20 ? new Error(errorMessage) : null;
};

// 1. Перевірка наявності (1с)
function checkAvailability(orderId) {
    return new Promise((resolve, reject) => {
        UI.setStep(0, 'active');
        UI.log(`Перевірка наявності для замовлення #${orderId}...`);
        
        setTimeout(() => {
            const err = randomError("Обраної страви немає на складі.");
            if (err) reject(err);
            else {
                UI.setStep(0, 'completed');
                resolve({ orderId, amount: Math.floor(Math.random() * 500) + 200 }); // Випадкова сума 200-700 грн
            }
        }, 1000);
    });
}

// 2. Резервування (1с)
function reserveItems(data) {
    return new Promise((resolve, reject) => {
        UI.setStep(1, 'active');
        UI.log(`Резервування інгредієнтів...`);
        
        setTimeout(() => {
            const err = randomError("Помилка БД при резервуванні товарів.");
            if (err) reject(err);
            else {
                UI.setStep(1, 'completed');
                resolve(data);
            }
        }, 1000);
    });
}

// 3. Оплата (1.5с)
function processPayment(data) {
    return new Promise((resolve, reject) => {
        UI.setStep(2, 'active');
        UI.log(`Обробка оплати на суму ${data.amount} ₴...`);
        
        setTimeout(() => {
            const err = randomError("Оплату відхилено банком. Недостатньо коштів.");
            if (err) reject(err);
            else {
                UI.setStep(2, 'completed');
                resolve(data);
            }
        }, 1500);
    });
}

// 4. Доставка (1с)
function scheduleDelivery(data) {
    return new Promise((resolve, reject) => {
        UI.setStep(3, 'active');
        UI.log(`Пошук вільного кур'єра...`);
        
        setTimeout(() => {
            const err = randomError("Немає вільних кур'єрів у вашому районі.");
            if (err) reject(err);
            else {
                UI.setStep(3, 'completed');
                resolve(`Замовлення #${data.orderId} успішно передано кур'єру! Смачного 🍕`);
            }
        }, 1000);
    });
}


// ==========================================
// 🚀 ЛАНЦЮЖОК ВИКЛИКІВ (PROMISE CHAIN)
// ==========================================

UI.btn.addEventListener('click', () => {
    UI.reset();
    const orderId = Math.floor(Math.random() * 9000) + 1000;
    UI.log(`--- Старт обробки замовлення #${orderId} ---`, 'system');

    // Класичний ланцюжок .then()
    checkAvailability(orderId)
        .then((data) => {
            return reserveItems(data);
        })
        .then((data) => {
            return processPayment(data);
        })
        .then((data) => {
            return scheduleDelivery(data);
        })
        .then((successMessage) => {
            UI.log(successMessage, 'success');
        })
        .catch((error) => {
            // Централізована обробка будь-якої помилки в ланцюжку
            UI.log(`ПОМИЛКА: ${error.message}`, 'error');
            
            // Забарвлюємо активний крок у червоний
            const activeStepIndex = UI.steps.findIndex(s => s.classList.contains('active'));
            if (activeStepIndex !== -1) UI.setStep(activeStepIndex, 'failed');
        })
        .finally(() => {
            // Виконується завжди, незалежно від успіху чи помилки
            UI.log('--- Сесія закрита ---', 'system');
            UI.btn.disabled = false;
        });
});