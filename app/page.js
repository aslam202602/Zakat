import Link from 'next/link';

export default function Home() {
    return (
        <div className="glass-container" style={{ textAlign: 'center' }}>
            <h1 className="page-title">Welcome to Zakat / Donation Payment</h1>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem' }}>
                Manage distributions efficiently and elegantly. What would you like to do today?
            </p>

            <div className="dashboard-grid">
                <Link href="/donees" className="dashboard-card glass-container">
                    <h2>Registration</h2>
                    <p>Add new donee or edit existing records</p>
                </Link>
                <Link href="/payments" className="dashboard-card glass-container">
                    <h2>Make Payment</h2>
                    <p>Record monthly donations and zakat</p>
                </Link>
                <Link href="/reports" className="dashboard-card glass-container">
                    <h2>Reports</h2>
                    <p>View payment history and totals</p>
                </Link>
            </div>
        </div>
    );
}
