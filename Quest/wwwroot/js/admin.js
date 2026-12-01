let levelsList = [];
let puzzlesList = [];
const alertBox = document.getElementById('alertBox');

function showAlert(message, isError = false) {
    if (!alertBox) return;
    alertBox.textContent = message;
    alertBox.style.display = 'block';
    alertBox.style.backgroundColor = isError ? '#f8d7da' : '#d1e7dd';
    alertBox.style.color = isError ? '#842029' : '#0f5132';
    alertBox.style.border = `1px solid ${isError ? '#f5c2c7' : '#badbcc'}`;
    setTimeout(() => alertBox.style.display = 'none', 4000);
}

function switchSection(section, btnElement) {
    document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
    document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
    document.getElementById(`${section}-section`).classList.add('active');
    btnElement.classList.add('active');

    if (section === 'levels') loadLevels();
    if (section === 'puzzles') loadPuzzles();
    if (section === 'overview') loadOverview();
}

// Авторизація
async function handleLogin(e) {
    e.preventDefault();
    const u = document.getElementById('adminUsername').value;
    const p = document.getElementById('adminPassword').value;
    const err = document.getElementById('loginError');

    try {
        const res = await fetch('/api/admin/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username: u, password: p })
        });

        if (res.ok) {
            document.getElementById('loginOverlay').classList.add('hidden');
            err.style.display = 'none';
            loadLevels();
        } else {
            err.style.display = 'block';
        }
    } catch (error) {
        console.error("Помилка логіну:", error);
    }
}

async function logout() {
    await fetch('/api/admin/auth/logout', { method: 'POST' });
    document.getElementById('loginOverlay').classList.remove('hidden');
    document.getElementById('adminPassword').value = '';
    document.getElementById('loginError').style.display = 'none';
}

// Управління рівнями
async function loadLevels() {
    const tbody = document.getElementById('levelsTable');
    if (!tbody) return;

    try {
        const res = await fetch('/api/admin/levels');
        if (res.status === 401) {
            document.getElementById('loginOverlay').classList.remove('hidden');
            return;
        }
        if (!res.ok) throw new Error("Помилка завантаження");

        document.getElementById('loginOverlay').classList.add('hidden');
        levelsList = await res.json();

        if (!Array.isArray(levelsList) || levelsList.length === 0) {
            tbody.innerHTML = '<tr><td colspan="6" style="text-align:center;">Рівні відсутні</td></tr>';
            return;
        }

        let rowsHtml = '';
        levelsList.forEach(item => {
            const id = item.id ?? item.Id;
            const name = item.name ?? item.Name;
            const desksCount = item.desksCount ?? item.DesksCount ?? 0;
            const compsCount = item.computersCount ?? item.ComputersCount ?? 0;

            let normalDesks = desksCount - compsCount;
            if (normalDesks < 0) normalDesks = 0;

            const rawColor = (item.themeColor ?? item.ThemeColor ?? 'blue').toLowerCase();
            let colorBadge = `<span class="badge bg-blue">Синя</span>`;
            if (rawColor === 'red' || rawColor === 'червона') colorBadge = `<span class="badge bg-red">Червона</span>`;
            else if (rawColor === 'green' || rawColor === 'зелена') colorBadge = `<span class="badge bg-green">Зелена</span>`;
            else if (rawColor === 'purple' || rawColor === 'фіолетова') colorBadge = `<span class="badge bg-purple">Фіолетова</span>`;
            else if (rawColor === 'grey' || rawColor === 'сіра') colorBadge = `<span class="badge bg-grey">Сіра</span>`;
            else if (rawColor === 'black' || rawColor === 'чорна') colorBadge = `<span class="badge bg-black">Чорна</span>`;

            rowsHtml += `
                <tr>
                    <td><strong>${id}</strong></td>
                    <td>${name}</td>
                    <td><span class="badge bg-secondary">🎓 ${normalDesks} шт.</span></td>
                    <td><span class="badge bg-info">💻 ${compsCount} шт.</span></td>
                    <td>${colorBadge}</td>
                    <td style="text-align: right;">
                        <button class="btn-warning" onclick="editLevel(${id})">✎</button>
                        <button class="btn-danger" onclick="deleteLevel(${id})">✖</button>
                    </td>
                </tr>`;
        });
        tbody.innerHTML = rowsHtml;
    } catch (e) {
        console.error(e);
        tbody.innerHTML = '<tr><td colspan="6" style="color:red; text-align:center;">Помилка завантаження даних</td></tr>';
    }
}

