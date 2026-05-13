// ===== Data Store =====
const Store = {
    get(key) { return JSON.parse(localStorage.getItem(key) || '[]'); },
    set(key, val) { localStorage.setItem(key, JSON.stringify(val)); },
    genId() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }
};

// ===== Init Sample Data =====
function initSampleData() {
    if (Store.get('books').length) return;
    const books = [
        { id: Store.genId(), title: 'The Great Gatsby', author: 'F. Scott Fitzgerald', isbn: '978-0743273565', genre: 'Fiction', copies: 5, available: 4, issueCount: 12 },
        { id: Store.genId(), title: 'Sapiens', author: 'Yuval Noah Harari', isbn: '978-0062316097', genre: 'Non-Fiction', copies: 3, available: 2, issueCount: 18 },
        { id: Store.genId(), title: 'Dune', author: 'Frank Herbert', isbn: '978-0441013593', genre: 'Fantasy', copies: 4, available: 3, issueCount: 15 },
        { id: Store.genId(), title: 'Clean Code', author: 'Robert C. Martin', isbn: '978-0132350884', genre: 'Technology', copies: 3, available: 3, issueCount: 9 },
        { id: Store.genId(), title: '1984', author: 'George Orwell', isbn: '978-0451524935', genre: 'Fiction', copies: 6, available: 5, issueCount: 20 },
        { id: Store.genId(), title: 'A Brief History of Time', author: 'Stephen Hawking', isbn: '978-0553380163', genre: 'Science', copies: 2, available: 1, issueCount: 14 },
    ];
    const members = [
        { id: Store.genId(), name: 'Alice Johnson', email: 'alice@email.com', phone: '555-0101', membership: 'Premium', booksIssued: 1, joined: '2025-09-15' },
        { id: Store.genId(), name: 'Bob Smith', email: 'bob@email.com', phone: '555-0102', membership: 'Standard', booksIssued: 2, joined: '2025-11-20' },
        { id: Store.genId(), name: 'Carol White', email: 'carol@email.com', phone: '555-0103', membership: 'Premium', booksIssued: 0, joined: '2026-01-10' },
    ];
    Store.set('books', books);
    Store.set('members', members);
    Store.set('transactions', [
        { id: Store.genId(), bookId: books[0].id, memberId: members[0].id, bookTitle: books[0].title, memberName: members[0].name, issueDate: '2026-05-01', dueDate: '2026-05-15', returnDate: null, status: 'issued' },
        { id: Store.genId(), bookId: books[1].id, memberId: members[1].id, bookTitle: books[1].title, memberName: members[1].name, issueDate: '2026-04-20', dueDate: '2026-05-04', returnDate: null, status: 'overdue' },
        { id: Store.genId(), bookId: books[2].id, memberId: members[1].id, bookTitle: books[2].title, memberName: members[1].name, issueDate: '2026-04-10', dueDate: '2026-04-24', returnDate: '2026-04-22', status: 'returned' },
    ]);
    Store.set('activity', [
        { type: 'issue', text: '<strong>Alice Johnson</strong> borrowed <strong>The Great Gatsby</strong>', time: '2 hours ago' },
        { type: 'add', text: 'New book <strong>Clean Code</strong> added to catalog', time: '5 hours ago' },
        { type: 'return', text: '<strong>Bob Smith</strong> returned <strong>Dune</strong>', time: '1 day ago' },
    ]);
}

// ===== Navigation =====
function navigateTo(page) {
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
    document.getElementById('page-' + page).classList.add('active');
    document.querySelector(`[data-page="${page}"]`).classList.add('active');
    document.getElementById('sidebar').classList.remove('open');
    refreshPage(page);
}

// ===== DateTime =====
function updateDateTime() {
    const now = new Date();
    const el = document.getElementById('datetime-display');
    if (el) el.textContent = now.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }) + '  •  ' + now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
}

// ===== Toast =====
function showToast(message, type = 'success') {
    const icons = { success: 'check_circle', error: 'error', info: 'info' };
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `<span class="material-icons-round">${icons[type]}</span><span class="toast-message">${message}</span>`;
    container.appendChild(toast);
    setTimeout(() => toast.remove(), 3000);
}

// ===== Modal =====
function openModal(title, bodyHTML) {
    document.getElementById('modal-title').textContent = title;
    document.getElementById('modal-body').innerHTML = bodyHTML;
    document.getElementById('modal-overlay').classList.add('active');
}
function closeModal() { document.getElementById('modal-overlay').classList.remove('active'); }

