let sessionId = null;
let currentPuzzles = [];
let activePuzzleId = null;
let mistakes = 0;
let solvedCount = 0;

window.onload = async () => {
    const savedSession = localStorage.getItem('questSessionId');
    const savedUsername = localStorage.getItem('questUsername');

    if (savedSession && savedUsername) {
        sessionId = savedSession;
        document.getElementById('welcome-title').innerText = `Привіт, ${savedUsername}!`;
        // Одразу кидаємо в меню вибору рівнів, бо сесія вже є
        switchScreen('level-select-screen');
        await fetchLevelsForSelect();
    } else {
        switchScreen('login-screen');
    }
};

// ==========================================
// 1. СТВОРЕННЯ СЕСІЇ (ОДИН РАЗ ПРИ ВХОДІ)
// ==========================================
async function login() {
    const username = document.getElementById('username').value.trim();
    if (!username) return showCustomAlert("Введи своє ім'я!", "Помилка");

    try {
        const response = await fetch('/api/game/sessions', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username: username })
        });

        if (response.ok) {
            const data = await response.json();
            sessionId = data.sessionId; // Отримуємо ID нашої єдиної сесії

            localStorage.setItem('questSessionId', sessionId);
            localStorage.setItem('questUsername', username);

            document.getElementById('welcome-title').innerText = `Привіт, ${username}!`;
            switchScreen('level-select-screen');
            fetchLevelsForSelect();
        } else {
            showCustomAlert("Не вдалося створити гру", "Помилка");
        }
    } catch (e) {
        showCustomAlert("Помилка з'єднання з сервером", "Помилка");
    }
}

// ==========================================
// 2. ЗАВАНТАЖЕННЯ СПИСКУ РІВНІВ
// ==========================================
async function fetchLevelsForSelect() {
    const listContainer = document.getElementById('levels-list');
    if (!listContainer) return; // Запобіжник, якщо раптом елемента немає

    listContainer.innerHTML = '<p style="color: #6c757d; font-size: 20px;">Завантаження кімнат...</p>';

    try {
        const res = await fetch('/api/game/levels');
        if (res.ok) {
            const levels = await res.json();
            if (levels.length > 0) {
                let html = '';
                levels.forEach(level => {
                    const lvlId = level.id ?? level.Id;
                    const lvlName = level.name ?? level.Name;
                    html += `
                        <div class="level-card" onclick="startGame(${lvlId})">
                            <span>${lvlName}</span>
                            <span class="play-icon">▶</span>
                        </div>
                    `;
                });
                listContainer.innerHTML = html;
            } else {
                listContainer.innerHTML = '<p style="color: #dc3545; font-size: 20px;">Немає доступних кімнат</p>';
            }
        }
    } catch (e) {
        listContainer.innerHTML = '<p style="color: #dc3545; font-size: 20px;">Помилка завантаження кімнат</p>';
    }
}

// ==========================================
// 3. ЗМІНА РІВНЯ В МЕЖАХ ІСНУЮЧОЇ СЕСІЇ
// ==========================================
async function startGame(selectedLevelId) {
    if (!selectedLevelId || !sessionId) return showCustomAlert("Помилка вибору аудиторії!", "Помилка");

    try {
        const response = await fetch(`/api/game/sessions/${sessionId}/selectLevel`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ levelId: parseInt(selectedLevelId) })
        });

        if (response.ok) {
            switchScreen('game-screen');
            await loadPuzzles();
        } else {
            showCustomAlert("Помилка входу в аудиторію", "Помилка");
        }
    } catch (e) {
        showCustomAlert("Помилка з'єднання", "Помилка");
    }
}

// ==========================================
// 4. ІГРОВИЙ ПРОЦЕС (ПИТАННЯ ТА ВІДПОВІДІ)
// ==========================================
async function loadPuzzles() {
    try {
        const response = await fetch(`/api/game/sessions/${sessionId}/puzzles`, { cache: 'no-store' });
        const data = await response.json();

        if (response.ok && Array.isArray(data)) {
            currentPuzzles = data;
            solvedCount = 0;
            mistakes = 0;
            updateLives();
            document.getElementById('level-title').innerText = data[0].levelName || "Аудиторія";
            renderClassroom();
        } else {
            showCustomAlert(data.message || "Помилка завантаження питань", "Помилка");
        }
    } catch (error) {
        console.error(error);
    }
}

