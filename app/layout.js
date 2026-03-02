import './globals.css';
import Link from 'next/link';

export const metadata = {
    title: 'Donation / Zakat Payment',
    description: 'Manage Zakat Distributions elegantly',
};

export default function RootLayout({ children }) {
    return (
        <html lang="en">
            <body>
                <nav>
                    <div style={{ fontWeight: 'bold', fontSize: '1.25rem' }}>
                        <Link href="/">Zakat Payment</Link>
                    </div>
                    <div>
                        <Link href="/donees">Donees</Link>
                        <Link href="/payments">Make Payment</Link>
                        <Link href="/reports">Reports</Link>
                    </div>
                </nav>
                <main className="main-content">
                    {children}
                </main>
            </body>
        </html>
    );
}
