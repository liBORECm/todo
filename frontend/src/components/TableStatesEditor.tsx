import { useState } from 'react'
import {
    DndContext,
    KeyboardSensor,
    PointerSensor,
    closestCenter,
    useSensor,
    useSensors,
    type DragEndEvent,
} from '@dnd-kit/core'
import {
    SortableContext,
    sortableKeyboardCoordinates,
    useSortable,
    verticalListSortingStrategy,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import type { TodoTableState } from '../types'

export type StateItem = Pick<TodoTableState, 'id' | 'state'>

interface Props {
    states: StateItem[]
    onAdd: (state: string) => Promise<void>
    onMove: (stateId: number, newIndex: number) => void
    onDelete: (stateId: number) => void
}

function SortableStateRow({
    item,
    index,
    onDelete,
}: {
    item: StateItem
    index: number
    onDelete: (stateId: number) => void
}) {
    const {
        attributes,
        listeners,
        setNodeRef,
        setActivatorNodeRef,
        transform,
        transition,
        isDragging,
    } = useSortable({ id: item.id })

    return (
        <li
            ref={setNodeRef}
            className={`state-row${isDragging ? ' dragging' : ''}`}
            style={{ transform: CSS.Transform.toString(transform), transition }}
        >
            <button
                type="button"
                className="state-row-handle"
                ref={setActivatorNodeRef}
                aria-label={`Reorder ${item.state}`}
                {...attributes}
                {...listeners}
            >
                <svg
                    width="10"
                    height="14"
                    viewBox="0 0 10 14"
                    fill="currentColor"
                >
                    <circle cx="2.5" cy="2.5" r="1.4" />
                    <circle cx="7.5" cy="2.5" r="1.4" />
                    <circle cx="2.5" cy="7" r="1.4" />
                    <circle cx="7.5" cy="7" r="1.4" />
                    <circle cx="2.5" cy="11.5" r="1.4" />
                    <circle cx="7.5" cy="11.5" r="1.4" />
                </svg>
            </button>
            <span className="state-row-index">{index + 1}</span>
            <span className="state-row-name">{item.state}</span>
            <button
                type="button"
                className="user-chip-remove"
                aria-label={`Remove ${item.state}`}
                onClick={() => onDelete(item.id)}
            >
                <svg
                    width="8"
                    height="8"
                    viewBox="0 0 8 8"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                >
                    <line x1="1" y1="1" x2="7" y2="7" />
                    <line x1="7" y1="1" x2="1" y2="7" />
                </svg>
            </button>
        </li>
    )
}

export default function TableStatesEditor({
    states,
    onAdd,
    onMove,
    onDelete,
}: Props) {
    const [name, setName] = useState('')
    const [adding, setAdding] = useState(false)
    const sensors = useSensors(
        useSensor(PointerSensor),
        useSensor(KeyboardSensor, {
            coordinateGetter: sortableKeyboardCoordinates,
        }),
    )

    const handleDragEnd = ({ active, over }: DragEndEvent) => {
        if (!over || active.id === over.id) return
        const newIndex = states.findIndex((s) => s.id === over.id)
        onMove(Number(active.id), newIndex)
    }

    const handleAdd = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!name.trim()) return
        setAdding(true)
        try {
            await onAdd(name.trim())
            setName('')
        } finally {
            setAdding(false)
        }
    }

    return (
        <div className="form-card table-states-card">
            <span className="form-label">States</span>
            <p className="form-hint table-states-hint">
                Columns of the kanban board, in this order. Drag to reorder. A
                table without states has no kanban.
            </p>

            {states.length === 0 ? (
                <p className="connected-users-empty">No states yet.</p>
            ) : (
                <DndContext
                    sensors={sensors}
                    collisionDetection={closestCenter}
                    onDragEnd={handleDragEnd}
                >
                    <SortableContext
                        items={states.map((s) => s.id)}
                        strategy={verticalListSortingStrategy}
                    >
                        <ul className="state-list">
                            {states.map((s, i) => (
                                <SortableStateRow
                                    key={s.id}
                                    item={s}
                                    index={i}
                                    onDelete={onDelete}
                                />
                            ))}
                        </ul>
                    </SortableContext>
                </DndContext>
            )}

            <form className="state-add-row" onSubmit={handleAdd}>
                <input
                    className="form-input"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. To do, In progress, Done"
                />
                <button
                    type="submit"
                    className="btn btn-ghost btn-sm"
                    disabled={adding || !name.trim()}
                >
                    + Add state
                </button>
            </form>
        </div>
    )
}