async function submitAnswer(selectedOption) {
    try {
        const response = await fetch(`/api/game/sessions/${sessionId}/answers`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ puzzleId: activePuzzleId, selectedOption: selectedOption })
        });

        if (response.ok) {
            const data = await response.json();

            if (data.isCorrect === true || data.value === true || data === true) {
                closeModal();
                const obj = document.getElementById(`obj-${activePuzzleId}`);
                if (obj) {
                    obj.classList.add('solved');
                    obj.onclick = null;
                }

                solvedCount++;

                if (solvedCount >= currentPuzzles.length) {
                    showCustomAlert("Ви відповіли на всі питання аудиторії! Прогрес збережено.", "🎉 Рівень пройдено!", "levelComplete");
                }
            } else {
                mistakes++;
                updateLives();
                closeModal();

                if (mistakes >= 3) {
                    switchScreen('game-over-screen');
                } else {
                    showCustomAlert("Неправильна відповідь! Залишилось спроб: " + (3 - mistakes), "Помилка");
                }
            }
        }
    } catch (e) {
        console.error(e);
    }
}

// ==========================================
// НАВІГАЦІЯ ТА UI
// ==========================================
function showCustomAlert(message, title = "Увага", type = "ok") {
    document.getElementById('custom-alert-title').innerText = title;
    document.getElementById('custom-alert-message').innerText = message;
    const btnBox = document.getElementById('custom-alert-buttons');

    if (type === "levelComplete") {
        btnBox.innerHTML = `<button class="btn-main" style="background: #0d6efd;" onclick="returnToMenu()">Повернутись в меню</button>`;
    } else {
        btnBox.innerHTML = `<button class="btn-main" onclick="closeCustomAlert()">Зрозуміло</button>`;
    }
    document.getElementById('custom-alert-modal').classList.remove('hidden');
}

function closeCustomAlert() {
    document.getElementById('custom-alert-modal').classList.add('hidden');
}

function returnToMenu() {
    // ВАЖЛИВО: Ми більше не видаляємо questSessionId, гравець залишається у своїй сесії
    mistakes = 0;
    solvedCount = 0;
    updateLives();
    closeCustomAlert();
    switchScreen('level-select-screen');
    fetchLevelsForSelect();
}

function logout() {
    // Повне скидання гри, видаляємо сесію та ім'я
    localStorage.removeItem('questSessionId');
    localStorage.removeItem('questUsername');
    sessionId = null;
    document.getElementById('username').value = '';
    switchScreen('login-screen');
}

function switchScreen(screenId) {
    document.getElementById('login-screen').classList.add('hidden');
    document.getElementById('level-select-screen').classList.add('hidden');
    document.getElementById('game-screen').classList.add('hidden');
    document.getElementById('game-over-screen').classList.add('hidden');

    document.getElementById(screenId).classList.remove('hidden');
    if (screenId === 'game-screen') {
        document.getElementById('game-screen').style.display = 'flex';
    } else {
        document.getElementById('game-screen').style.display = 'none';
    }
}