// ===== Dashboard =====
function refreshDashboard() {
    const books = Store.get('books'), members = Store.get('members'), txns = Store.get('transactions');
    const issued = txns.filter(t => t.status === 'issued').length;
    const overdue = txns.filter(t => t.status === 'overdue').length;
    document.getElementById('stat-books-count').textContent = books.length;
    document.getElementById('stat-members-count').textContent = members.length;
    document.getElementById('stat-issued-count').textContent = issued;
    document.getElementById('stat-overdue-count').textContent = overdue;
    // Activity
    const actEl = document.getElementById('recent-activity');
    const activity = Store.get('activity').slice(0, 5);
    actEl.innerHTML = activity.length ? activity.map(a => `<div class="activity-item"><div class="activity-icon ${a.type}"><span class="material-icons-round">${a.type === 'issue' ? 'bookmark_added' : a.type === 'return' ? 'assignment_return' : 'add_circle'}</span></div><div class="activity-text">${a.text}</div><span class="activity-time">${a.time}</span></div>`).join('') : '<div class="empty-state mini"><span class="material-icons-round">inbox</span><p>No recent activity</p></div>';
    // Popular books
    const popEl = document.getElementById('popular-books');
    const sorted = [...books].sort((a, b) => (b.issueCount || 0) - (a.issueCount || 0)).slice(0, 5);
    popEl.innerHTML = sorted.length ? sorted.map((b, i) => `<div class="popular-item"><div class="popular-rank">${i + 1}</div><div class="popular-info"><div class="popular-title">${b.title}</div><div class="popular-author">${b.author}</div></div><span class="popular-issues">${b.issueCount || 0} issues</span></div>`).join('') : '<div class="empty-state mini"><span class="material-icons-round">inbox</span><p>No books yet</p></div>';
    // Genre chart
    const genreEl = document.getElementById('genre-chart');
    const genres = {};
    books.forEach(b => { genres[b.genre] = (genres[b.genre] || 0) + 1; });
    const maxG = Math.max(...Object.values(genres), 1);
    const entries = Object.entries(genres).sort((a, b) => b[1] - a[1]);
    genreEl.innerHTML = entries.length ? entries.map(([g, c]) => `<div class="genre-bar-item"><div class="genre-bar-label"><span>${g}</span><span>${c}</span></div><div class="genre-bar-track"><div class="genre-bar-fill" style="width:${(c / maxG * 100)}%"></div></div></div>`).join('') : '<div class="empty-state mini"><span class="material-icons-round">inbox</span><p>Add books to see genres</p></div>';
}

// ===== Books =====
function refreshBooks(search = '', genre = '', avail = '') {
    let books = Store.get('books');
    if (search) books = books.filter(b => (b.title + b.author + b.isbn).toLowerCase().includes(search.toLowerCase()));
    if (genre) books = books.filter(b => b.genre === genre);
    if (avail === 'available') books = books.filter(b => b.available > 0);
    if (avail === 'issued') books = books.filter(b => b.available < b.copies);
    const tbody = document.getElementById('books-tbody');
    const empty = document.getElementById('books-empty');
    const table = document.getElementById('books-table');
    if (!books.length) { table.style.display = 'none'; empty.style.display = 'block'; return; }
    table.style.display = 'table'; empty.style.display = 'none';
    tbody.innerHTML = books.map(b => {
        const initials = b.title.split(' ').map(w => w[0]).join('').slice(0, 2);
        const st = b.available > 0 ? 'available' : 'issued';
        return `<tr><td><div class="book-cell"><div class="book-cover">${initials}</div><span class="book-title-text">${b.title}</span></div></td><td>${b.author}</td><td>${b.isbn}</td><td>${b.genre}</td><td>${b.copies}</td><td>${b.available}</td><td><span class="status-badge ${st}">${st === 'available' ? '● Available' : '● Issued'}</span></td><td><div class="action-btns"><button class="btn btn-secondary btn-sm" onclick="editBook('${b.id}')"><span class="material-icons-round" style="font-size:16px">edit</span></button><button class="btn btn-danger btn-sm" onclick="deleteBook('${b.id}')"><span class="material-icons-round" style="font-size:16px">delete</span></button></div></td></tr>`;
    }).join('');
}

