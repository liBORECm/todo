import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
    DndContext,
    DragOverlay,
    KeyboardSensor,
    MouseSensor,
    TouchSensor,
    pointerWithin,
    rectIntersection,
    useDraggable,
    useDroppable,
    useSensor,
    useSensors,
    type CollisionDetection,
    type DragEndEvent,
    type DragStartEvent,
} from '@dnd-kit/core'
import type { RTaskInstance, SimpleTaskBase, TodoTableState } from '../types'
import type { SortDir, SortField } from './SortBar'
import { sortTasks } from '../utils/sort'

export type KanbanItem =
    (SimpleTaskBase & { kind: 'task' }) | (RTaskInstance & { kind: 'instance' })

interface Props {
    states: TodoTableState[]
    tasks: SimpleTaskBase[]
    instances: RTaskInstance[]
    sortField: SortField
    sortDir: SortDir
    onMove: (item: KanbanItem, stateId: number) => void
    onFinish: (item: KanbanItem) => Promise<void>
    onEditStates: () => void
}

const PRIORITY_LABEL = {
    critical: 'Critical',
    standard: 'Standard',
    low: 'Low',
}

const itemKey = (item: KanbanItem) => `${item.kind}-${item.id}`

// Pointer position is the most natural target for columns; keyboard dragging has no pointer
const collisionDetection: CollisionDetection = (args) => {
    const hits = pointerWithin(args)
    return hits.length > 0 ? hits : rectIntersection(args)
}

function formatDeadline(iso: string) {
    const d = new Date(iso)
    const now = new Date()
    return {
        label: d.toLocaleDateString(undefined, {
            month: 'short',
            day: 'numeric',
            year: d.getFullYear() !== now.getFullYear() ? 'numeric' : undefined,
        }),
        overdue: d < now,
    }
}

// Stops events from reaching the card, so pressing the button neither starts a drag nor opens the detail
const stopPropagation = (e: React.SyntheticEvent) => e.stopPropagation()

function FinishButton({
    item,
    onFinish,
}: {
    item: KanbanItem
    onFinish?: (item: KanbanItem) => Promise<void>
}) {
    const [finishing, setFinishing] = useState(false)
    const isFinished = !!item.finishedAt

    const handleClick = async (e: React.MouseEvent) => {
        e.stopPropagation()
        if (!onFinish || isFinished || finishing) return
        setFinishing(true)
        try {
            await onFinish(item)
        } finally {
            setFinishing(false)
        }
    }

    return (
        <button
            type="button"
            className={`task-finish-btn${isFinished ? ' done' : ''}`}
            onClick={handleClick}
            onMouseDown={stopPropagation}
            onTouchStart={stopPropagation}
            onKeyDown={stopPropagation}
            disabled={isFinished || finishing || !onFinish}
            title={isFinished ? 'Done' : 'Mark as done'}
        >
            {isFinished && (
                <svg
                    width="12"
                    height="12"
                    viewBox="0 0 12 12"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                >
                    <polyline points="2,6 5,9 10,3" />
                </svg>
            )}
        </button>
    )
}

function CardContent({
    item,
    onFinish,
}: {
    item: KanbanItem
    onFinish?: (item: KanbanItem) => Promise<void>
}) {
    const isFinished = !!item.finishedAt
    const deadline = item.deadline ? formatDeadline(item.deadline) : null
    return (
        <>
            <FinishButton item={item} onFinish={onFinish} />
            <div className="kanban-card-body">
                <div className="kanban-card-title">{item.title}</div>
                <div className="task-meta">
                    <span className={`badge badge-${item.priority}`}>
                        <span className="badge-dot" />
                        {PRIORITY_LABEL[item.priority]}
                    </span>
                    {item.kind === 'instance' && (
                        <span
                            className="badge badge-duration"
                            style={{ gap: '4px' }}
                        >
                            <svg
                                width="9"
                                height="9"
                                viewBox="0 0 10 10"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1.6"
                                strokeLinecap="round"
                            >
                                <path d="M2,2 L2,5 L8,5" />
                                <path d="M2,8 L8,8" />
                                <path d="M8,2 L8,8" />
                            </svg>
                            Recurring
                        </span>
                    )}
                    {deadline && (
                        <span
                            className={`task-deadline${deadline.overdue && !isFinished ? ' overdue' : ''}`}
                        >
                            {deadline.overdue && !isFinished ? '↑ ' : ''}
                            {deadline.label}
                        </span>
                    )}
                </div>
            </div>
        </>
    )
}

