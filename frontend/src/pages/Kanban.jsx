import React, { useState, useEffect } from 'react';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import { Briefcase, MapPin, Calendar, ExternalLink, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import API from '../services/api';
import { useToast } from '../context/ToastContext';

const KANBAN_COLUMNS = [
  { id: 'Saved', title: 'Saved' },
  { id: 'Applied', title: 'Applied' },
  { id: 'Online Assessment', title: 'Assessment' },
  { id: 'Technical Interview', title: 'Technical Interview' },
  { id: 'HR Interview', title: 'HR Interview' },
  { id: 'Offer', title: 'Offer' },
  { id: 'Rejected', title: 'Rejected' },
];

const Kanban = () => {
  const { showToast } = useToast();
  const [columns, setColumns] = useState({});
  const [loading, setLoading] = useState(true);

  const fetchApplications = async () => {
    setLoading(true);
    try {
      // Get all applications without pagination limit for Kanban
      const res = await API.get('/applications?limit=200');
      if (res.data.success) {
        const apps = res.data.data;
        
        // Group applications by status columns
        const grouped = KANBAN_COLUMNS.reduce((acc, col) => {
          acc[col.id] = apps.filter((app) => app.status === col.id);
          return acc;
        }, {});
        
        setColumns(grouped);
      }
    } catch (error) {
      showToast('Failed to load Kanban pipeline', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplications();
  }, []);

  const onDragEnd = async (result) => {
    const { source, destination, draggableId } = result;

    // Dropped outside a valid column
    if (!destination) return;

    // Dropped in the same position
    if (source.droppableId === destination.droppableId && source.index === destination.index) {
      return;
    }

    const sourceColId = source.droppableId;
    const destColId = destination.droppableId;
    
    // Get moving item
    const sourceItems = [...columns[sourceColId]];
    const destItems = sourceColId === destColId ? sourceItems : [...columns[destColId]];
    const [movedItem] = sourceItems.splice(source.index, 1);
    
    // Update local item status
    const updatedItem = { ...movedItem, status: destColId };
    
    if (sourceColId === destColId) {
      sourceItems.splice(destination.index, 0, updatedItem);
      setColumns({
        ...columns,
        [sourceColId]: sourceItems,
      });
    } else {
      destItems.splice(destination.index, 0, updatedItem);
      setColumns({
        ...columns,
        [sourceColId]: sourceItems,
        [destColId]: destItems,
      });
    }

    // Call API in background to save status change
    try {
      const res = await API.put(`/applications/${movedItem._id}`, {
        ...movedItem,
        status: destColId,
      });

      if (res.data.success) {
        showToast(`Moved to ${KANBAN_COLUMNS.find((c) => c.id === destColId).title}`, 'success', 2000);
      }
    } catch (error) {
      showToast('Failed to update stage. Rolling back changes...', 'error');
      // Rollback on fail
      fetchApplications();
    }
  };

  // Status boundary highlighting helper
  const getHeaderLineColor = (colId) => {
    switch (colId) {
      case 'Saved':
        return 'bg-slate-400';
      case 'Applied':
        return 'bg-blue-500';
      case 'Online Assessment':
        return 'bg-purple-500';
      case 'Technical Interview':
      case 'HR Interview':
        return 'bg-amber-500';
      case 'Offer':
        return 'bg-emerald-500';
      case 'Rejected':
        return 'bg-rose-500';
      default:
        return 'bg-slate-400';
    }
  };

  return (
    <div className="space-y-6 flex flex-col h-[calc(100vh-8.5rem)]">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-extrabold text-slate-900">Visual Pipeline</h1>
        <p className="text-slate-500 mt-1">Drag and drop job cards between recruitment stages to update pipeline statuses instantly.</p>
      </div>

      {loading ? (
        <div className="flex flex-1 items-center justify-center">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-brand-500 border-t-transparent"></div>
        </div>
      ) : (
        <DragDropContext onDragEnd={onDragEnd}>
          <div className="flex-1 overflow-x-auto flex gap-4 pb-4 select-none">
            {KANBAN_COLUMNS.map((col) => (
              <div
                key={col.id}
                className="flex flex-col w-72 shrink-0 bg-slate-100/70 border border-slate-200/80 rounded-2xl p-3 h-full overflow-hidden"
              >
                {/* Column Header */}
                <div className="flex items-center justify-between mb-3 px-1">
                  <div className="flex items-center gap-2">
                    <span className={`h-2 w-2 rounded-full ${getHeaderLineColor(col.id)}`}></span>
                    <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider">{col.title}</h3>
                  </div>
                  <span className="rounded-lg bg-white px-2 py-0.5 text-2xs font-semibold text-slate-500 border border-slate-200">
                    {columns[col.id]?.length || 0}
                  </span>
                </div>

                {/* Droppable Card Lane */}
                <Droppable droppableId={col.id}>
                  {(provided, snapshot) => (
                    <div
                      ref={provided.innerRef}
                      {...provided.droppableProps}
                      className={`flex-1 overflow-y-auto space-y-3 rounded-xl p-1.5 transition-colors duration-150 ${
                        snapshot.isDraggingOver ? 'bg-slate-200/30 border border-slate-300 border-dashed' : ''
                      }`}
                    >
                      {columns[col.id]?.map((app, index) => (
                        <Draggable key={app._id} draggableId={app._id} index={index}>
                          {(provided, snapshot) => (
                            <div
                              ref={provided.innerRef}
                              {...provided.draggableProps}
                              {...provided.dragHandleProps}
                              className={`glass-panel rounded-xl p-4 cursor-grab active:cursor-grabbing bg-white hover:border-slate-400 transition-all ${
                                snapshot.isDragging ? 'shadow-2xl shadow-brand-500/10 border-brand-500/40 rotate-2' : ''
                              }`}
                            >
                              <div className="flex flex-col gap-2">
                                <div>
                                  <span className="text-2xs font-semibold uppercase text-slate-400">{app.company}</span>
                                  <h4 className="text-sm font-bold text-slate-900 leading-tight mt-0.5 truncate">{app.jobTitle}</h4>
                                </div>

                                <div className="flex flex-col gap-1 text-2xs text-slate-500 border-t border-slate-100 pt-2">
                                  <span className="flex items-center gap-1 font-medium">
                                    <MapPin className="h-3 w-3 text-slate-400 shrink-0" />
                                    {app.location} ({app.jobType})
                                  </span>
                                  <span className="flex items-center gap-1">
                                    <Calendar className="h-3 w-3 text-slate-400 shrink-0" />
                                    {new Date(app.applicationDate).toLocaleDateString()}
                                  </span>
                                </div>

                                <div className="flex items-center justify-between border-t border-slate-100 pt-2 mt-0.5">
                                  <span className="text-2xs font-bold text-slate-700">
                                    {app.salary || '—'}
                                  </span>
                                  <Link
                                    to={`/applications/${app._id}`}
                                    className="text-brand-600 hover:text-brand-500 flex items-center gap-0.5 text-2xs font-semibold"
                                  >
                                    <span>Details</span>
                                    <ChevronRight className="h-3.5 w-3.5" />
                                  </Link>
                                </div>
                              </div>
                            </div>
                          )}
                        </Draggable>
                      ))}
                      {provided.placeholder}
                      
                      {columns[col.id]?.length === 0 && (
                        <div className="flex flex-col items-center justify-center py-12 text-slate-400 text-xs border border-dashed border-slate-200 rounded-xl bg-slate-50/50">
                          Drag here
                        </div>
                      )}
                    </div>
                  )}
                </Droppable>
              </div>
            ))}
          </div>
        </DragDropContext>
      )}
    </div>
  );
};

export default Kanban;