async function saveLevel(e) {
    e.preventDefault();
    const idInput = document.getElementById('levelId').value;

    const payload = {
        name: document.getElementById('levelName').value,
        Name: document.getElementById('levelName').value,
        desksCount: parseInt(document.getElementById('levelDesks').value, 10),
        DesksCount: parseInt(document.getElementById('levelDesks').value, 10),
        computersCount: parseInt(document.getElementById('levelComps').value, 10),
        ComputersCount: parseInt(document.getElementById('levelComps').value, 10),
        themeColor: document.getElementById('levelColor').value,
        ThemeColor: document.getElementById('levelColor').value
    };

    const id = idInput ? parseInt(idInput, 10) : null;
    if (id) {
        payload.id = id;
        payload.Id = id;
    }

    const method = id ? 'PUT' : 'POST';
    const url = id ? `/api/admin/levels/${id}` : '/api/admin/levels';

    try {
        const res = await fetch(url, {
            method: method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });

        if (res.ok) {
            showAlert(id ? 'Рівень успішно оновлено' : 'Рівень успішно додано');
            resetLevelForm();
            loadLevels();
        } else {
            showAlert('Помилка збереження рівня', true);
        }
    } catch (error) {
        console.error(error);
        showAlert('Помилка сервера', true);
    }
}

function editLevel(id) {
    const level = levelsList.find(l => (l.id ?? l.Id) === id);
    if (level) {
        document.getElementById('levelId').value = level.id ?? level.Id;
        document.getElementById('levelName').value = level.name ?? level.Name;
        document.getElementById('levelDesks').value = level.desksCount ?? level.DesksCount ?? 12;
        document.getElementById('levelComps').value = level.computersCount ?? level.ComputersCount ?? 0;

        const color = (level.themeColor ?? level.ThemeColor ?? 'blue').toLowerCase();
        document.getElementById('levelColor').value = color;

        document.getElementById('levelBtn').textContent = 'Зберегти зміни';
        document.getElementById('levelCancelBtn').style.display = 'block';
        window.scrollTo(0, 0);
    }
}

function resetLevelForm() {
    document.getElementById('levelForm').reset();
    document.getElementById('levelId').value = '';
    document.getElementById('levelBtn').textContent = 'Додати рівень';
    document.getElementById('levelCancelBtn').style.display = 'none';
}

async function deleteLevel(id) {
    if (!confirm('Ви дійсно хочете видалити цей рівень?')) return;
    const res = await fetch(`/api/admin/levels/${id}`, { method: 'DELETE' });
    if (res.ok || res.status === 204) {
        showAlert('Рівень видалено');
        loadLevels();
    } else {
        showAlert('Помилка видалення', true);
    }
}

// Завдання 
async function populateLevelDropdown() {
    const select = document.getElementById('puzzleLevelId');
    if (!select) return;
    if (levelsList.length === 0) {
        try {
            const res = await fetch('/api/admin/levels');
            if (res.ok) levelsList = await res.json();
        } catch (e) { }
    }
    let optionsHtml = '<option value="" disabled selected>-- Оберіть рівень --</option>';
    levelsList.forEach(level => {
        const id = level.id ?? level.Id;
        const name = level.name ?? level.Name;
        optionsHtml += `<option value="${id}">ID: ${id} — ${name}</option>`;
    });
    select.innerHTML = optionsHtml;
}

