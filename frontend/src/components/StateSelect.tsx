import type { TodoTableState } from '../types'

interface Props {
    id?: string
    className?: string
    states: TodoTableState[]
    value: number | null
    onChange: (stateId: number | null) => void
    disabled?: boolean
}

export default function StateSelect({
    id,
    className = 'form-select',
    states,
    value,
    onChange,
    disabled,
}: Props) {
    return (
        <select
            id={id}
            className={className}
            value={value ?? ''}
            onChange={(e) =>
                onChange(e.target.value === '' ? null : Number(e.target.value))
            }
            disabled={disabled}
        >
            <option value="">No state</option>
            {states.map((s) => (
                <option key={s.id} value={s.id}>
                    {s.state}
                </option>
            ))}
        </select>
    )
}
