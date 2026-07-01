import { useEffect, useState } from "react";
import { DragDropContext, Droppable, Draggable } from "@hello-pangea/dnd";
import { Plus } from "lucide-react";
import { listApplications, createApplication, updateApplication, deleteApplication } from "../api/applications";
import { STAGES } from "../utils/formatters";
import ApplicationCard from "../components/ApplicationCard";
import ApplicationForm from "../components/ApplicationForm";

const BOARD_STAGES = STAGES.filter((s) => s.value !== "withdrawn");

export default function Board() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    refresh();
  }, []);

  function refresh() {
    setLoading(true);
    listApplications()
      .then(setApplications)
      .finally(() => setLoading(false));
  }

  async function handleDragEnd(result) {
    const { destination, source, draggableId } = result;
    if (!destination || destination.droppableId === source.droppableId) return;

    const newStatus = destination.droppableId;
    setApplications((prev) =>
      prev.map((a) => (String(a.id) === draggableId ? { ...a, status: newStatus } : a))
    );
    try {
      await updateApplication(draggableId, { status: newStatus });
    } catch {
      refresh(); // roll back on failure
    }
  }

  async function handleCreateOrUpdate(payload) {
    if (editing) {
      const updated = await updateApplication(editing.id, payload);
      setApplications((prev) => prev.map((a) => (a.id === editing.id ? updated : a)));
    } else {
      const created = await createApplication(payload);
      setApplications((prev) => [created, ...prev]);
    }
    setShowForm(false);
    setEditing(null);
  }

  async function handleDelete(application) {
    if (!confirm(`Remove the ${application.role} application at ${application.company}?`)) return;
    await deleteApplication(application.id);
    setApplications((prev) => prev.filter((a) => a.id !== application.id));
  }

  if (loading) {
    return <div className="p-8 text-sm text-[var(--color-ink-soft)]">Loading board…</div>;
  }

  return (
    <div className="p-8 h-screen flex flex-col">
      <div className="flex items-center justify-between mb-6 shrink-0">
        <div>
          <h1 className="font-display font-semibold text-2xl">Pipeline board</h1>
          <p className="text-sm text-[var(--color-ink-soft)] mt-1">Drag a card to move it through your pipeline.</p>
        </div>
        <button
          onClick={() => {
            setEditing(null);
            setShowForm(true);
          }}
          className="btn-primary flex items-center gap-1.5"
        >
          <Plus className="h-4 w-4" /> Add application
        </button>
      </div>

      <DragDropContext onDragEnd={handleDragEnd}>
        <div className="flex-1 flex gap-4 overflow-x-auto pb-4">
          {BOARD_STAGES.map((stage) => {
            const items = applications.filter((a) => a.status === stage.value);
            return (
              <Droppable droppableId={stage.value} key={stage.value}>
                {(provided, snapshot) => (
                  <div
                    ref={provided.innerRef}
                    {...provided.droppableProps}
                    className={`w-72 shrink-0 flex flex-col rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg)] p-3 ${
                      snapshot.isDraggingOver ? "ring-2 ring-[var(--color-accent)]" : ""
                    }`}
                  >
                    <div className="flex items-center justify-between px-1 mb-3">
                      <h3 className="text-sm font-semibold">{stage.label}</h3>
                      <span className="text-xs font-mono text-[var(--color-ink-faint)]">{items.length}</span>
                    </div>
                    <div className="flex-1 space-y-2.5 overflow-y-auto min-h-[40px]">
                      {items.map((app, index) => (
                        <Draggable draggableId={String(app.id)} index={index} key={app.id}>
                          {(provided) => (
                            <div
                              ref={provided.innerRef}
                              {...provided.draggableProps}
                              {...provided.dragHandleProps}
                            >
                              <ApplicationCard
                                application={app}
                                onEdit={(a) => {
                                  setEditing(a);
                                  setShowForm(true);
                                }}
                                onDelete={handleDelete}
                              />
                            </div>
                          )}
                        </Draggable>
                      ))}
                      {provided.placeholder}
                    </div>
                  </div>
                )}
              </Droppable>
            );
          })}
        </div>
      </DragDropContext>

      {showForm && (
        <ApplicationForm
          initial={editing}
          onClose={() => {
            setShowForm(false);
            setEditing(null);
          }}
          onSubmit={handleCreateOrUpdate}
        />
      )}
    </div>
  );
}