async function loadPuzzles() {
    await populateLevelDropdown();
    const tbody = document.getElementById('puzzlesTable');
    if (!tbody) return;

    try {
        const res = await fetch('/api/admin/puzzles');
        if (res.status === 401) {
            document.getElementById('loginOverlay').classList.remove('hidden');
            return;
        }
        if (!res.ok) throw new Error();
        puzzlesList = await res.json();

        if (!Array.isArray(puzzlesList) || puzzlesList.length === 0) {
            tbody.innerHTML = '<tr><td colspan="6" style="text-align:center;">Завдання відсутні</td></tr>';
            return;
        }

        let rowsHtml = '';
        puzzlesList.forEach(item => {
            const id = item.id ?? item.Id;
            const levelId = item.levelId ?? item.LevelId;
            const q = item.question ?? item.Question;
            const correct = item.correctOption ?? item.CorrectOption;
            const objType = item.objectType ?? item.ObjectType ?? 'student-pc';
            const objName = objType === 'teacher-desk' ? '👨‍🏫 Стіл викладача' : '🎓 Парта студента';

            rowsHtml += `
                <tr>
                    <td><strong>${id}</strong></td>
                    <td>${levelId}</td>
                    <td style="font-size: 0.9em;">${objName}</td>
                    <td>${q}</td>
                    <td><strong style="color: #198754;">${correct}</strong></td>
                    <td style="text-align: right;">
                        <button class="btn-warning" onclick="editPuzzle(${id})">✎</button>
                        <button class="btn-danger" onclick="deletePuzzle(${id})">✖</button>
                    </td>
                </tr>`;
        });
        tbody.innerHTML = rowsHtml;
    } catch (e) {
        tbody.innerHTML = '<tr><td colspan="6" style="color:red; text-align:center;">Помилка завантаження завдань</td></tr>';
    }
}

async function savePuzzle(e) {
    e.preventDefault();
    const idInput = document.getElementById('puzzleId').value;
    const payload = {
        levelId: parseInt(document.getElementById('puzzleLevelId').value, 10),
        LevelId: parseInt(document.getElementById('puzzleLevelId').value, 10),
        objectType: document.getElementById('puzzleObjectType').value,
        ObjectType: document.getElementById('puzzleObjectType').value,
        question: document.getElementById('puzzleQuestion').value,
        Question: document.getElementById('puzzleQuestion').value,
        optionA: document.getElementById('puzzleOptionA').value,
        OptionA: document.getElementById('puzzleOptionA').value,
        optionB: document.getElementById('puzzleOptionB').value,
        OptionB: document.getElementById('puzzleOptionB').value,
        optionC: document.getElementById('puzzleOptionC').value,
        OptionC: document.getElementById('puzzleOptionC').value,
        correctOption: document.getElementById('puzzleCorrectOption').value,
        CorrectOption: document.getElementById('puzzleCorrectOption').value
    };

    const id = idInput ? parseInt(idInput, 10) : null;
    if (id) {
        payload.id = id;
        payload.Id = id;
    }

    const method = id ? 'PUT' : 'POST';
    const url = id ? `/api/admin/puzzles/${id}` : '/api/admin/puzzles';

    const res = await fetch(url, {
        method: method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
    });

    if (res.ok) {
        showAlert(id ? 'Завдання оновлено' : 'Завдання додано');
        resetPuzzleForm();
        loadPuzzles();
    } else {
        showAlert('Помилка збереження завдання', true);
    }
}

function editPuzzle(id) {
    const puzzle = puzzlesList.find(p => (p.id ?? p.Id) === id);
    if (puzzle) {
        document.getElementById('puzzleId').value = puzzle.id ?? puzzle.Id;
        document.getElementById('puzzleLevelId').value = puzzle.levelId ?? puzzle.LevelId;
        document.getElementById('puzzleObjectType').value = puzzle.objectType ?? puzzle.ObjectType ?? 'student-pc';
        document.getElementById('puzzleQuestion').value = puzzle.question ?? puzzle.Question;
        document.getElementById('puzzleOptionA').value = puzzle.optionA ?? puzzle.OptionA;
        document.getElementById('puzzleOptionB').value = puzzle.optionB ?? puzzle.OptionB;
        document.getElementById('puzzleOptionC').value = puzzle.optionC ?? puzzle.OptionC;
        document.getElementById('puzzleCorrectOption').value = puzzle.correctOption ?? puzzle.CorrectOption;

        document.getElementById('puzzleBtn').textContent = 'Зберегти зміни';
        document.getElementById('puzzleCancelBtn').style.display = 'block';
        window.scrollTo(0, 0);
    }
}

