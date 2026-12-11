export default function StateBadge({ state }: { state: string }) {
    return (
        <span className="badge badge-state" style={{ gap: '4px' }}>
            <svg
                width="9"
                height="9"
                viewBox="0 0 15 15"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
            >
                <rect x="1" y="1.5" width="3.5" height="12" rx="1" />
                <rect x="5.75" y="1.5" width="3.5" height="8" rx="1" />
                <rect x="10.5" y="1.5" width="3.5" height="10" rx="1" />
            </svg>
            {state}
        </span>
    )
}