function cardClassName(item: KanbanItem) {
    return `kanban-card priority-${item.priority}${item.kind === 'instance' ? ' instance' : ''}${item.finishedAt ? ' finished' : ''}`
}

function KanbanCard({
    item,
    onFinish,
}: {
    item: KanbanItem
    onFinish: (item: KanbanItem) => Promise<void>
}) {
    const navigate = useNavigate()
    const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
        id: itemKey(item),
        data: item,
    })

    return (
        <div
            ref={setNodeRef}
            className={`${cardClassName(item)}${isDragging ? ' dragging' : ''}`}
            onClick={() =>
                navigate(
                    item.kind === 'task'
                        ? `/tasks/${item.id}`
                        : `/r-tasks/${item.id}`,
                )
            }
            {...listeners}
            {...attributes}
        >
            <CardContent item={item} onFinish={onFinish} />
        </div>
    )
}

function KanbanColumn({
    state,
    items,
    onFinish,
}: {
    state: TodoTableState
    items: KanbanItem[]
    onFinish: (item: KanbanItem) => Promise<void>
}) {
    const { setNodeRef, isOver } = useDroppable({
        id: `state-${state.id}`,
        data: { stateId: state.id },
    })

    return (
        <div
            ref={setNodeRef}
            className={`kanban-column${isOver ? ' over' : ''}`}
        >
            <div className="kanban-column-header">
                <span className="kanban-column-title">{state.state}</span>
                <span className="kanban-column-count">{items.length}</span>
            </div>
            <div className="kanban-column-body">
                {items.map((item) => (
                    <KanbanCard
                        key={itemKey(item)}
                        item={item}
                        onFinish={onFinish}
                    />
                ))}
                {items.length === 0 && (
                    <div className="kanban-column-empty">No tasks</div>
                )}
            </div>
        </div>
    )
}

export default function KanbanBoard({
    states,
    tasks,
    instances,
    sortField,
    sortDir,
    onMove,
    onFinish,
    onEditStates,
}: Props) {
    const [activeItem, setActiveItem] = useState<KanbanItem | null>(null)
    const sensors = useSensors(
        useSensor(MouseSensor, { activationConstraint: { distance: 5 } }),
        useSensor(TouchSensor, {
            activationConstraint: { delay: 200, tolerance: 6 },
        }),
        useSensor(KeyboardSensor),
    )

    if (states.length === 0)
        return (
            <div className="empty-state">
                <div className="empty-state-icon">🗂️</div>
                <div className="empty-state-title">No states yet</div>
                <p>Add states to this table to use the kanban board.</p>
                <button
                    className="btn btn-primary"
                    style={{ marginTop: '14px' }}
                    onClick={onEditStates}
                >
                    Set up states
                </button>
            </div>
        )

    const items = sortTasks<KanbanItem>(
        [
            ...tasks.map((t) => ({ ...t, kind: 'task' as const })),
            ...instances.map((i) => ({ ...i, kind: 'instance' as const })),
        ],
        sortField,
        sortDir,
    )
    const stateIds = new Set(states.map((s) => s.id))
    const withoutState = items.filter(
        (item) => item.stateId === null || !stateIds.has(item.stateId),
    ).length

    const handleDragStart = ({ active }: DragStartEvent) =>
        setActiveItem(active.data.current as KanbanItem)

    const handleDragEnd = ({ active, over }: DragEndEvent) => {
        setActiveItem(null)
        const item = active.data.current as KanbanItem
        const stateId = over?.data.current?.stateId as number | undefined
        if (stateId === undefined || item.stateId === stateId) return
        onMove(item, stateId)
    }

    return (
        <>
            <DndContext
                sensors={sensors}
                collisionDetection={collisionDetection}
                onDragStart={handleDragStart}
                onDragEnd={handleDragEnd}
                onDragCancel={() => setActiveItem(null)}
            >
                <div className="kanban-board">
                    {states.map((state) => (
                        <KanbanColumn
                            key={state.id}
                            state={state}
                            onFinish={onFinish}
                            items={items.filter(
                                (item) => item.stateId === state.id,
                            )}
                        />
                    ))}
                </div>
                <DragOverlay>
                    {activeItem && (
                        <div className={`${cardClassName(activeItem)} overlay`}>
                            <CardContent item={activeItem} />
                        </div>
                    )}
                </DragOverlay>
            </DndContext>
            {withoutState > 0 && (
                <p className="kanban-hint">
                    {withoutState === 1
                        ? '1 task without a state is not shown.'
                        : `${withoutState} tasks without a state are not shown.`}{' '}
                    Set the state in the task detail.
                </p>
            )}
        </>
    )
}