function resetPuzzleForm() {
    document.getElementById('puzzleForm').reset();
    document.getElementById('puzzleId').value = '';
    document.getElementById('puzzleBtn').textContent = 'Додати завдання';
    document.getElementById('puzzleCancelBtn').style.display = 'none';
}

async function deletePuzzle(id) {
    if (!confirm('Видалити завдання?')) return;
    const res = await fetch(`/api/admin/puzzles/${id}`, { method: 'DELETE' });
    if (res.ok || res.status === 204) {
        showAlert('Завдання видалено');
        loadPuzzles();
    } else {
        showAlert('Помилка видалення', true);
    }
}

// Огляд структури
async function loadOverview() {
    const container = document.getElementById('overviewContainer');
    if (!container) return;
    container.innerHTML = '<p>Завантаження структури...</p>';
    try {
        const [resLevels, resPuzzles] = await Promise.all([
            fetch('/api/admin/levels'),
            fetch('/api/admin/puzzles')
        ]);

        if (resLevels.status === 401 || resPuzzles.status === 401) {
            document.getElementById('loginOverlay').classList.remove('hidden');
            return;
        }

        levelsList = await resLevels.json();
        puzzlesList = await resPuzzles.json();

        if (levelsList.length === 0) {
            container.innerHTML = '<p style="color: #6c757d;">Структура порожня. Спочатку додайте рівні.</p>';
            return;
        }

        let containerHtml = '';
        levelsList.forEach(level => {
            const lId = level.id ?? level.Id;
            const lName = level.name ?? level.Name;
            const levelPuzzles = puzzlesList.filter(p => (p.levelId ?? p.LevelId) === lId);

            let puzzlesHtml = '';
            if (levelPuzzles.length === 0) {
                puzzlesHtml = '<p style="color: #6c757d; font-style: italic; margin-top: 10px;">У цьому рівні ще немає завдань.</p>';
            } else {
                puzzlesHtml = `
                    <table>
                        <thead>
                            <tr>
                                <th style="width: 50px;">ID</th>
                                <th>Запитання</th>
                                <th>Правильна відповідь</th>
                                <th style="text-align: right; width: 100px;">Дія</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${levelPuzzles.map(p => {
                    const pId = p.id ?? p.Id;
                    return `
                                <tr>
                                    <td>${pId}</td>
                                    <td>${p.question ?? p.Question}</td>
                                    <td><strong style="color: #198754;">${p.correctOption ?? p.CorrectOption}</strong></td>
                                    <td style="text-align: right;">
                                        <button class="btn-warning" onclick="editPuzzleFromOverview(${pId})">✎ Ред.</button>
                                    </td>
                                </tr>`;
                }).join('')}
                        </tbody>
                    </table>`;
            }
            containerHtml += `
                <div class="panel level-card">
                    <h3 style="margin: 0; color: var(--primary); display: flex; justify-content: space-between;">
                        <span>📁 ${lName}</span>
                        <span style="font-size: 0.8em; color: #495057;">Питань: ${levelPuzzles.length}</span>
                    </h3>
                    ${puzzlesHtml}
                </div>`;
        });
        container.innerHTML = containerHtml;
    } catch (error) {
        console.error(error);
        container.innerHTML = '<p style="color: red;">Помилка завантаження структури.</p>';
    }
}

function editPuzzleFromOverview(puzzleId) {
    const puzzleNavBtn = document.querySelector('.nav-btn[onclick*="puzzles"]');
    switchSection('puzzles', puzzleNavBtn);
    editPuzzle(puzzleId);
}

// Завантаження стартових даних після ініціалізації
loadLevels();