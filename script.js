// --- Lógica General ---

// Pantalla de Carga
document.addEventListener("DOMContentLoaded", () => {
    const loader = document.getElementById("loader");
    if (loader) {
        setTimeout(() => {
            loader.style.opacity = "0";
            setTimeout(() => loader.style.display = "none", 500);
        }, 800);
    }
    
    // Inicializar Slider en Landing Page
    const slides = document.querySelectorAll('.slide');
    if (slides.length > 0) {
        let currentSlide = 0;
        setInterval(() => {
            slides[currentSlide].classList.remove('active');
            currentSlide = (currentSlide + 1) % slides.length;
            slides[currentSlide].classList.add('active');
        }, 5000);
    }

    // Router básico
    if (window.location.pathname.includes('dashboard.html')) initDashboard();
    if (window.location.pathname.includes('admin.html')) initAdmin();
});

// --- Lógica de Autenticación ---

// Registro
const registerForm = document.getElementById('registerForm');
if (registerForm) {
    registerForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const name = document.getElementById('regName').value;
        const email = document.getElementById('regEmail').value;
        const company = document.getElementById('regCompany').value;
        const pass = document.getElementById('regPass').value;

        let users = JSON.parse(localStorage.getItem('users')) || [];
        
        if (users.some(u => u.email === email)) {
            alert('El correo ya está registrado.');
            return;
        }

        const newUser = { 
            id: Date.now(), 
            name, 
            email, 
            company, 
            pass, 
            role: 'user', 
            joined: new Date().toLocaleDateString() 
        };
        users.push(newUser);
        localStorage.setItem('users', JSON.stringify(users));

        alert('Registro exitoso. Por favor inicia sesión.');
        window.location.href = 'login.html';
    });
}

// Login
const loginForm = document.getElementById('loginForm');
if (loginForm) {
    loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const userOrEmail = document.getElementById('loginUser').value;
        const pass = document.getElementById('loginPass').value;

        // Admin Hardcoded (Credenciales de administrador)
        if (userOrEmail === 'admin' && pass === '1234') {
            const adminUser = { name: 'Administrador', role: 'admin' };
            localStorage.setItem('currentUser', JSON.stringify(adminUser));
            window.location.href = 'admin.html';
            return;
        }

        const users = JSON.parse(localStorage.getItem('users')) || [];
        const validUser = users.find(u => (u.email === userOrEmail || u.name === userOrEmail) && u.pass === pass);

        if (validUser) {
            localStorage.setItem('currentUser', JSON.stringify(validUser));
            window.location.href = 'dashboard.html';
        } else {
            alert('Credenciales incorrectas.');
        }
    });
}

// Cerrar Sesión
const logoutBtn = document.getElementById('logoutBtn');
if (logoutBtn) {
    logoutBtn.addEventListener('click', (e) => {
        e.preventDefault();
        if(confirm("¿Desea cerrar la sesión?")) {
            localStorage.removeItem('currentUser');
            window.location.href = 'index.html';
        }
    });
}

// --- Dashboard de Usuario ---

function initDashboard() {
    const user = JSON.parse(localStorage.getItem('currentUser'));
    if (user) {
        document.getElementById('welcomeMsg').innerText = `Bienvenido, ${user.name}`;
        document.getElementById('headerUserName').innerText = user.name;
    }
    loadComments(false);
}

function addComment() {
    const text = document.getElementById('userComment').value;
    if (!text.trim()) return;

    const user = JSON.parse(localStorage.getItem('currentUser'));
    const comments = JSON.parse(localStorage.getItem('comments')) || [];
    
    comments.unshift({
        id: Date.now(),
        user: user.name,
        text: text,
        date: new Date().toLocaleString()
    });

    localStorage.setItem('comments', JSON.stringify(comments));
    document.getElementById('userComment').value = '';
    alert("Comentario enviado correctamente.");
    loadComments(false);
}

// --- Panel Admin (Lógica Potenciada) ---

function initAdmin() {
    const users = JSON.parse(localStorage.getItem('users')) || [];
    const comments = JSON.parse(localStorage.getItem('comments')) || [];

    // Actualizar Estadísticas
    const totalUsersEl = document.getElementById('totalUsers');
    const totalCommentsEl = document.getElementById('totalComments');
    
    if(totalUsersEl) totalUsersEl.innerText = users.length;
    if(totalCommentsEl) totalCommentsEl.innerText = comments.length;

    // Llenar Tabla de Usuarios
    const tbody = document.getElementById('usersTableBody');
    if (tbody) {
        tbody.innerHTML = '';
        if(users.length === 0) {
            tbody.innerHTML = '<tr><td colspan="6" style="text-align:center;">No hay usuarios registrados.</td></tr>';
        } else {
            users.forEach(u => {
                const row = `<tr>
                    <td>#${u.id.toString().slice(-4)}</td>
                    <td><b>${u.name}</b></td>
                    <td>${u.company}</td>
                    <td>${u.email}</td>
                    <td>${u.joined}</td>
                    <td>
                        <button class="btn-delete" title="Eliminar Usuario" onclick="deleteUser(${u.id})">
                            <i class="fas fa-trash-alt"></i>
                        </button>
                    </td>
                </tr>`;
                tbody.innerHTML += row;
            });
        }
    }

    loadComments(true);
}

function deleteUser(id) {
    if(!confirm('¡ATENCIÓN! ¿Estás seguro de eliminar este usuario? Esta acción no se puede deshacer.')) return;
    
    let users = JSON.parse(localStorage.getItem('users')) || [];
    users = users.filter(u => u.id !== id);
    localStorage.setItem('users', JSON.stringify(users));
    
    initAdmin(); // Recargar la vista
    alert('Usuario eliminado correctamente.');
}

// --- Funciones Compartidas (Comentarios) ---

function loadComments(isAdmin) {
    const comments = JSON.parse(localStorage.getItem('comments')) || [];
    const container = isAdmin ? document.getElementById('adminCommentsList') : document.getElementById('commentsList');
    
    if (!container) return;

    container.innerHTML = '';
    if (comments.length === 0) {
        container.innerHTML = '<p style="color:#888; text-align:center; padding:20px; background:#f9f9f9; border-radius:5px;">No hay comentarios o reportes registrados.</p>';
        return;
    }

    comments.forEach(c => {
        // Si es admin, mostrar botón borrar
        const deleteBtn = isAdmin ? 
            `<button class="btn-delete" onclick="deleteComment(${c.id})" title="Borrar comentario"><i class="fas fa-times-circle"></i></button>` : '';
        
        const html = `
            <div class="comment-item">
                <div class="comment-content">
                    <h4><i class="fas fa-user"></i> ${c.user} <small style="color:#999; margin-left:10px;">${c.date}</small></h4>
                    <p style="margin-top:5px;">${c.text}</p>
                </div>
                ${deleteBtn}
            </div>
        `;
        container.innerHTML += html;
    });
}

function deleteComment(id) {
    if(!confirm('¿Eliminar este comentario?')) return;
    
    let comments = JSON.parse(localStorage.getItem('comments')) || [];
    comments = comments.filter(c => c.id !== id);
    localStorage.setItem('comments', JSON.stringify(comments));
    
    // Determinar dónde recargar
    if(window.location.pathname.includes('admin.html')) {
        initAdmin();
    } else {
        loadComments(false);
    }
}