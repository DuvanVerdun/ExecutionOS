/** The clipboard of the Plan button in the mobile navigation. */
export function PlanIcon() {
    return (
        <svg className="header-nav-icon" viewBox="0 0 24 24" aria-hidden="true">
            <rect x="5" y="4.5" width="14" height="17" rx="2.5" fill="none" stroke="currentColor" strokeWidth="1.75" />
            <path d="M9 4.5v-1a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v1M9 11.5h6M9 15.5h4" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
    );
}

/** The bars of the Dashboard button in the mobile navigation. */
export function DashboardIcon() {
    return (
        <svg className="header-nav-icon" viewBox="0 0 24 24" aria-hidden="true">
            <rect x="4" y="12" width="4" height="8" rx="1" fill="none" stroke="currentColor" strokeWidth="1.75" />
            <rect x="10" y="4" width="4" height="16" rx="1" fill="none" stroke="currentColor" strokeWidth="1.75" />
            <rect x="16" y="9" width="4" height="11" rx="1" fill="none" stroke="currentColor" strokeWidth="1.75" />
        </svg>
    );
}

/** The two people of the Rooms button in the mobile navigation. */
export function RoomsIcon() {
    return (
        <svg className="header-nav-icon" viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="9" cy="8.5" r="3.2" fill="none" stroke="currentColor" strokeWidth="1.75" />
            <path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6M17.5 14.2c2.2.3 3.8 2.3 3.8 4.8" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="17" cy="9.5" r="2.5" fill="none" stroke="currentColor" strokeWidth="1.75" />
        </svg>
    );
}
