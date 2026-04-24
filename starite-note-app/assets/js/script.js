/* ============================================
   STARITE NOTES APP - STANDALONE JAVASCRIPT
   (No PHP required - uses localStorage)
   ============================================ */

// ==================== STATE ====================
let notes = [];
let labels = ['College', 'Fitness', 'Daily Journal Entry', 'Daily Task'];
let currentFilter = 'all';
let currentSearch = '';
let deleteId = null;
let currentViewId = null;

// ==================== INIT ====================
document.addEventListener('DOMContentLoaded', function() {
    setGreeting();
    loadFromStorage();
    renderLabels();
    renderNotes();
    setupEventListeners();
});

function setGreeting() {
    const hour = new Date().getHours();
    let greeting = 'Good Morning';
    if (hour >= 12 && hour < 17) greeting = 'Good Afternoon';
    else if (hour >= 17) greeting = 'Good Evening';
    document.getElementById('greeting').textContent = greeting + ', Widha!';
}

function setupEventListeners() {
    document.querySelectorAll('.modal-overlay').forEach(overlay => {
        overlay.addEventListener('click', function(e) {
            if (e.target === this) {
                this.classList.remove('active');
                if (this.id === 'deleteModal') deleteId = null;
                if (this.id === 'viewModal') currentViewId = null;
            }
        });
    });

    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') {
            closeModal();
            closeDeleteModal();
            closeViewModal();
        }
        if (e.ctrlKey && e.key === 'n') {
            e.preventDefault();
            showCreateModal();
        }
    });
}

// ==================== STORAGE ====================
function loadFromStorage() {
    const storedNotes = localStorage.getItem('starite_notes');
    const storedLabels = localStorage.getItem('starite_labels');
    if (storedNotes) notes = JSON.parse(storedNotes);
    if (storedLabels) labels = JSON.parse(storedLabels);
}

function saveToStorage() {
    localStorage.setItem('starite_notes', JSON.stringify(notes));
    localStorage.setItem('starite_labels', JSON.stringify(labels));
}

// ==================== DEMO DATA ====================
function loadDemoData() {
    const demoNotes = [
        {
            id: Date.now() + 1,
            title: 'English Essay-12',
            content: 'Purus blandit, taciti magna turpis felis. Bibendum erat, aliquam cursus eu. Nostra ultricies arcu, fusce turpis, habitant iaculis tincidunt elementum magna netus. Faucibus augue velit amet, curabitur felis lectus semper venenatis. Nulla vitae feugiat semper, hac purus litora ut vestibulum. Purus metus blandit, sollicitudin semper, fames at laoreet potenti aliquam donec fusce.',
            label: 'College',
            pinned: true,
            starred: false,
            deleted: false,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
        },
        {
            id: Date.now() + 2,
            title: 'Workout Plan',
            content: 'Monday: Chest and Triceps\n- Bench Press: 4 sets x 8-12 reps\n- Incline Dumbbell Press: 3 sets x 10 reps\n- Tricep Dips: 3 sets x 12 reps\n\nWednesday: Back and Biceps\n- Deadlifts: 4 sets x 6 reps\n- Pull-ups: 3 sets to failure\n- Barbell Curls: 3 sets x 12 reps',
            label: 'Fitness',
            pinned: true,
            starred: true,
            deleted: false,
            created_at: new Date(Date.now() - 86400000).toISOString(),
            updated_at: new Date(Date.now() - 86400000).toISOString()
        },
        {
            id: Date.now() + 3,
            title: 'Daily Reflection',
            content: 'Today was productive. I managed to complete most of my tasks and even had time for a short walk in the evening. The weather was perfect - not too hot, with a gentle breeze. I should make this a daily habit.',
            label: 'Daily Journal Entry',
            pinned: false,
            starred: false,
            deleted: false,
            created_at: new Date(Date.now() - 172800000).toISOString(),
            updated_at: new Date(Date.now() - 172800000).toISOString()
        },
        {
            id: Date.now() + 4,
            title: 'Grocery List',
            content: '- Milk\n- Eggs\n- Bread\n- Chicken breast\n- Spinach\n- Avocados\n- Greek yogurt\n- Almonds\n- Olive oil',
            label: 'Daily Task',
            pinned: false,
            starred: true,
            deleted: false,
            created_at: new Date(Date.now() - 259200000).toISOString(),
            updated_at: new Date(Date.now() - 259200000).toISOString()
        },
        {
            id: Date.now() + 5,
            title: 'Project Ideas',
            content: '1. Personal finance tracker\n2. Recipe recommendation app\n3. Habit builder with gamification\n4. Local event finder\n5. Plant care reminder app',
            label: 'College',
            pinned: false,
            starred: false,
            deleted: false,
            created_at: new Date(Date.now() - 345600000).toISOString(),
            updated_at: new Date(Date.now() - 345600000).toISOString()
        }
    ];

    notes = [...notes, ...demoNotes];
    saveToStorage();
    renderNotes();
    showToast('Demo data loaded!');
}

