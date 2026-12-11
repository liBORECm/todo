import { useState, useEffect, useCallback, useRef } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import toast from 'react-hot-toast'
import type { User } from '../types'
import {
    getTodoTable,
    createTodoTable,
    updateTodoTable,
    getUsers,
    getUserTodoTables,
    setUserTodoTables,
    addTodoTableState,
    setTodoTableStatePosition,
    deleteTodoTableState,
} from '../api'
import { avatarColor } from '../utils/avatar'
import { arrayMove } from '@dnd-kit/sortable'
import TableStatesEditor, {
    type StateItem,
} from '../components/TableStatesEditor'
import ConfirmDialog from '../components/ConfirmDialog'

export default function TodoTableFormPage() {
    const { id } = useParams<{ id: string }>()
    const isEdit = !!id
    const navigate = useNavigate()
    const [name, setName] = useState('')
    const [silent, setSilent] = useState(false)
    const [loading, setLoading] = useState(true)
    const [saving, setSaving] = useState(false)
    const [connectedUsers, setConnectedUsers] = useState<User[]>([])
    const [allUsers, setAllUsers] = useState<User[]>([])
    const [connectOpen, setConnectOpen] = useState(false)
    const [connectingId, setConnectingId] = useState<number | null>(null)
    const connectWrapperRef = useRef<HTMLDivElement>(null)
    const [states, setStates] = useState<StateItem[]>([])
    const [stateToDelete, setStateToDelete] = useState<StateItem | null>(null)
    // States staged before the table exists get temporary negative ids
    const nextTempStateId = useRef(-1)

    useEffect(() => {
        if (!connectOpen) return
        const handler = (e: MouseEvent) => {
            if (!connectWrapperRef.current?.contains(e.target as Node)) {
                setConnectOpen(false)
            }
        }
        document.addEventListener('mousedown', handler)
        return () => document.removeEventListener('mousedown', handler)
    }, [connectOpen])

    const loadTable = useCallback(async () => {
        const t = await getTodoTable(Number(id))
        setName(t.name)
        setSilent(t.silent)
        setConnectedUsers(t.users)
        setStates(t.states)
    }, [id])

    useEffect(() => {
        const tasks = [getUsers().then(setAllUsers)]
        if (isEdit) tasks.push(loadTable())
        Promise.all(tasks)
            .catch((err) => {
                toast.error((err as Error).message)
                navigate('/')
            })
            .finally(() => setLoading(false))
    }, [id, isEdit, navigate, loadTable])

    const connectableUsers = allUsers.filter(
        (u) => !connectedUsers.some((c) => c.id === u.id),
    )

    const addTableToUser = async (userId: number, tableId: number) => {
        const existingTables = await getUserTodoTables(userId)
        const tableIds = Array.from(
            new Set([...existingTables.map((t) => t.id), tableId]),
        )
        await setUserTodoTables(userId, tableIds)
    }

    const handleConnect = async (userId: number) => {
        if (!isEdit) {
            const user = allUsers.find((u) => u.id === userId)
            if (user) setConnectedUsers((prev) => [...prev, user])
            return
        }
        setConnectingId(userId)
        try {
            await addTableToUser(userId, Number(id))
            await loadTable()
            toast.success('User connected.')
        } catch (err) {
            toast.error((err as Error).message)
        } finally {
            setConnectingId(null)
        }
    }

    const handleUnstageUser = (userId: number) => {
        setConnectedUsers((prev) => prev.filter((u) => u.id !== userId))
    }

    const handleAddState = async (state: string) => {
        if (!isEdit) {
            const tempId = nextTempStateId.current--
            setStates((prev) => [...prev, { id: tempId, state }])
            return
        }
        try {
            const created = await addTodoTableState(Number(id), state)
            setStates((prev) => [...prev, created])
        } catch (err) {
            toast.error((err as Error).message)
        }
    }

    const handleMoveState = async (stateId: number, newIndex: number) => {
        const previous = states
        const oldIndex = previous.findIndex((s) => s.id === stateId)
        setStates(arrayMove(previous, oldIndex, newIndex))
        if (!isEdit) return
        try {
            setStates(
                await setTodoTableStatePosition(Number(id), stateId, newIndex),
            )
        } catch (err) {
            setStates(previous)
            toast.error((err as Error).message)
        }
    }

    const handleDeleteState = (stateId: number) => {
        if (!isEdit) {
            setStates((prev) => prev.filter((s) => s.id !== stateId))
            return
        }
        setStateToDelete(states.find((s) => s.id === stateId) ?? null)
    }

    const confirmDeleteState = async () => {
        if (!stateToDelete) return
        const stateId = stateToDelete.id
        setStateToDelete(null)
        try {
            await deleteTodoTableState(Number(id), stateId)
            setStates((prev) => prev.filter((s) => s.id !== stateId))
            toast.success('State deleted.')
        } catch (err) {
            toast.error((err as Error).message)
        }
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!name.trim()) {
            toast.error('Name is required.')
            return
        }
        setSaving(true)
        try {
            if (isEdit) {
                await updateTodoTable(Number(id), { name: name.trim(), silent })
                toast.success('Table updated.')
            } else {
                const created = await createTodoTable({
                    name: name.trim(),
                    silent,
                })
                for (const user of connectedUsers) {
                    await addTableToUser(user.id, created.id)
                }
                for (const s of states) {
                    await addTodoTableState(created.id, s.state)
                }
                toast.success('Table created.')
            }
            navigate('/')
        } catch (err) {
            toast.error((err as Error).message)
            setSaving(false)
        }
    }

    if (loading)
        return (
            <div className="page">
                <div className="spinner-wrap">
                    <div className="spinner" />
                </div>
            </div>
        )

    return (
        <div className="page">
            <div className="page-header">
                <button className="back-btn" onClick={() => navigate('/')}>
                    <svg
                        width="16"
                        height="16"
                        viewBox="0 0 16 16"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    >
                        <polyline points="10,3 5,8 10,13" />
                    </svg>
                    Tables
                </button>
                <h1 className="page-title">
                    {isEdit ? 'Edit Table' : 'New Table'}
                </h1>
            </div>

            <div className="form-card">
                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label className="form-label" htmlFor="name">
                            Table name
                        </label>
                        <input
                            id="name"
                            className="form-input"
                            type="text"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="e.g. Work, Personal, Shopping"
                            autoFocus
                        />
                    </div>
                    <div className="form-group">
                        <label className="form-checkbox-row">
                            <input
                                type="checkbox"
                                checked={silent}
                                onChange={(e) => setSilent(e.target.checked)}
                            />
                            Silent (don't send notifications)
                        </label>
                        <p className="form-hint">
                            Tasks in a silent table are excluded from the daily
                            notification.
                        </p>
                    </div>
                    <div className="form-actions">
                        <button
                            type="button"
                            className="btn btn-ghost"
                            onClick={() => navigate('/')}
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            className="btn btn-primary"
                            disabled={saving}
                        >
                            {saving
                                ? 'Saving…'
                                : isEdit
                                  ? 'Save changes'
                                  : 'Create table'}
                        </button>
                    </div>
                </form>
            </div>

            <TableStatesEditor
                states={states}
                onAdd={handleAddState}
                onMove={handleMoveState}
                onDelete={handleDeleteState}
            />

            {stateToDelete && (
                <ConfirmDialog
                    title="Delete state"
                    message={`Delete state "${stateToDelete.state}"? Tasks in this state will be left without a state and won't show on the kanban.`}
                    onConfirm={confirmDeleteState}
                    onCancel={() => setStateToDelete(null)}
                />
            )}

            <div className="form-card connected-users-card">
                <div className="connected-users-header">
                    <span className="form-label">Connected users</span>
                    <div
                        className="connect-user-wrapper"
                        ref={connectWrapperRef}
                    >
                        <button
                            type="button"
                            className="btn btn-ghost btn-sm"
                            onClick={() => setConnectOpen((o) => !o)}
                        >
                            + Connect user
                        </button>
                        {connectOpen && (
                            <div className="connect-user-dropdown">
                                {connectableUsers.length === 0 ? (
                                    <div className="connect-user-empty">
                                        All users are already connected.
                                    </div>
                                ) : (
                                    connectableUsers.map((u) => (
                                        <button
                                            key={u.id}
                                            type="button"
                                            className="connect-user-item"
                                            onClick={() => handleConnect(u.id)}
                                            disabled={connectingId === u.id}
                                        >
                                            <span
                                                className="user-chip-avatar"
                                                style={{
                                                    background: avatarColor(
                                                        u.id,
                                                    ),
                                                }}
                                            >
                                                {u.name.charAt(0).toUpperCase()}
                                            </span>
                                            {u.name}
                                            {connectingId === u.id && '…'}
                                        </button>
                                    ))
                                )}
                            </div>
                        )}
                    </div>
                </div>

                {connectedUsers.length === 0 ? (
                    <p className="connected-users-empty">
                        No users connected yet.
                    </p>
                ) : (
                    <div className="user-chip-list">
                        {connectedUsers.map((u) => (
                            <div key={u.id} className="user-chip">
                                <span
                                    className="user-chip-avatar"
                                    style={{
                                        background: avatarColor(u.id),
                                    }}
                                >
                                    {u.name.charAt(0).toUpperCase()}
                                </span>
                                {u.name}
                                {!isEdit && (
                                    <button
                                        type="button"
                                        className="user-chip-remove"
                                        aria-label={`Remove ${u.name}`}
                                        onClick={() => handleUnstageUser(u.id)}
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
                                )}
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    )
}
