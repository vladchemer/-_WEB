// Секретний ключ для шифрування (у реальних проектах зберігати безпечніше)
const ENCRYPTION_KEY = "SecretKey2024";

// Дані адміністратора (захардкоджені)
const ADMIN_CREDENTIALS = {
    username: "admin",
    password: "admin123"
};

// Ініціалізація LocalStorage при першому завантаженні
function initializeStorage() {
    if (!localStorage.getItem('users')) {
        localStorage.setItem('users', JSON.stringify([]));
    }
}

// Функція шифрування (XOR-based з Base64)
function encrypt(text, key) {
    let result = '';
    for (let i = 0; i < text.length; i++) {
        // XOR кожного символу тексту з відповідним символом ключа
        const charCode = text.charCodeAt(i) ^ key.charCodeAt(i % key.length);
        result += String.fromCharCode(charCode);
    }
    // Кодування у Base64 для безпечного зберігання
    return btoa(result);
}

// Функція дешифрування
function decrypt(encryptedText, key) {
    try {
        // Декодування з Base64
        const decoded = atob(encryptedText);
        let result = '';
        for (let i = 0; i < decoded.length; i++) {
            // Зворотна операція XOR
            const charCode = decoded.charCodeAt(i) ^ key.charCodeAt(i % key.length);
            result += String.fromCharCode(charCode);
        }
        return result;
    } catch (e) {
        return '';
    }
}

// Показати форму входу
function showLogin() {
    document.getElementById('loginForm').style.display = 'block';
    document.getElementById('registerForm').style.display = 'none';
    clearMessage();
}

// Показати форму реєстрації
function showRegister() {
    document.getElementById('loginForm').style.display = 'none';
    document.getElementById('registerForm').style.display = 'block';
    clearMessage();
}

// Відображення повідомлень
function showMessage(text, type = 'error') {
    const messageDiv = document.getElementById('message');
    messageDiv.textContent = text;
    messageDiv.className = `message ${type}`;
    messageDiv.style.display = 'block';
}

function clearMessage() {
    const messageDiv = document.getElementById('message');
    messageDiv.style.display = 'none';
}

// Функція входу
function login() {
    const username = document.getElementById('loginUsername').value.trim();
    const password = document.getElementById('loginPassword').value.trim();
    const isAdmin = document.getElementById('loginIsAdmin').checked;

    if (!username || !password) {
        showMessage('Заповніть всі поля!', 'error');
        return;
    }

    // Перевірка адміністратора
    if (isAdmin) {
        if (username === ADMIN_CREDENTIALS.username && password === ADMIN_CREDENTIALS.password) {
            localStorage.setItem('currentUser', JSON.stringify({
                username: username,
                isAdmin: true
            }));
            window.location.href = 'admin.html';
        } else {
            showMessage('Невірні дані адміністратора!', 'error');
        }
        return;
    }

    // Перевірка звичайного користувача
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    
    const user = users.find(u => {
        const decryptedUsername = decrypt(u.username, ENCRYPTION_KEY);
        const decryptedPassword = decrypt(u.password, ENCRYPTION_KEY);
        return decryptedUsername === username && decryptedPassword === password;
    });

    if (user) {
        localStorage.setItem('currentUser', JSON.stringify({
            username: username,
            isAdmin: false
        }));
        window.location.href = 'user.html';
    } else {
        showMessage('Невірний логін або пароль!', 'error');
    }
}

// Функція реєстрації
function register() {
    const username = document.getElementById('regUsername').value.trim();
    const password = document.getElementById('regPassword').value.trim();
    const confirmPassword = document.getElementById('regConfirmPassword').value.trim();

    // Валідація
    if (!username || !password || !confirmPassword) {
        showMessage('Заповніть всі поля!', 'error');
        return;
    }

    if (username.length < 3) {
        showMessage('Логін повинен містити мінімум 3 символи!', 'error');
        return;
    }

    if (password.length < 6) {
        showMessage('Пароль повинен містити мінімум 6 символів!', 'error');
        return;
    }

    if (password !== confirmPassword) {
        showMessage('Паролі не співпадають!', 'error');
        return;
    }

    if (username === ADMIN_CREDENTIALS.username) {
        showMessage('Цей логін зарезервований!', 'error');
        return;
    }

    // Перевірка чи існує користувач
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    const userExists = users.some(u => {
        const decryptedUsername = decrypt(u.username, ENCRYPTION_KEY);
        return decryptedUsername === username;
    });

    if (userExists) {
        showMessage('Користувач з таким логіном вже існує!', 'error');
        return;
    }

    // Шифрування даних
    const encryptedUsername = encrypt(username, ENCRYPTION_KEY);
    const encryptedPassword = encrypt(password, ENCRYPTION_KEY);

    // Створення нового користувача
    const newUser = {
        username: encryptedUsername,
        password: encryptedPassword,
        registeredAt: new Date().toLocaleString('uk-UA')
    };

    // Збереження у LocalStorage
    users.push(newUser);
    localStorage.setItem('users', JSON.stringify(users));

    showMessage('Реєстрація успішна! Тепер можете увійти.', 'success');
    
    // Очищення полів
    document.getElementById('regUsername').value = '';
    document.getElementById('regPassword').value = '';
    document.getElementById('regConfirmPassword').value = '';

    // Перехід до форми входу через 2 секунди
    setTimeout(() => {
        showLogin();
    }, 2000);
}

// Ініціалізація при завантаженні сторінки
initializeStorage();