function getBookForm(book = null) {
    const b = book || { title: '', author: '', isbn: '', genre: 'Fiction', copies: 1 };
    return `<form id="book-form"><div class="form-group"><label>Title</label><input class="form-control" name="title" value="${b.title}" required></div><div class="form-group"><label>Author</label><input class="form-control" name="author" value="${b.author}" required></div><div class="form-group"><label>ISBN</label><input class="form-control" name="isbn" value="${b.isbn}" required></div><div class="form-group"><label>Genre</label><select class="form-control" name="genre">${['Fiction','Non-Fiction','Science','Technology','History','Literature','Philosophy','Biography','Fantasy','Mystery','Romance','Self-Help'].map(g => `<option ${b.genre === g ? 'selected' : ''}>${g}</option>`).join('')}</select></div><div class="form-group"><label>Total Copies</label><input class="form-control" name="copies" type="number" min="1" value="${b.copies}" required></div><div class="form-actions"><button type="button" class="btn btn-secondary" onclick="closeModal()">Cancel</button><button type="submit" class="btn btn-primary">${book ? 'Update' : 'Add'} Book</button></div></form>`;
}

function addBook() {
    openModal('Add New Book', getBookForm());
    document.getElementById('book-form').onsubmit = e => {
        e.preventDefault();
        const fd = new FormData(e.target);
        const book = { id: Store.genId(), title: fd.get('title'), author: fd.get('author'), isbn: fd.get('isbn'), genre: fd.get('genre'), copies: +fd.get('copies'), available: +fd.get('copies'), issueCount: 0 };
        const books = Store.get('books'); books.push(book); Store.set('books', books);
        addActivity('add', `New book <strong>${book.title}</strong> added to catalog`);
        closeModal(); showToast('Book added successfully!'); refreshBooks();
    };
}

function editBook(id) {
    const books = Store.get('books');
    const book = books.find(b => b.id === id);
    if (!book) return;
    openModal('Edit Book', getBookForm(book));
    document.getElementById('book-form').onsubmit = e => {
        e.preventDefault();
        const fd = new FormData(e.target);
        const diff = +fd.get('copies') - book.copies;
        book.title = fd.get('title'); book.author = fd.get('author'); book.isbn = fd.get('isbn');
        book.genre = fd.get('genre'); book.copies = +fd.get('copies');
        book.available = Math.max(0, book.available + diff);
        Store.set('books', books);
        closeModal(); showToast('Book updated!'); refreshBooks();
    };
}

function deleteBook(id) {
    if (!confirm('Delete this book?')) return;
    Store.set('books', Store.get('books').filter(b => b.id !== id));
    showToast('Book deleted', 'error'); refreshBooks();
}

// ===== Members =====
function refreshMembers(search = '') {
    let members = Store.get('members');
    if (search) members = members.filter(m => (m.name + m.email + m.phone).toLowerCase().includes(search.toLowerCase()));
    const tbody = document.getElementById('members-tbody');
    const empty = document.getElementById('members-empty');
    const table = document.getElementById('members-table');
    if (!members.length) { table.style.display = 'none'; empty.style.display = 'block'; return; }
    table.style.display = 'table'; empty.style.display = 'none';
    tbody.innerHTML = members.map(m => {
        const initials = m.name.split(' ').map(w => w[0]).join('').slice(0, 2);
        return `<tr><td><div class="member-cell"><div class="member-avatar">${initials}</div><span style="font-weight:600;color:var(--text-primary)">${m.name}</span></div></td><td>${m.email}</td><td>${m.phone}</td><td><span class="status-badge ${m.membership === 'Premium' ? 'available' : 'issued'}">${m.membership}</span></td><td>${m.booksIssued}</td><td>${m.joined}</td><td><div class="action-btns"><button class="btn btn-secondary btn-sm" onclick="editMember('${m.id}')"><span class="material-icons-round" style="font-size:16px">edit</span></button><button class="btn btn-danger btn-sm" onclick="deleteMember('${m.id}')"><span class="material-icons-round" style="font-size:16px">delete</span></button></div></td></tr>`;
    }).join('');
}

function getMemberForm(m = null) {
    const d = m || { name: '', email: '', phone: '', membership: 'Standard' };
    return `<form id="member-form"><div class="form-group"><label>Full Name</label><input class="form-control" name="name" value="${d.name}" required></div><div class="form-group"><label>Email</label><input class="form-control" name="email" type="email" value="${d.email}" required></div><div class="form-group"><label>Phone</label><input class="form-control" name="phone" value="${d.phone}" required></div><div class="form-group"><label>Membership Type</label><select class="form-control" name="membership"><option ${d.membership === 'Standard' ? 'selected' : ''}>Standard</option><option ${d.membership === 'Premium' ? 'selected' : ''}>Premium</option></select></div><div class="form-actions"><button type="button" class="btn btn-secondary" onclick="closeModal()">Cancel</button><button type="submit" class="btn btn-primary">${m ? 'Update' : 'Add'} Member</button></div></form>`;
}

