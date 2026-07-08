import { useState, useEffect } from 'react';
import api from '../api/axios';
import { Sparkles, Trash2, Plus, Clock, X, Layout, AlertCircle, Filter } from 'lucide-react';

function Dashboard() {
  // --- State Matrix ---
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState('MEDIUM');
  const [dueDate, setDueDate] = useState(''); // Added missing due date field
  const [error, setError] = useState('');
  const [isSubmitLoading, setIsSubmitLoading] = useState(false);

  // --- Filtering State Matrix ---
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [priorityFilter, setPriorityFilter] = useState('ALL');

  // --- UI Inspection Focus State ---
  const [selectedTask, setSelectedTask] = useState(null);

  // --- AI Suggestion State Matrix ---
  const [activeAiSuggestion, setActiveAiSuggestion] = useState(null);
  const [isAiLoading, setIsAiLoading] = useState(false);

  useEffect(() => {
    fetchTasks();
  }, []);

  const fetchTasks = async () => {
    try {
      const response = await api.get('/tasks');
      setTasks(Array.isArray(response.data) ? response.data : response.data.content || []);
    } catch (err) {
      console.error('Error fetching tasks:', err);
      setError('Failed to pull down your task pipeline matrix.');
    }
  };

  // --- Action: Create Task ---
  const handleCreateTask = async (e) => {
    e.preventDefault();
    setError('');
    setIsSubmitLoading(true);

    try {
      const response = await api.post('/tasks', {
        title,
        description,
        priority,
        dueDate, // Passed to backend REST endpoint
        status: 'TODO'
      });
      setTasks([response.data, ...tasks]);
      setTitle('');
      setDescription('');
      setPriority('MEDIUM');
      setDueDate('');
    } catch (err) {
      console.error('Error creating task:', err);
      setError('Failed to deploy new task objective.');
    } finally {
      setIsSubmitLoading(false);
    }
  };

  const handleStatusChange = async (id, newStatus) => {
    try {
      const targetTask = tasks.find(t => t.id === id);
      if (!targetTask) return;

      const updatedPayload = { ...targetTask, status: newStatus };
      const response = await api.put(`/tasks/${id}`, updatedPayload);
      setTasks(tasks.map(task => task.id === id ? response.data : task));

      if (selectedTask && selectedTask.id === id) {
        setSelectedTask(response.data);
      }
    } catch (err) {
      console.error('Failed to update task status:', err);
      setError('Failed to transition task status state.');
    }
  };

  const handleDeleteTask = async (id) => {
    try {
      await api.delete(`/tasks/${id}`);
      setTasks(tasks.filter(task => task.id !== id));
      if (selectedTask && selectedTask.id === id) {
        setSelectedTask(null);
      }
    } catch (err) {
      console.error('Error deleting task:', err);
      setError('Failed to remove targeted objective.');
    }
  };

  // --- Action: AI Suggestion on Creation Form (Accept/Edit Before Saving) ---
  const handleAiSuggestOnForm = async () => {
    if (!title.trim()) {
      setError('Please provide a rough task title first before invoking AI Suggest.');
      return;
    }
    setError('');
    setIsAiLoading(true);

    try {
      const response = await api.post('/tasks/ai-suggest', { title, priority });

      if (response.data) {
        // Automatically inject directly into form inputs for editing before final save!
        setDescription(String(response.data.suggestedDescription || ''));
        setPriority(String(response.data.suggestedPriority || 'MEDIUM'));
        setActiveAiSuggestion(response.data); // Keep tracking to show notice
      }
    } catch (err) {
      console.error('AI Processing failure:', err);
      setError('AI Engine failed to optimize this objective context.');
    } finally {
      setIsAiLoading(false);
    }
  };

  // --- Client-Side In-Memory Filter Engine ---
  const filteredTasks = tasks.filter(task => {
    const matchesStatus = statusFilter === 'ALL' || task.status === statusFilter;
    const matchesPriority = priorityFilter === 'ALL' || task.priority === priorityFilter;
    return matchesStatus && matchesPriority;
  });

  const getPriorityBadge = (p) => {
    switch (String(p || '').toUpperCase()) {
      case 'HIGH': return 'bg-rose-500/10 text-rose-400 border-rose-500/20';
      case 'MEDIUM': return 'bg-amber-500/10 text-amber-400 border-amber-500/20';
      default: return 'bg-teal-500/10 text-teal-400 border-teal-500/20';
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'DONE': return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
      case 'IN_PROGRESS': return 'bg-sky-500/10 text-sky-400 border-sky-500/20';
      default: return 'bg-slate-500/10 text-slate-400 border-slate-800';
    }
  };

  return (
    <div className="flex-1 max-w-7xl w-full mx-auto p-6 grid grid-cols-1 lg:grid-cols-3 gap-8 bg-slate-950">

      {/* LEFT COLUMN: Create Task Panel Form */}
      <div className="lg:col-span-1">
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 sticky top-24 shadow-xl">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <Plus className="h-5 w-5 text-teal-400" /> New Objective
            </h2>
            <button
              type="button"
              onClick={handleAiSuggestOnForm}
              disabled={isAiLoading}
              className="flex items-center gap-1 text-xs font-semibold text-teal-400 hover:text-teal-300 disabled:opacity-40 cursor-pointer bg-teal-500/5 border border-teal-500/20 px-2.5 py-1 rounded-lg transition-all"
            >
              <Sparkles className={`h-3 w-3 ${isAiLoading ? 'animate-spin' : ''}`} />
              AI Suggest
            </button>
          </div>

          {error && (
            <div className="mb-4 p-3 rounded-xl border border-rose-500/20 bg-rose-500/10 text-rose-400 text-xs font-medium">
              ✕ {error}
            </div>
          )}

          <form onSubmit={handleCreateTask} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">Task Title (Rough)</label>
              <input
                type="text" required value={title} onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., fix login bug"
                className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-slate-100 placeholder-slate-600 focus:outline-none focus:border-teal-500 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">Description Context (Auto-Fillable)</label>
              <textarea
                rows="4" value={description} onChange={(e) => setDescription(e.target.value)}
                placeholder="AI generation details populate here for you to edit..."
                className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-slate-100 placeholder-slate-600 focus:outline-none focus:border-teal-500 text-sm resize-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">Priority Matrix</label>
                <select
                  value={priority} onChange={(e) => setPriority(e.target.value)}
                  className="w-full px-3 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-slate-100 focus:outline-none focus:border-teal-500 text-xs cursor-pointer"
                >
                  <option value="LOW">LOW</option>
                  <option value="MEDIUM">MEDIUM</option>
                  <option value="HIGH">HIGH</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">Due Date</label>
                <input
                  type="date" required value={dueDate} onChange={(e) => setDueDate(e.target.value)}
                  className="w-full px-3 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-slate-100 focus:outline-none focus:border-teal-500 text-xs cursor-pointer text-slate-300"
                />
              </div>
            </div>

            <button
              type="submit" disabled={isSubmitLoading}
              className="w-full py-2.5 px-4 rounded-xl font-semibold text-sm bg-teal-500 hover:bg-teal-400 text-slate-950 transition-all active:scale-[0.98] flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-teal-500/10"
            >
              {isSubmitLoading ? 'Deploying...' : 'Add Objective'}
            </button>
          </form>
        </div>
      </div>

      {/* RIGHT COLUMN: Interactive Tasks Matrix Display Area */}
      <div className="lg:col-span-2 space-y-6">

        {/* Core Filter Utilities Layout Block */}
        <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-white font-bold text-sm">
            <Filter className="h-4 w-4 text-teal-400" /> Filter Pipeline:
          </div>
          <div className="flex gap-4">
            <div>
              <select
                value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}
                className="px-3 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-300 outline-none focus:border-teal-500"
              >
                <option value="ALL">All Statuses</option>
                <option value="TODO">To Do</option>
                <option value="IN_PROGRESS">In Progress</option>
                <option value="DONE">Done</option>
              </select>
            </div>
            <div>
              <select
                value={priorityFilter} onChange={(e) => setPriorityFilter(e.target.value)}
                className="px-3 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-300 outline-none focus:border-teal-500"
              >
                <option value="ALL">All Priorities</option>
                <option value="LOW">Low</option>
                <option value="MEDIUM">Medium</option>
                <option value="HIGH">High</option>
              </select>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-black text-white tracking-tight">Your Pipeline Matrix</h2>
          <span className="text-xs px-2.5 py-1 rounded-full border border-slate-800 bg-slate-900 text-slate-400 font-mono">
            Showing: {filteredTasks.length} / {tasks.length}
          </span>
        </div>

        {filteredTasks.length === 0 ? (
          <div className="border border-dashed border-slate-800 bg-slate-900/20 rounded-2xl p-12 text-center">
            <Clock className="h-10 w-10 text-slate-600 mx-auto mb-3" />
            <p className="text-slate-400 text-sm">No active objectives match your selected filters.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4">
            {filteredTasks.map((task) => (
              <div
                key={task.id}
                onClick={() => setSelectedTask(task)}
                className="bg-slate-900 border border-slate-800 hover:border-slate-700/80 rounded-xl p-5 transition-all duration-200 flex flex-col justify-between gap-4 group shadow-md cursor-pointer hover:translate-y-[-1px]"
              >
                <div>
                  <div className="flex items-start justify-between gap-4 mb-2">
                    <h3 className="font-bold text-white text-lg tracking-tight group-hover:text-teal-400 transition-colors">
                      {task.title}
                    </h3>

                    <div className="flex items-center gap-2 shrink-0" onClick={(e) => e.stopPropagation()}>
                      {task.dueDate && (
                        <span className="text-[10px] text-slate-500 font-mono border border-slate-800 bg-slate-950 px-2 py-0.5 rounded-md">
                          Due: {task.dueDate}
                        </span>
                      )}
                      <span className={`text-[10px] font-bold uppercase tracking-widest border px-2 py-0.5 rounded-md ${getPriorityBadge(task.priority)}`}>
                        {task.priority}
                      </span>

                      <select
                        value={task.status || 'TODO'}
                        onChange={(e) => handleStatusChange(task.id, e.target.value)}
                        className={`text-[10px] font-bold uppercase tracking-widest border px-2 py-0.5 rounded-md bg-slate-900 focus:outline-none focus:ring-2 cursor-pointer transition-all ${getStatusBadge(task.status)}`}
                      >
                        <option value="TODO">TODO</option>
                        <option value="IN_PROGRESS">IN PROGRESS</option>
                        <option value="DONE">DONE</option>
                      </select>
                    </div>
                  </div>
                  <p className="text-sm text-slate-400 line-clamp-3 whitespace-pre-wrap leading-relaxed">
                    {task.description || "No execution summary context provided."}
                  </p>
                </div>

                <div className="flex items-center justify-end border-t border-slate-800/60 pt-3 mt-1" onClick={(e) => e.stopPropagation()}>
                  <button
                    onClick={() => handleDeleteTask(task.id)}
                    className="text-slate-500 hover:text-rose-400 p-1.5 rounded-lg border border-transparent hover:border-rose-500/10 hover:bg-rose-500/5 transition-all cursor-pointer"
                    title="Purge Task"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* INTERACTIVE COMPONENT A: TASK DETAIL INSPECTION MODAL */}
        {selectedTask && (
          <div
            className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200"
            onClick={() => setSelectedTask(null)}
          >
            <div
              className="bg-slate-900 border border-slate-800 max-w-2xl w-full rounded-2xl p-6 shadow-2xl space-y-6 relative animate-in zoom-in-95 duration-200"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-4 border-b border-slate-800 pb-4">
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className={`text-[10px] font-bold uppercase tracking-widest border px-2 py-0.5 rounded-md ${getPriorityBadge(selectedTask.priority)}`}>
                      {selectedTask.priority} Priority
                    </span>
                    <span className={`text-[10px] font-bold uppercase tracking-widest border px-2 py-0.5 rounded-md ${getStatusBadge(selectedTask.status)}`}>
                      Status: {selectedTask.status || 'TODO'}
                    </span>
                    {selectedTask.dueDate && (
                      <span className="text-[10px] font-mono text-slate-400 border border-slate-800 bg-slate-950 px-2 py-0.5 rounded-md">
                        Target Deadline: {selectedTask.dueDate}
                      </span>
                    )}
                  </div>
                  <h3 className="text-2xl font-bold text-white tracking-tight">{selectedTask.title}</h3>
                </div>
                <button
                  onClick={() => setSelectedTask(null)}
                  className="text-slate-500 hover:text-white border border-slate-800 bg-slate-950 p-2 rounded-xl transition-all cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="space-y-2">
                <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                  <Layout className="h-3.5 w-3.5" /> Core Objective Blueprint
                </h4>
                <p className="text-slate-300 text-sm leading-relaxed bg-slate-950 p-4 rounded-xl border border-slate-800/60 max-h-60 overflow-y-auto whitespace-pre-wrap">
                  {selectedTask.description || "No execution summary context provided for this objective."}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* INTERACTIVE COMPONENT B: AI BREAKDOWN NOTICE PANEL */}
        {activeAiSuggestion && typeof activeAiSuggestion === 'object' && (
          <div className="bg-gradient-to-br from-slate-900 to-slate-950 border border-teal-500/30 rounded-2xl p-4 shadow-2xl relative overflow-hidden animate-in fade-in duration-300">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2 mb-2">
              <h3 className="font-bold text-white text-xs uppercase tracking-wider flex items-center gap-2">
                <Sparkles className="h-3.5 w-3.5 text-teal-400" /> Copilot Draft Synced
              </h3>
              <button
                onClick={() => setActiveAiSuggestion(null)}
                className="text-slate-400 hover:text-white text-[10px] border border-slate-800 bg-slate-950 px-2 py-0.5 rounded cursor-pointer"
              >
                Dismiss Notice
              </button>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              The AI generation details have been loaded directly into the creation fields. You can freely edit the text or modify parameters before saving the record to the workspace.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

export default Dashboard;