// ==================== RENDERING ====================
function renderLabels() {
    const container = document.getElementById('labelList');
    container.innerHTML = labels.map(label => `
        <div class="label-item" onclick="filterByLabel('${label}')">
            <div class="label-dot"></div>
            <span>${label}</span>
        </div>
    `).join('');

    const select = document.getElementById('noteLabel');
    const currentVal = select.value;
    select.innerHTML = '<option value="">Select a label</option>' +
        labels.map(l => `<option value="${l}">${l}</option>`).join('');
    select.value = currentVal;
}

function renderNotes() {
    let filtered = notes.filter(n => {
        if (currentFilter === 'deleted') return n.deleted;
        if (n.deleted) return false;
        if (currentFilter === 'starred') return n.starred;
        if (currentFilter.startsWith('label:')) {
            return n.label === currentFilter.split(':')[1];
        }
        return true;
    });

    if (currentSearch) {
        const search = currentSearch.toLowerCase();
        filtered = filtered.filter(n => 
            n.title.toLowerCase().includes(search) || 
            n.content.toLowerCase().includes(search)
        );
    }

    let pinned = [];
    let unpinned = filtered;

    if (currentFilter === 'all' && !currentSearch) {
        pinned = filtered.filter(n => n.pinned);
        unpinned = filtered.filter(n => !n.pinned);
    }

    const pinnedGrid = document.getElementById('pinnedNotesGrid');
    const pinnedSection = document.getElementById('pinnedSection');

    if (pinned.length > 0 && currentFilter === 'all' && !currentSearch) {
        pinnedSection.style.display = 'block';
        pinnedGrid.innerHTML = pinned.map(note => createNoteCard(note)).join('');
    } else {
        pinnedSection.style.display = 'none';
    }

    const grid = document.getElementById('notesGrid');
    const emptyState = document.getElementById('emptyState');
    const allSection = document.getElementById('allSection');

    if (unpinned.length === 0 && pinned.length === 0) {
        grid.innerHTML = '';
        emptyState.style.display = 'block';
        allSection.style.display = 'none';
    } else {
        emptyState.style.display = 'none';
        allSection.style.display = 'block';
        grid.innerHTML = unpinned.map(note => createNoteCard(note)).join('');
    }

    const titles = {
        'all': 'All Notes',
        'starred': 'Starred Notes',
        'deleted': 'Deleted Notes'
    };
    document.getElementById('sectionTitle').textContent = titles[currentFilter] || 'Notes';
}