function addMember() {
    openModal('Add New Member', getMemberForm());
    document.getElementById('member-form').onsubmit = e => {
        e.preventDefault();
        const fd = new FormData(e.target);
        const member = { id: Store.genId(), name: fd.get('name'), email: fd.get('email'), phone: fd.get('phone'), membership: fd.get('membership'), booksIssued: 0, joined: new Date().toISOString().slice(0, 10) };
        const members = Store.get('members'); members.push(member); Store.set('members', members);
        addActivity('add', `New member <strong>${member.name}</strong> registered`);
        closeModal(); showToast('Member added!'); refreshMembers();
    };
}

function editMember(id) {
    const members = Store.get('members');
    const m = members.find(x => x.id === id);
    if (!m) return;
    openModal('Edit Member', getMemberForm(m));
    document.getElementById('member-form').onsubmit = e => {
        e.preventDefault();
        const fd = new FormData(e.target);
        m.name = fd.get('name'); m.email = fd.get('email'); m.phone = fd.get('phone'); m.membership = fd.get('membership');
        Store.set('members', members);
        closeModal(); showToast('Member updated!'); refreshMembers();
    };
}

function deleteMember(id) {
    if (!confirm('Delete this member?')) return;
    Store.set('members', Store.get('members').filter(m => m.id !== id));
    showToast('Member deleted', 'error'); refreshMembers();
}

// ===== Transactions =====
function refreshTransactions(search = '', filter = '') {
    let txns = Store.get('transactions');
    // Auto-detect overdue
    const today = new Date().toISOString().slice(0, 10);
    txns.forEach(t => { if (t.status === 'issued' && t.dueDate < today) t.status = 'overdue'; });
    Store.set('transactions', txns);
    if (search) txns = txns.filter(t => (t.bookTitle + t.memberName + t.id).toLowerCase().includes(search.toLowerCase()));
    if (filter) txns = txns.filter(t => t.status === filter);
    const tbody = document.getElementById('transactions-tbody');
    const empty = document.getElementById('transactions-empty');
    const table = document.getElementById('transactions-table');
    if (!txns.length) { table.style.display = 'none'; empty.style.display = 'block'; return; }
    table.style.display = 'table'; empty.style.display = 'none';
    tbody.innerHTML = txns.map(t => `<tr><td style="font-family:monospace;font-size:0.78rem">${t.id.slice(0,8).toUpperCase()}</td><td style="font-weight:600;color:var(--text-primary)">${t.bookTitle}</td><td>${t.memberName}</td><td>${t.issueDate}</td><td>${t.dueDate}</td><td>${t.returnDate || '—'}</td><td><span class="status-badge ${t.status}">${t.status === 'issued' ? '● Issued' : t.status === 'overdue' ? '● Overdue' : '● Returned'}</span></td><td>${t.status !== 'returned' ? `<button class="btn btn-success btn-sm" onclick="returnBook('${t.id}')"><span class="material-icons-round" style="font-size:16px">assignment_return</span> Return</button>` : ''}</td></tr>`).join('');
}

function issueBook() {
    const books = Store.get('books').filter(b => b.available > 0);
    const members = Store.get('members');
    if (!books.length || !members.length) { showToast('Need available books and members first!', 'error'); return; }
    const today = new Date().toISOString().slice(0, 10);
    const due = new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10);
    openModal('Issue Book', `<form id="issue-form"><div class="form-group"><label>Select Book</label><select class="form-control" name="bookId" required>${books.map(b => `<option value="${b.id}">${b.title} (${b.available} avail)</option>`).join('')}</select></div><div class="form-group"><label>Select Member</label><select class="form-control" name="memberId" required>${members.map(m => `<option value="${m.id}">${m.name}</option>`).join('')}</select></div><div class="form-group"><label>Issue Date</label><input class="form-control" name="issueDate" type="date" value="${today}" required></div><div class="form-group"><label>Due Date</label><input class="form-control" name="dueDate" type="date" value="${due}" required></div><div class="form-actions"><button type="button" class="btn btn-secondary" onclick="closeModal()">Cancel</button><button type="submit" class="btn btn-primary">Issue Book</button></div></form>`);
    document.getElementById('issue-form').onsubmit = e => {
        e.preventDefault();
        const fd = new FormData(e.target);
        const bk = Store.get('books'), mb = Store.get('members'), txns = Store.get('transactions');
        const book = bk.find(b => b.id === fd.get('bookId'));
        const member = mb.find(m => m.id === fd.get('memberId'));
        if (!book || !member || book.available < 1) { showToast('Cannot issue!', 'error'); return; }
        book.available--; book.issueCount = (book.issueCount || 0) + 1; member.booksIssued++;
        txns.push({ id: Store.genId(), bookId: book.id, memberId: member.id, bookTitle: book.title, memberName: member.name, issueDate: fd.get('issueDate'), dueDate: fd.get('dueDate'), returnDate: null, status: 'issued' });
        Store.set('books', bk); Store.set('members', mb); Store.set('transactions', txns);
        addActivity('issue', `<strong>${member.name}</strong> borrowed <strong>${book.title}</strong>`);
        closeModal(); showToast('Book issued successfully!'); refreshTransactions();
    };
}

