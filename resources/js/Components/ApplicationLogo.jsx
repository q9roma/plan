export default function ApplicationLogo({ className = '' }) {
    return (
        <svg
            className={className}
            viewBox="0 0 40 40"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
        >
            <rect x="4" y="8" width="32" height="28" rx="4" stroke="currentColor" strokeWidth="2.5" fill="none" />
            <path d="M12 4v8M28 4v8" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
            <path d="M4 18h32" stroke="currentColor" strokeWidth="2.5" />
            <circle cx="14" cy="25" r="2" fill="currentColor" />
            <circle cx="20" cy="25" r="2" fill="currentColor" />
            <circle cx="26" cy="25" r="2" fill="currentColor" />
            <circle cx="14" cy="31" r="2" fill="currentColor" />
            <circle cx="20" cy="31" r="2" fill="currentColor" />
        </svg>
    );
}
