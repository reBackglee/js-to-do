// ==========================================
// JavaScript To Do List - Kodluyoruz Ödevi
// ==========================================
// Bu dosyayı HTML'e eklemek için:
// <script src="app.js"></script>
// ==========================================

// DOM Elementleri
const todoInput = document.getElementById('todoInput');
const addBtn = document.getElementById('addBtn');
const todoList = document.getElementById('todoList');
const emptyState = document.getElementById('emptyState');
const totalCount = document.getElementById('totalCount');
const completedCount = document.getElementById('completedCount');
const toastEl = document.getElementById('toast');
const toastTitle = document.getElementById('toast-title');
const toastMessage = document.getElementById('toast-message');

// Bootstrap Toast instance
const toast = new bootstrap.Toast(toastEl, { delay: 3000 });

// Todos array - Local Storage'dan yükle veya boş array başlat
let todos = JSON.parse(localStorage.getItem('todos')) || [];


// ==========================================
// TOAST BİLDİRİM FONKSİYONU
// ==========================================
// Bootstrap Toast kullanarak sağ üstte bildirim gösterir
// type: 'success' veya 'error'
function showToast(title, message, type = 'success') {
    // Toast tipine göre class ekle/çıkar
    toastEl.classList.remove('success', 'error');
    toastEl.classList.add(type);
    
    // İçeriği güncelle
    toastTitle.textContent = title;
    toastMessage.textContent = message;
    
    // Toast'u göster
    toast.show();
}


// ==========================================
// LOCAL STORAGE FONKSİYONLARI
// ==========================================
// Verilerin sayfa yenilendiğinde kaybolmaması için
function saveToLocalStorage() {
    localStorage.setItem('todos', JSON.stringify(todos));
}


// ==========================================
// ELEMENT EKLEME FONKSİYONU
// ==========================================
function addTodo() {
    const text = todoInput.value.trim();

    // Boş kontrol - hiçbir şey yazılmadığında hata ver
    if (text === '') {
        showToast('Hata!', 'Lütfen bir görev yazın.', 'error');
        todoInput.focus();
        return;
    }

    // Sadece boşluk karakteri kontrolü - boş karakter eklenemiyor
    if (text.replace(/\s/g, '').length === 0) {
        showToast('Hata!', 'Görev sadece boşluk karakteri içeremez.', 'error');
        todoInput.focus();
        return;
    }

    // Yeni todo objesi oluştur
    const newTodo = {
        id: Date.now(), // Benzersiz ID için timestamp kullan
        text: text,
        completed: false,
        createdAt: new Date().toISOString()
    };

    // Array'in başına ekle (en yeni en üstte)
    todos.unshift(newTodo);

    // Local Storage'a kaydet
    saveToLocalStorage();

    // UI'ı güncelle
    renderTodos();

    // Input'u temizle ve fokusla
    todoInput.value = '';
    todoInput.focus();

    // Başarı bildirimi göster
    showToast('Başarılı!', 'Görev listeye eklendi.', 'success');
}


// ==========================================
// ELEMENT SİLME FONKSİYONU
// ==========================================
function deleteTodo(id) {
    // ID'ye göre todo'yu array'den filtrele (kaldır)
    todos = todos.filter(todo => todo.id !== id);

    // Local Storage'a kaydet
    saveToLocalStorage();

    // UI'ı güncelle
    renderTodos();

    // Silindi bildirimi göster
    showToast('Silindi!', 'Görev listeden kaldırıldı.', 'error');
}


// ==========================================
// YAPILDI İŞARETLEME FONKSİYONU
// ==========================================
function toggleComplete(id) {
    // ID'ye göre todo'yu bul
    const todo = todos.find(todo => todo.id === id);
    
    if (todo) {
        // completed durumunu tersine çevir
        todo.completed = !todo.completed;

        // Local Storage'a kaydet
        saveToLocalStorage();

        // UI'ı güncelle
        renderTodos();

        // Tamamlandıysa tebrik bildirimi göster
        if (todo.completed) {
            showToast('Tebrikler!', 'Görev tamamlandı olarak işaretlendi.', 'success');
        }
    }
}


// ==========================================
// TODO LİSTESİNİ RENDER ETME (GÖRÜNTÜLEME)
// ==========================================
function renderTodos() {
    // Listeyi temizle
    todoList.innerHTML = '';

    // Eğer todo yoksa empty state göster
    if (todos.length === 0) {
        emptyState.style.display = 'block';
    } else {
        emptyState.style.display = 'none';

        // Her todo için HTML elementi oluştur
        todos.forEach(todo => {
            const li = document.createElement('li');
            li.className = `todo-item ${todo.completed ? 'completed' : ''}`;
            li.innerHTML = `
                <label class="checkbox-wrapper">
                    <input type="checkbox" ${todo.completed ? 'checked' : ''} onchange="toggleComplete(${todo.id})">
                    <span class="checkmark"></span>
                </label>
                <span class="todo-text">${escapeHtml(todo.text)}</span>
                <button class="btn-delete" onclick="deleteTodo(${todo.id})" title="Sil">
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                </button>
            `;
            todoList.appendChild(li);
        });
    }

    // İstatistikleri güncelle
    updateStats();
}


// ==========================================
// XSS KORUMASI İÇİN HTML ESCAPE
// ==========================================
// Kullanıcı girişindeki HTML karakterlerini güvenli hale getirir
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}


// ==========================================
// İSTATİSTİKLERİ GÜNCELLE
// ==========================================
function updateStats() {
    totalCount.textContent = todos.length;
    completedCount.textContent = todos.filter(todo => todo.completed).length;
}


// ==========================================
// EVENT LISTENERS (OLAY DİNLEYİCİLER)
// ==========================================

// Ekle butonuna tıklandığında addTodo fonksiyonunu çağır
addBtn.addEventListener('click', addTodo);

// Input'ta Enter tuşuna basıldığında addTodo fonksiyonunu çağır
todoInput.addEventListener('keypress', function(e) {
    if (e.key === 'Enter') {
        addTodo();
    }
});


// ==========================================
// SAYFA YÜKLENDİĞİNDE ÇALIŞ
// ==========================================
document.addEventListener('DOMContentLoaded', function() {
    // Local Storage'dan kaydedilmiş todos'ları yükle ve göster
    renderTodos();
});