// ==========================================
// ВІЗУАЛ АУДИТОРІЇ
// ==========================================
function renderClassroom() {
    const tZone = document.getElementById('teacher-zone');
    const sZone = document.getElementById('student-zone');
    const root = document.documentElement;

    tZone.innerHTML = "";
    sZone.innerHTML = "";

    if (currentPuzzles.length === 0) return;
    const levelSettings = currentPuzzles[0];
    const theme = (levelSettings.themeColor || 'blue').toLowerCase();
    const totalDesks = levelSettings.desksCount || 12;
    const totalPcs = levelSettings.computersCount || 0;

    if (theme === 'red' || theme === 'червона') {
        root.style.setProperty('--accent-color', '#d32f2f');
        root.style.setProperty('--floor-color', '#9e8d8d');
    } else if (theme === 'green' || theme === 'зелена') {
        root.style.setProperty('--accent-color', '#2e7d32');
        root.style.setProperty('--floor-color', '#8d9e90');
    } else if (theme === 'purple' || theme === 'фіолетова') {
        root.style.setProperty('--accent-color', '#9c27b0');
        root.style.setProperty('--floor-color', '#a89aab');
    } else if (theme === 'grey' || theme === 'сіра') {
        root.style.setProperty('--accent-color', '#6c757d');
        root.style.setProperty('--floor-color', '#a5aab0');
    } else if (theme === 'black' || theme === 'чорна') {
        root.style.setProperty('--accent-color', '#212529');
        root.style.setProperty('--floor-color', '#6c757d');
    } else {
        root.style.setProperty('--accent-color', '#1976d2');
        root.style.setProperty('--floor-color', '#80a0bf');
    }

    const tDesk = document.createElement('div');
    tDesk.className = 'interactable teacher-desk';
    tDesk.innerHTML = '<div class="teacher-chair"></div><div class="pc-monitor" style="top:25px; left:90px;"></div><div class="pc-keyboard" style="top:40px; left:95px;"></div>';

    const teacherPuzzle = currentPuzzles.find(p => p.objectType === 'teacher-desk');
    if (teacherPuzzle) {
        tDesk.classList.add('has-puzzle');
        tDesk.id = `obj-${teacherPuzzle.id}`;
        tDesk.onclick = () => openQuestion(teacherPuzzle.id);
    } else {
        tDesk.onclick = () => showCustomAlert("Шукай завдання на партах.", "Порожньо");
    }
    tZone.appendChild(tDesk);

    const validPcsCount = Math.min(totalPcs, totalDesks);
    const normalDesksCount = totalDesks - validPcsCount;

    const normalZone = document.createElement('div');
    normalZone.className = 'desk-group';
    const normalCols = Math.min(normalDesksCount, 5);
    if (normalCols > 0) normalZone.style.gridTemplateColumns = `repeat(${normalCols}, 140px)`;

    const pcZone = document.createElement('div');
    pcZone.className = 'desk-group';
    const pcCols = Math.min(validPcsCount, 3);
    if (pcCols > 0) pcZone.style.gridTemplateColumns = `repeat(${pcCols}, 140px)`;

    sZone.appendChild(normalZone);
    sZone.appendChild(pcZone);

    const deskPuzzles = currentPuzzles.filter(p => (p.objectType || 'student-pc') === 'student-pc');
    let hiddenIndexes = [];
    while (hiddenIndexes.length < deskPuzzles.length && hiddenIndexes.length < totalDesks) {
        let r = Math.floor(Math.random() * totalDesks);
        if (hiddenIndexes.indexOf(r) === -1) hiddenIndexes.push(r);
    }

    let puzzleIndex = 0;
    for (let i = 0; i < totalDesks; i++) {
        const deskDiv = document.createElement('div');
        deskDiv.className = 'interactable student-desk';
        let innerHTML = '<div class="student-chair"></div>';
        let isPc = i >= normalDesksCount;

        if (isPc) innerHTML += '<div class="pc-monitor"></div><div class="pc-keyboard"></div>';
        deskDiv.innerHTML = innerHTML;

        if (hiddenIndexes.includes(i)) {
            deskDiv.classList.add('has-puzzle');
            const currentPuz = deskPuzzles[puzzleIndex];
            deskDiv.id = `obj-${currentPuz.id}`;
            deskDiv.onclick = () => openQuestion(currentPuz.id);
            puzzleIndex++;
        } else {
            deskDiv.onclick = () => {
                showCustomAlert(isPc ? "Комп'ютер заблоковано." : "Тут порожньо.", "Нічого немає");
            };
        }

        if (isPc) pcZone.appendChild(deskDiv);
        else normalZone.appendChild(deskDiv);
    }
}

function openQuestion(puzzleId) {
    activePuzzleId = puzzleId;
    const puzzle = currentPuzzles.find(p => p.id === puzzleId);
    document.getElementById('modal-q').innerText = puzzle.question;
    document.getElementById('btn-a').innerText = `A) ${puzzle.optionA}`;
    document.getElementById('btn-b').innerText = `B) ${puzzle.optionB}`;
    document.getElementById('btn-c').innerText = `C) ${puzzle.optionC}`;
    document.getElementById('question-modal').classList.remove('hidden');
}

function closeModal() {
    document.getElementById('question-modal').classList.add('hidden');
}

function updateLives() {
    let hearts = "";
    for (let i = 0; i < (3 - mistakes); i++) hearts += "❤️";
    for (let i = 0; i < mistakes; i++) hearts += "🖤";
    document.getElementById('lives-display').innerText = hearts;
}