function returnBook(id) {
    const txns = Store.get('transactions');
    const t = txns.find(x => x.id === id);
    if (!t) return;
    t.status = 'returned'; t.returnDate = new Date().toISOString().slice(0, 10);
    const books = Store.get('books'), members = Store.get('members');
    const book = books.find(b => b.id === t.bookId);
    const member = members.find(m => m.id === t.memberId);
    if (book) book.available++;
    if (member) member.booksIssued = Math.max(0, member.booksIssued - 1);
    Store.set('transactions', txns); Store.set('books', books); Store.set('members', members);
    addActivity('return', `<strong>${t.memberName}</strong> returned <strong>${t.bookTitle}</strong>`);
    showToast('Book returned!'); refreshTransactions();
}

function addActivity(type, text) {
    const activity = Store.get('activity');
    activity.unshift({ type, text, time: 'Just now' });
    Store.set('activity', activity.slice(0, 20));
}

// ===== Refresh Page =====
function refreshPage(page) {
    if (page === 'dashboard') refreshDashboard();
    else if (page === 'books') refreshBooks();
    else if (page === 'members') refreshMembers();
    else if (page === 'transactions') refreshTransactions();
}

// ===== Init =====
document.addEventListener('DOMContentLoaded', () => {
    initSampleData();
    updateDateTime(); setInterval(updateDateTime, 30000);
    // Nav
    document.querySelectorAll('.nav-item').forEach(n => n.addEventListener('click', e => { e.preventDefault(); navigateTo(n.dataset.page); }));
    // Sidebar toggle
    document.getElementById('menu-toggle').addEventListener('click', () => document.getElementById('sidebar').classList.toggle('open'));
    // Modal close
    document.getElementById('modal-close').addEventListener('click', closeModal);
    document.getElementById('modal-overlay').addEventListener('click', e => { if (e.target === e.currentTarget) closeModal(); });
    // Book buttons
    document.getElementById('add-book-btn').addEventListener('click', addBook);
    document.getElementById('add-first-book-btn').addEventListener('click', addBook);
    // Member buttons
    document.getElementById('add-member-btn').addEventListener('click', addMember);
    document.getElementById('add-first-member-btn').addEventListener('click', addMember);
    // Transaction buttons
    document.getElementById('issue-book-btn').addEventListener('click', issueBook);
    document.getElementById('issue-first-book-btn').addEventListener('click', issueBook);
    // Search & filters
    document.getElementById('book-search').addEventListener('input', e => refreshBooks(e.target.value, document.getElementById('genre-filter').value, document.getElementById('availability-filter').value));
    document.getElementById('genre-filter').addEventListener('change', e => refreshBooks(document.getElementById('book-search').value, e.target.value, document.getElementById('availability-filter').value));
    document.getElementById('availability-filter').addEventListener('change', e => refreshBooks(document.getElementById('book-search').value, document.getElementById('genre-filter').value, e.target.value));
    document.getElementById('member-search').addEventListener('input', e => refreshMembers(e.target.value));
    document.getElementById('transaction-search').addEventListener('input', e => refreshTransactions(e.target.value, document.getElementById('transaction-filter').value));
    document.getElementById('transaction-filter').addEventListener('change', e => refreshTransactions(document.getElementById('transaction-search').value, e.target.value));
    // Global search
    document.getElementById('global-search').addEventListener('input', e => {
        const q = e.target.value.toLowerCase();
        if (!q) return;
        const books = Store.get('books').filter(b => (b.title + b.author).toLowerCase().includes(q));
        if (books.length) { navigateTo('books'); document.getElementById('book-search').value = q; refreshBooks(q); }
    });
    // Notification badge
    document.getElementById('notification-btn').addEventListener('click', () => {
        const overdue = Store.get('transactions').filter(t => t.status === 'overdue');
        if (overdue.length) showToast(`${overdue.length} overdue book(s)!`, 'info');
        else showToast('No notifications', 'info');
        document.getElementById('notification-badge').style.display = 'none';
    });
    // Initial render
    refreshDashboard();
});
