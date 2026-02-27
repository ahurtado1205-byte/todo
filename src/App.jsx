import { useState } from 'react';
import {
  Clock, Bed, Star, AlertCircle, Wrench, FileText,
  CheckCircle2, AlertTriangle, Calendar as CalendarIcon,
  Plus, Send, Edit3, Trash2, X, ChevronRight, ChevronLeft,
  History, List, FastForward, User, Settings, Search, LogOut
} from 'lucide-react';
import './index.css';

const DEFAULT_CATEGORIES = {
  HOY: { icon: Clock, color: 'text-blue-600', bg: 'bg-blue-100', label: 'General' },
  HABITACIONES: { icon: Bed, color: 'text-indigo-600', bg: 'bg-indigo-100', label: 'Habitaciones' },
  EXPERIENCIA: { icon: Star, color: 'text-amber-600', bg: 'bg-amber-100', label: 'Experiencia' },
  SEGUIMIENTO: { icon: AlertCircle, color: 'text-rose-600', bg: 'bg-rose-100', label: 'Seguimiento' },
  MANTENIMIENTO: { icon: Wrench, color: 'text-slate-600', bg: 'bg-slate-100', label: 'Mantenimiento' },
  ADMINISTRACION: { icon: FileText, color: 'text-emerald-600', bg: 'bg-emerald-100', label: 'Admin/Caja' },
};

const STATUS_ORDER = ['pending', 'warning', 'done'];
const getNextStatus = (current) => STATUS_ORDER[(STATUS_ORDER.indexOf(current) + 1) % STATUS_ORDER.length];

// Fechas helper
const today = new Date();
const formatDateStr = (d) => {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};
const todayStr = formatDateStr(today);
const tomorrow = new Date(today); tomorrow.setDate(tomorrow.getDate() + 1);
const tomorrowStr = formatDateStr(tomorrow);
const yesterday = new Date(today); yesterday.setDate(yesterday.getDate() - 1);
const yesterdayStr = formatDateStr(yesterday);

const nextWeek = new Date(today); nextWeek.setDate(nextWeek.getDate() + 7);
const nextWeekStr = formatDateStr(nextWeek);
const nextMonth = new Date(today); nextMonth.setMonth(nextMonth.getMonth() + 1);
const nextMonthStr = formatDateStr(nextMonth);

const formatDisplayDate = (dateStr) => {
  const [y, m, d] = dateStr.split('-');
  const dateObj = new Date(y, m - 1, d);
  const days = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
  return `${days[dateObj.getDay()]} ${d}-${m}-${y}`;
};

const initialTasks = [
  { id: 1, date: todayStr, time: '14:00', category: 'HOY', room: '302', text: 'Late checkout autorizado', status: 'done', name: 'Sr. Gómez' },
  { id: 2, date: todayStr, time: '16:30', category: 'HOY', room: '105', text: 'Llega transfer hacia aeropuerto', status: 'pending', name: 'Flia. Martínez' },
  { id: 3, date: todayStr, time: '', category: 'HABITACIONES', room: '201', text: 'PIDEN CAMBIO A CAMA MATRIMONIAL', status: 'pending', name: '' },
  { id: 4, date: todayStr, time: '', category: 'HABITACIONES', room: '405', text: 'Dejó la llave adentro', status: 'done', name: '' },
  { id: 5, date: todayStr, time: '18:00', category: 'EXPERIENCIA', room: '310', text: 'Cumpleaños, subir espumante', status: 'warning', name: 'María' },
  { id: 6, date: tomorrowStr, time: '10:00', category: 'ADMINISTRACION', room: '408', text: 'Cobrar saldo restante al check-out', status: 'pending', name: '' },
  { id: 7, date: yesterdayStr, time: '', category: 'MANTENIMIENTO', room: '502', text: 'A/A goteaba (Solucionado)', status: 'done', name: '' },
  { id: 8, date: nextWeekStr, time: '12:00', category: 'HOY', room: '', text: 'Grupo grande de 15 pax (Preparar llaves)', status: 'pending', name: 'Agencia' },
  { id: 9, date: nextMonthStr, time: '09:00', category: 'MANTENIMIENTO', room: 'Piso 4', text: 'Fumigación programada', status: 'warning', name: '' },
];