function createNoteCard(note) {
    const date = new Date(note.updated_at || note.created_at);
    const dateStr = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    const isDeleted = note.deleted;

    return `
        <div class="note-card ${note.pinned ? 'pinned' : ''}" data-id="${note.id}">
            <div class="pinned-badge"><i class="fas fa-thumbtack"></i> Pinned</div>
            <div class="note-content" onclick="viewNote(${note.id})">
                <div class="note-text">${escapeHtml(note.content)}</div>
            </div>
            <div class="note-footer">
                <div class="note-title-row">
                    <span class="note-title">${escapeHtml(note.title)}</span>
                    ${!isDeleted ? `
                        <button class="star-btn ${note.starred ? 'active' : ''}" onclick="event.stopPropagation(); toggleStar(${note.id})">
                            <i class="fas fa-star"></i>
                        </button>
                    ` : ''}
                </div>
                <div class="note-meta">
                    ${note.label ? `<span class="note-tag">${escapeHtml(note.label)}</span>` : '<span></span>'}
                    <span class="note-date">${dateStr}</span>
                </div>
                <div class="note-actions">
                    ${isDeleted ? `
                        <button class="note-action-btn" onclick="event.stopPropagation(); restoreNote(${note.id})">
                            <i class="fas fa-undo"></i> Restore
                        </button>
                        <button class="note-action-btn delete" onclick="event.stopPropagation(); permanentDelete(${note.id})">
                            <i class="fas fa-trash"></i> Delete Forever
                        </button>
                    ` : `
                        <button class="note-action-btn" onclick="event.stopPropagation(); editNote(${note.id})">
                            <i class="fas fa-edit"></i> Edit
                        </button>
                        <button class="note-action-btn delete" onclick="event.stopPropagation(); showDeleteModal(${note.id})">
                            <i class="fas fa-trash"></i> Delete
                        </button>
                    `}
                </div>
            </div>
        </div>
    `;
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// ==================== CRUD ====================
function saveNote() {
    const id = document.getElementById('noteId').value;
    const title = document.getElementById('noteTitle').value.trim();
    const content = document.getElementById('noteContent').value.trim();
    const label = document.getElementById('noteLabel').value;
    const pinned = document.getElementById('notePinned').checked;

    if (!title || !content) {
        showToast('Please fill in all fields', 'error');
        return;
    }

    const btn = document.getElementById('saveBtn');
    const btnText = document.getElementById('saveBtnText');
    btnText.innerHTML = '<span class="loading"></span>';
    btn.disabled = true;

    setTimeout(() => {
        if (id) {
            const idx = notes.findIndex(n => n.id == id);
            if (idx !== -1) {
                notes[idx] = {
                    ...notes[idx],
                    title, content, label, pinned,
                    updated_at: new Date().toISOString()
                };
                showToast('Note updated successfully!');
            }
        } else {
            notes.push({
                id: Date.now(),
                title, content, label, pinned,
                starred: false, deleted: false,
                created_at: new Date().toISOString(),
                updated_at: new Date().toISOString()
            });
            showToast('Note created successfully!');
        }

        saveToStorage();
        renderNotes();
        closeModal();

        btnText.textContent = id ? 'Update Note' : 'Save Note';
        btn.disabled = false;
    }, 300);
}

function toggleStar(id) {
    const idx = notes.findIndex(n => n.id == id);
    if (idx !== -1) {
        notes[idx].starred = !notes[idx].starred;
        saveToStorage();
        renderNotes();
        showToast(notes[idx].starred ? 'Note starred!' : 'Note unstarred');
    }
}

function showDeleteModal(id) {
    deleteId = id;
    document.getElementById('deleteModal').classList.add('active');
}

function closeDeleteModal() {
    deleteId = null;
    document.getElementById('deleteModal').classList.remove('active');
}

function confirmDelete() {
    if (!deleteId) return;
    const idx = notes.findIndex(n => n.id == deleteId);
    if (idx !== -1) {
        notes[idx].deleted = true;
        notes[idx].deleted_at = new Date().toISOString();
        saveToStorage();
        renderNotes();
        showToast('Note moved to trash');
    }
    closeDeleteModal();
}

function restoreNote(id) {
    const idx = notes.findIndex(n => n.id == id);
    if (idx !== -1) {
        notes[idx].deleted = false;
        delete notes[idx].deleted_at;
        saveToStorage();
        renderNotes();
        showToast('Note restored!');
    }
}

function permanentDelete(id) {
    if (!confirm('Are you sure? This cannot be undone.')) return;
    notes = notes.filter(n => n.id != id);
    saveToStorage();
    renderNotes();
    showToast('Note permanently deleted');
}

// ==================== MODALS ====================
function showCreateModal() {
    document.getElementById('noteId').value = '';
    document.getElementById('noteForm').reset();
    document.getElementById('modalTitle').textContent = 'Create Note';
    document.getElementById('saveBtnText').textContent = 'Save Note';
    document.getElementById('noteModal').classList.add('active');
    setTimeout(() => document.getElementById('noteTitle').focus(), 100);
}

function editNote(id) {
    const note = notes.find(n => n.id == id);
    if (!note) return;
    document.getElementById('noteId').value = note.id;
    document.getElementById('noteTitle').value = note.title;
    document.getElementById('noteContent').value = note.content;
    document.getElementById('noteLabel').value = note.label || '';
    document.getElementById('notePinned').checked = note.pinned;
    document.getElementById('modalTitle').textContent = 'Edit Note';
    document.getElementById('saveBtnText').textContent = 'Update Note';
    document.getElementById('noteModal').classList.add('active');
}

function closeModal() {
    document.getElementById('noteModal').classList.remove('active');
}

function viewNote(id) {
    const note = notes.find(n => n.id == id);
    if (!note) return;
    currentViewId = id;
    document.getElementById('viewTitle').textContent = note.title;
    document.getElementById('viewContent').textContent = note.content;
    document.getElementById('viewLabel').textContent = note.label || 'No Label';
    document.getElementById('viewLabel').style.display = note.label ? 'inline-block' : 'none';
    document.getElementById('viewPinned').style.display = note.pinned ? 'inline-block' : 'none';

    const date = new Date(note.updated_at || note.created_at);
    document.getElementById('viewDate').textContent = date.toLocaleDateString('en-US', { 
        month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' 
    });
    document.getElementById('viewModal').classList.add('active');
}

function closeViewModal() {
    document.getElementById('viewModal').classList.remove('active');
    currentViewId = null;
}

function editCurrentNote() {
    if (currentViewId) {
        closeViewModal();
        setTimeout(() => editNote(currentViewId), 300);
    }
}

// ==================== FILTER & SEARCH ====================
function filterNotes(filter) {
    currentFilter = filter;
    currentSearch = '';
    document.getElementById('searchInput').value = '';
    document.querySelectorAll('.nav-item').forEach(item => {
        item.classList.remove('active');
        if (item.dataset.filter === filter) item.classList.add('active');
    });
    renderNotes();
}

function filterByLabel(label) {
    currentFilter = 'label:' + label;
    currentSearch = '';
    document.getElementById('searchInput').value = '';
    document.querySelectorAll('.nav-item').forEach(item => item.classList.remove('active'));
    renderNotes();
}

function searchNotes() {
    currentSearch = document.getElementById('searchInput').value;
    renderNotes();
}

// ==================== UI HELPERS ====================
function toggleSidebar() {
    document.getElementById('sidebar').classList.toggle('open');
}

function showToast(message, type = 'success') {
    const container = document.getElementById('toastContainer');
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `
        <i class="fas ${type === 'success' ? 'fa-check-circle' : 'fa-exclamation-circle'}"></i>
        <span>${message}</span>
    `;
    container.appendChild(toast);
    setTimeout(() => toast.remove(), 3000);
}

function showAddLabelModal() {
    const name = prompt('Enter label name:');
    if (name && name.trim()) {
        const trimmed = name.trim();
        if (!labels.includes(trimmed)) {
            labels.push(trimmed);
            saveToStorage();
            renderLabels();
            showToast('Label added!');
        } else {
            showToast('Label already exists', 'error');
        }
    }
}
