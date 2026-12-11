import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import cronstrue from 'cronstrue'
import type { User } from '../types'
import { getUser, updateUser } from '../api'
import { useUser } from '../context/UserContext'

const DEFAULT_CRON = '0 7 * * *'

const PRESETS = [
    { label: 'Every day 7:00', cron: '0 7 * * *' },
    { label: 'Weekdays 8:00', cron: '0 8 * * 1-5' },
    { label: 'Twice a day 7:00 & 18:00', cron: '0 7,18 * * *' },
    { label: 'Mondays 9:00', cron: '0 9 * * 1' },
]

function cronPreview(cron: string): string {
    if (cron.trim().split(/\s+/).length !== 5)
        return 'Invalid expression (needs 5 fields)'
    try {
        return cronstrue.toString(cron, { use24HourTimeFormat: true })
    } catch {
        return 'Invalid expression'
    }
}

export default function UserSettingsPage() {
    const navigate = useNavigate()
    const { userId } = useUser()
    const [user, setUser] = useState<User | null>(null)
    const [enabled, setEnabled] = useState(true)
    const [cron, setCron] = useState(DEFAULT_CRON)
    const [loading, setLoading] = useState(true)
    const [saving, setSaving] = useState(false)

    useEffect(() => {
        if (userId === undefined) return
        getUser(userId)
            .then((u) => {
                setUser(u)
                setEnabled(u.notificationCron !== null)
                setCron(u.notificationCron ?? DEFAULT_CRON)
            })
            .catch((err) => {
                toast.error((err as Error).message)
                navigate('/')
            })
            .finally(() => setLoading(false))
    }, [userId, navigate])

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        if (userId === undefined) return
        setSaving(true)
        try {
            const updated = await updateUser(userId, {
                notificationCron: enabled ? cron.trim() : null,
            })
            setUser(updated)
            if (updated.notificationCron !== null)
                setCron(updated.notificationCron)
            toast.success('Settings saved.')
        } catch (err) {
            toast.error((err as Error).message)
        } finally {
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
                <h1 className="page-title">Settings</h1>
            </div>

            <div className="form-card">
                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <span className="form-label">Notifications</span>
                        <label className="form-checkbox-row">
                            <input
                                type="checkbox"
                                checked={enabled}
                                onChange={(e) => setEnabled(e.target.checked)}
                            />
                            Send me notifications
                        </label>
                        <p className="form-hint">
                            {user?.name}'s unfinished tasks from non-silent
                            tables are sent to the ntfy topic todo-{userId}.
                        </p>
                    </div>

                    {enabled && (
                        <div className="form-group">
                            <label
                                className="form-label"
                                htmlFor="notification-cron"
                            >
                                Schedule (cron)
                            </label>
                            <input
                                id="notification-cron"
                                className="form-input cron-input"
                                type="text"
                                value={cron}
                                onChange={(e) => setCron(e.target.value)}
                                placeholder={DEFAULT_CRON}
                                spellCheck={false}
                            />
                            <p className="form-hint">
                                minute hour day-of-month month day-of-week,
                                Europe/Prague time.
                            </p>
                            <div className="cron-day-pills cron-presets">
                                {PRESETS.map((preset) => (
                                    <button
                                        key={preset.cron}
                                        type="button"
                                        className={`cron-day-pill${cron.trim() === preset.cron ? ' active' : ''}`}
                                        onClick={() => setCron(preset.cron)}
                                    >
                                        {preset.label}
                                    </button>
                                ))}
                            </div>
                            <div className="cron-preview">
                                <span className="cron-preview-label">
                                    Sends:
                                </span>
                                <span className="cron-preview-text">
                                    {cronPreview(cron)}
                                </span>
                            </div>
                        </div>
                    )}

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
                            {saving ? 'Saving…' : 'Save'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    )
}