const StatusIcon = ({ status, onClick }) => {
  const props = { size: 22, className: `icon-status icon-${status}`, onClick, title: "Cambiar estado" };
  if (status === 'done') return <CheckCircle2 {...props} />;
  if (status === 'warning') return <AlertTriangle {...props} />;
  return <AlertCircle {...props} />;
};

function TaskRow({ item, categories, onEdit, onToggleStatus, onPostpone, onDelete, isSearchGlobal }) {
  const CatIcon = categories[item.category]?.icon || AlertCircle;
  const isOld = item.date < todayStr || item.status === 'done';

  return (
    <div className={`task-row status-${item.status}`}>
      <div className="task-status-col">
        <StatusIcon status={item.status} onClick={() => onToggleStatus(item.id)} />
      </div>

      <div className="task-content-col" onClick={() => onEdit(item)}>
        <div className="task-meta">
          {isSearchGlobal && isOld && <span className="tag-old">HISTORIAL/RESUELTO</span>}
          <span className={`tag-category ${categories[item.category]?.color || ''} ${categories[item.category]?.bg || ''}`}>
            <CatIcon size={12} className="mr-1" style={{ display: 'inline-block', marginRight: '4px' }} />
            {categories[item.category]?.label || item.category}
          </span>
          {item.time && <span className="tag-time">🕒 {item.time}</span>}
          {item.room && <span className="tag-room">HAB {item.room}</span>}
          {item.name && <span className="tag-name">👤 {item.name}</span>}
        </div>
        <div className={`task-text-display ${item.status === 'done' ? 'text-done' : ''}`}>
          {item.text}
        </div>
      </div>

      <div className="task-actions-col">
        <button className="action-btn text-blue-600" onClick={(e) => { e.stopPropagation(); onEdit(item); }} title="Editar">
          <Edit3 size={16} />
        </button>
        <button className="action-btn text-amber-600" onClick={(e) => { e.stopPropagation(); onPostpone(item.id); }} title="Postergar para mañana">
          <FastForward size={16} />
        </button>
        <button className="action-btn text-rose-600" onClick={(e) => { e.stopPropagation(); onDelete(item.id); }} title="Eliminar">
          <Trash2 size={16} />
        </button>
      </div>
    </div>
  );
}

function EditModal({ task, categories, onClose, onSave, onDelete }) {
  const [formData, setFormData] = useState({ ...task });

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });
  const handleSave = () => onSave(formData);

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <div className="modal-header">
          <h2>Editar Novedad</h2>
          <button onClick={onClose} className="modal-close"><X size={20} /></button>
        </div>
        <div className="modal-body">
          <div className="form-group full-width">
            <label>Novedad / Descripción</label>
            <textarea name="text" value={formData.text} onChange={handleChange} rows="3" />
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Fecha</label>
              <input type="date" name="date" value={formData.date} onChange={handleChange} />
            </div>
            <div className="form-group">
              <label>Horario (opcional)</label>
              <input type="time" name="time" value={formData.time} onChange={handleChange} />
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Habitación</label>
              <input type="text" name="room" value={formData.room} onChange={handleChange} placeholder="Ej: 302" />
            </div>
            <div className="form-group">
              <label>Huésped / PAX</label>
              <input type="text" name="name" value={formData.name} onChange={handleChange} placeholder="Ej: Sr. Gómez" />
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Categoría</label>
              <select name="category" value={formData.category} onChange={handleChange}>
                {Object.keys(categories).map(cat => <option key={cat} value={cat}>{categories[cat].label}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>Estado</label>
              <select name="status" value={formData.status} onChange={handleChange}>
                <option value="pending">Pendiente (Rojo)</option>
                <option value="warning">Seguimiento (Amarillo)</option>
                <option value="done">Hecho (Verde)</option>
              </select>
            </div>
          </div>
        </div>
        <div className="modal-footer">
          <button className="del-btn" onClick={() => onDelete(task.id)}><Trash2 size={16} /> Borrar</button>
          <div className="footer-right">
            <button className="btn-secondary" onClick={onClose}>Cancelar</button>
            <button className="btn-primary" onClick={handleSave}>Guardar</button>
          </div>
        </div>
      </div>
    </div>
  );
}

