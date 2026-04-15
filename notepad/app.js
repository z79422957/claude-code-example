// ── 数据层 ──────────────────────────────────────────
const STORAGE_KEY = 'notes';

function loadNotes() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch {
    return [];
  }
}

function saveNotes(notes) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
}

// ── 状态 ────────────────────────────────────────────
let notes = loadNotes();
let currentId = null;

// ── DOM 引用 ─────────────────────────────────────────
const noteList      = document.getElementById('noteList');
const editorEmpty   = document.getElementById('editorEmpty');
const editorContent = document.getElementById('editorContent');
const editorTitle   = document.getElementById('editorTitle');
const editorBody    = document.getElementById('editorBody');
const wordCount     = document.getElementById('wordCount');
const statusText    = document.getElementById('statusText');

// ── 渲染：左侧列表 ────────────────────────────────────
function renderList() {
  const sorted = [...notes].sort((a, b) => b.updatedAt - a.updatedAt);
  noteList.innerHTML = '';
  sorted.forEach(note => {
    const li = document.createElement('li');
    li.className = 'note-item' + (note.id === currentId ? ' active' : '');
    li.dataset.id = note.id;
    li.innerHTML = `
      <div class="note-item-title">${escapeHtml(note.title) || '无标题'}</div>
      <div class="note-item-meta">${formatDate(note.updatedAt)}</div>
    `;
    li.addEventListener('click', () => selectNote(note.id));
    noteList.appendChild(li);
  });
}

// ── 渲染：右侧编辑区 ──────────────────────────────────
function renderEditor() {
  const note = notes.find(n => n.id === currentId);
  if (!note) {
    editorEmpty.style.display = 'flex';
    editorContent.style.display = 'none';
    return;
  }
  editorEmpty.style.display = 'none';
  editorContent.style.display = 'flex';
  editorTitle.value = note.title;
  editorBody.value = note.content;
  updateWordCount(note.content);
}

// ── 工具函数 ──────────────────────────────────────────
function escapeHtml(str) {
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function formatDate(ts) {
  const d = new Date(ts);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function updateWordCount(text) {
  wordCount.textContent = text.length + ' 字';
}

// ── 操作：选中笔记 ────────────────────────────────────
function selectNote(id) {
  currentId = id;
  renderList();
  renderEditor();
}

// ── 操作：新建笔记 ────────────────────────────────────
function createNote() {
  const note = {
    id: String(Date.now()),
    title: '',
    content: '',
    updatedAt: Date.now()
  };
  notes.unshift(note);
  saveNotes(notes);
  selectNote(note.id);
  editorTitle.focus();
}

// ── 操作：删除笔记 ────────────────────────────────────
function deleteNote() {
  if (!currentId) return;
  notes = notes.filter(n => n.id !== currentId);
  saveNotes(notes);
  const sorted = [...notes].sort((a, b) => b.updatedAt - a.updatedAt);
  currentId = sorted.length > 0 ? sorted[0].id : null;
  renderList();
  renderEditor();
}

// ── 操作：自动保存 ────────────────────────────────────
function autoSave() {
  const note = notes.find(n => n.id === currentId);
  if (!note) return;
  note.title = editorTitle.value;
  note.content = editorBody.value;
  note.updatedAt = Date.now();
  saveNotes(notes);
  updateWordCount(note.content);
  renderList();
}

// ── 事件绑定 ──────────────────────────────────────────
document.getElementById('btnNew').addEventListener('click', createNote);
document.getElementById('btnDelete').addEventListener('click', deleteNote);
editorTitle.addEventListener('input', autoSave);
editorBody.addEventListener('input', autoSave);

// ── 初始化 ────────────────────────────────────────────
renderList();
renderEditor();