function CalendarView({ tasks, onEditTask }) {
  const [currentDate, setCurrentDate] = useState(new Date(today.getFullYear(), today.getMonth(), 1));

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const handlePrevMonth = () => setCurrentDate(new Date(year, month - 1, 1));
  const handleNextMonth = () => setCurrentDate(new Date(year, month + 1, 1));
  const handleToday = () => setCurrentDate(new Date(today.getFullYear(), today.getMonth(), 1));

  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDay = new Date(year, month, 1).getDay(); // 0 is Sunday

  const monthName = currentDate.toLocaleString('es-ES', { month: 'long', year: 'numeric' });

  const days = Array.from({ length: daysInMonth }, (_, i) => {
    const d = i + 1;
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    return { day: d, dateStr, tasks: tasks.filter(t => t.date === dateStr) };
  });

  return (
    <div className="calendar-wrapper">
      <div className="calendar-nav">
        <button className="cal-nav-btn" onClick={handlePrevMonth}><ChevronLeft size={20} /></button>
        <div className="cal-nav-center">
          <h3>{monthName.charAt(0).toUpperCase() + monthName.slice(1)}</h3>
          {(year !== today.getFullYear() || month !== today.getMonth()) && (
            <button className="cal-today-btn" onClick={handleToday}>Ir a mes actual</button>
          )}
        </div>
        <button className="cal-nav-btn" onClick={handleNextMonth}><ChevronRight size={20} /></button>
      </div>

      <div className="calendar-grid">
        {['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'].map(d => <div key={d} className="cal-header">{d}</div>)}
        {Array.from({ length: firstDay }).map((_, i) => <div key={`empty-${i}`} className="cal-cell empty"></div>)}
        {days.map(d => (
          <div key={d.day} className={`cal-cell ${d.dateStr === todayStr ? 'cal-today' : ''}`}>
            <div className="cal-day-num">{d.day}</div>
            <div className="cal-tasks-mini">
              {d.tasks.map(t => (
                <div key={t.id} onClick={() => onEditTask(t)} className={`cal-task-pill status-${t.status}`} title={t.text}>
                  {t.room ? `${t.room}-` : ''}{t.time ? `${t.time} ` : ''}{t.text.substring(0, 18)}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function App() {
  const [tasks, setTasks] = useState(initialTasks);
  const [view, setView] = useState('timeline'); // timeline, calendar, history, settings
  const [editingTask, setEditingTask] = useState(null);
  const [currentUser, setCurrentUser] = useState({ name: 'Admin Demo', role: 'admin' }); // admin, recepcion
  const [categories, setCategories] = useState(DEFAULT_CATEGORIES);
  const [collapsedDates, setCollapsedDates] = useState({});
  const [searchTerm, setSearchTerm] = useState('');

  // Derivados simples
  const activeTasks = tasks.filter(t => t.status !== 'done' && t.date >= todayStr);
  const urgentTasks = activeTasks.filter(t => t.date === todayStr && (t.status === 'warning' || t.time !== ''));
  const historyTasks = tasks.filter(t => t.status === 'done' || t.date < todayStr);

  const viewTasks = searchTerm
    ? tasks.filter(t => t.text.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (t.room && t.room.includes(searchTerm)) ||
      (t.name && t.name.toLowerCase().includes(searchTerm.toLowerCase())))
    : (view === 'timeline' ? activeTasks : (view === 'history' ? historyTasks : tasks));

  const groupedTasks = viewTasks.reduce((acc, task) => {
    if (!acc[task.date]) acc[task.date] = [];
    acc[task.date].push(task);
    return acc;
  }, {});

  // Ordenar fechas
  const sortedDates = Object.keys(groupedTasks).sort();
  if (view === 'history') sortedDates.reverse(); // Historial mas reciente primero

  const getDateHeader = (dateStr) => {
    const formattedDate = formatDisplayDate(dateStr);
    if (dateStr === todayStr) return "HOY - " + formattedDate;
    if (dateStr === tomorrowStr) return "MAÑANA - " + formattedDate;
    if (dateStr === yesterdayStr) return "AYER - " + formattedDate;
    return formattedDate;
  };

  const saveTask = (updatedTask) => {
    setTasks(prev => {
      const exists = prev.some(t => t.id === updatedTask.id);
      if (exists) {
        return prev.map(t => t.id === updatedTask.id ? updatedTask : t);
      } else {
        return [...prev, updatedTask];
      }
    });
    setEditingTask(null);
    alert('✅ ¡Ticket creado/guardado exitosamente!');
  };

  const toggleStatus = (id) => {
    setTasks(prev => prev.map(t => t.id === id ? { ...t, status: getNextStatus(t.status) } : t));
  };

  const postponeTask = (id) => {
    setTasks(prev => prev.map(t => {
      if (t.id !== id) return t;
      const currentD = new Date(t.date + 'T12:00:00'); // hack timezone
      currentD.setDate(currentD.getDate() + 1);
      return { ...t, date: formatDateStr(currentD) };
    }));
  };

  const deleteTask = (id) => {
    const confirmText = window.prompt('Para ELIMINAR definitivamente, escribe la palabra: BORRAR');
    if (confirmText === 'BORRAR') {
      setTasks(prev => prev.filter(t => t.id !== id));
      setEditingTask(null);
    } else if (confirmText !== null) {
      alert('Palabra incorrecta. No se eliminó el ticket.');
    }
  };

  const handleBackup = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(tasks));
    const anchor = document.createElement('a');
    anchor.setAttribute("href", dataStr);
    anchor.setAttribute("download", `hotel_backup_${todayStr}.json`);
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
  };

  const generateHandover = () => {
    let text = `*CAMBIO DE TURNO - RECEPCIÓN*\nFecha: ${todayStr}\n\n`;
    if (urgentTasks.length > 0) text += `🚨 *URGENTE HOY:*\n${urgentTasks.map(t => `- Hab ${t.room}: ${t.text}`).join('\n')}\n\n`;
    const todayTasks = activeTasks.filter(t => t.date === todayStr);
    text += `📅 *RESTO DEL DÍA:*\n${todayTasks.length ? todayTasks.map(t => `- ${t.text}`).join('\n') : 'Sin novedades.'}\n`;

    if (navigator.clipboard) {
      navigator.clipboard.writeText(text).then(() => alert('Resumen copiado al portapapeles. ¡Pégalo en WhatsApp!'));
    } else {
      alert('Resumen generado:\n\n' + text);
    }
  };

  const renameCategory = () => {
    const newName = window.prompt("Escribe el nombre interno del tag antiguo y seguido por el nuevo nombre, ejemplo: 'HOY=Recepción General'. (Mocked)");
    if (newName) alert("Funcionalidad para editar colores y títulos configurada para próxima conexión con base de datos real.");
  }


  const addNewTicket = () => {
    setEditingTask({ id: Date.now(), date: todayStr, time: '', category: 'HOY', room: '', text: '', status: 'pending', name: '' });
  };

  return (
    <div className="app-container">
      {/* URGENT BAR */}
      {urgentTasks.length > 0 && view !== 'history' && (
        <div className="urgent-banner">
          <div className="urgent-header">
            <AlertTriangle size={20} />
            <strong>¡ATENCIÓN! ({urgentTasks.length}) novedades prioritarias para HOY:</strong>
          </div>
          <div className="urgent-items">
            {urgentTasks.slice(0, 3).map(ur => (
              <span key={ur.id} className="urgent-pill" onClick={() => setEditingTask(ur)}>
                {ur.time && `🕒 ${ur.time} - `} {ur.room && `HAB ${ur.room}:`} {ur.text.substring(0, 30)}
              </span>
            ))}
            {urgentTasks.length > 3 && <span className="urgent-pill">...y {urgentTasks.length - 3} más</span>}
          </div>
        </div>
      )}

      <header className="app-header">
        <div className="header-left">
          <h1>Recepción <span className="accent">Operaciones</span></h1>
          <div className="user-profile">
            <User size={14} />
            <span className="user-name">{currentUser.name}</span>
            <span className="user-role badge-role">{currentUser.role === 'admin' ? 'Admin' : 'Recepción'}</span>
          </div>
        </div>

        <div className="view-tabs">
          <button className={`tab-btn ${view === 'timeline' ? 'active' : ''}`} onClick={() => setView('timeline')}>
            <List size={16} /> <span className="tab-label">Activas</span>
          </button>
          <button className={`tab-btn ${view === 'calendar' ? 'active' : ''}`} onClick={() => setView('calendar')}>
            <CalendarIcon size={16} /> <span className="tab-label">Calendario</span>
          </button>
          <button className={`tab-btn ${view === 'history' ? 'active' : ''}`} onClick={() => setView('history')}>
            <History size={16} /> <span className="tab-label">Historial</span>
          </button>
          {currentUser.role === 'admin' && (
            <button className={`tab-btn ${view === 'settings' ? 'active' : ''}`} onClick={() => setView('settings')}>
              <Settings size={16} /> <span className="tab-label">Ajustes</span>
            </button>
          )}
        </div>

        <div className="header-actions">
          {(view === 'timeline' || view === 'history') && (
            <div className="search-box">
              <Search size={14} className="search-icon" />
              <input
                type="text"
                placeholder="Buscar hab, pax, texto..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          )}
          <button className="primary-btn pulse" onClick={addNewTicket}>
            <Plus size={16} /> Nuevo Ticket
          </button>
        </div>
      </header>

      <main className="main-content">
        {view === 'settings' ? (
          <div className="settings-panel">
            <h2>Configuración Avanzada (Admin)</h2>
            <div className="settings-card">
              <h3>Usuarios y Permisos</h3>
              <p className="setting-desc">Simulador: Cambia el rol para probar los permisos.</p>
              <div className="role-selector">
                <button
                  className={`btn-secondary ${currentUser.role === 'admin' ? 'active-role' : ''}`}
                  onClick={() => setCurrentUser({ name: 'Admin Demo', role: 'admin' })}
                >Rol: Administrador</button>
                <button
                  className={`btn-secondary ${currentUser.role === 'recepcion' ? 'active-role' : ''}`}
                  onClick={() => setCurrentUser({ name: 'Recepcionista 1', role: 'recepcion' })}
                >Rol: Recepcionista</button>
              </div>
            </div>

            <div className="settings-card">
              <h3>Copias de Seguridad</h3>
              <p className="setting-desc">Descarga toda la base de datos de tickets en tu PC temporalmente.</p>
              <button className="btn-secondary" onClick={handleBackup}><History size={14} className="mr-1" /> Descargar Backup JSON</button>
            </div>

            <div className="settings-card">
              <h3>Exportación y Cambio de Turno</h3>
              <p className="setting-desc">Generar texto para enviar por WhatsApp al turno entrante.</p>
              <button className="btn-primary" onClick={generateHandover}><Send size={14} className="mr-1" /> Copiar Resumen (Cambio Turno)</button>
            </div>

            <div className="settings-card shadow-op">
              <h3>Conexión a Modelo IA</h3>
              <p className="setting-desc">Configura el endpoint para procesar los textos copiados y pasarlos a formato Ticket automáticamente.</p>
              <div className="form-group">
                <input type="text" placeholder="API Key Válida" disabled value="••••••••••••••••••••••••" />
                <span className="badge-role done">Conectado (Mock)</span>
              </div>
            </div>

            <div className="settings-card shadow-op">
              <h3>Categorías y Zonas</h3>
              <p className="setting-desc">Edita los colores y nombres de los tags operativos.</p>
              <button className="btn-secondary" onClick={renameCategory}>Personalizar Categorías</button>
            </div>
          </div>
        ) : view === 'calendar' ? (
          <CalendarView tasks={tasks} onEditTask={setEditingTask} />
        ) : (
          <div className="timeline-container">
            {sortedDates.length === 0 ? (
              <div className="empty-state">
                <CheckCircle2 size={48} color="#10b981" />
                <p>{view === 'history' ? 'No hay historial aún.' : 'Todo al día. No hay tareas pendientes.'}</p>
              </div>
            ) : (
              sortedDates.map((dateStr) => {
                const isCollapsed = collapsedDates[dateStr];
                return (
                  <div key={dateStr} className="date-section">
                    <div className="date-header" onClick={() => setCollapsedDates(prev => ({ ...prev, [dateStr]: !isCollapsed }))} style={{ cursor: 'pointer' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        {isCollapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} style={{ transform: 'rotate(-90deg)' }} />}
                        <h2>{getDateHeader(dateStr)}</h2>
                      </div>
                      <span className="badge">{groupedTasks[dateStr].length}</span>
                    </div>
                    {!isCollapsed && (
                      <div className="tasks-container">
                        {groupedTasks[dateStr].map(task => (
                          <TaskRow
                            key={task.id}
                            item={task}
                            categories={categories}
                            isSearchGlobal={!!searchTerm}
                            onEdit={setEditingTask}
                            onToggleStatus={toggleStatus}
                            onPostpone={postponeTask}
                            onDelete={deleteTask}
                          />
                        ))}
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        )}
      </main>

      {editingTask && (
        <EditModal
          task={editingTask}
          categories={categories}
          onClose={() => setEditingTask(null)}
          onSave={saveTask}
          onDelete={deleteTask}
        />
      )}
    </div>
  );
}

export default App;
