'use client';
import { useState } from 'react';

export default function Reports() {
    const [dateRange, setDateRange] = useState({ start: '', end: '' });
    const [payments, setPayments] = useState([]);
    const [total, setTotal] = useState(0);
    const [message, setMessage] = useState({ type: '', text: '' });

    const fetchReport = async (e) => {
        e.preventDefault();
        if (!dateRange.start || !dateRange.end) {
            setMessage({ type: 'error', text: 'Please select both start and end dates.' });
            return;
        }

        try {
            const res = await fetch(`/api/payments?start=${dateRange.start}&end=${dateRange.end}`);
            const data = await res.json();

            if (!res.ok) throw new Error(data.error);

            setPayments(data);
            const sum = data.reduce((acc, curr) => acc + parseFloat(curr.amount_paid), 0);
            setTotal(sum);
            setMessage({ type: 'success', text: `Report generated successfully. Found ${data.length} records.` });
        } catch (err) {
            setMessage({ type: 'error', text: err.message });
            setPayments([]);
            setTotal(0);
        }
    };

    return (
        <div className="glass-container">
            <h1 className="page-title">Payment Reports</h1>

            {message.text && (
                <div className={`message ${message.type}`}>
                    {message.text}
                </div>
            )}

            {/* Report Filter */}
            <div style={{ marginBottom: '2rem', paddingBottom: '1.5rem', borderBottom: '1px solid var(--glass-border)' }}>
                <form onSubmit={fetchReport} style={{ display: 'flex', gap: '1rem', alignItems: 'flex-end', flexWrap: 'wrap' }}>
                    <div className="form-group" style={{ marginBottom: 0, flex: 1 }}>
                        <label>Start Date</label>
                        <input
                            type="date"
                            value={dateRange.start}
                            onChange={e => setDateRange({ ...dateRange, start: e.target.value })}
                        />
                    </div>
                    <div className="form-group" style={{ marginBottom: 0, flex: 1 }}>
                        <label>End Date</label>
                        <input
                            type="date"
                            value={dateRange.end}
                            onChange={e => setDateRange({ ...dateRange, end: e.target.value })}
                        />
                    </div>
                    <button type="submit">Generate Report</button>
                </form>
            </div>

            {payments.length > 0 && (
                <>
                    <div style={{ marginBottom: '2rem', padding: '1rem', background: 'rgba(59, 130, 246, 0.1)', borderRadius: '8px' }}>
                        <span style={{ fontSize: '1.25rem' }}>
                            <strong>Total Amount Collected in range: </strong> PKR {total.toFixed(2)}
                        </span>
                    </div>

                    <table className="data-grid">
                        <thead>
                            <tr>
                                <th>Date</th>
                                <th>Donee Name</th>
                                <th>CNIC</th>
                                <th>Amount Paid</th>
                            </tr>
                        </thead>
                        <tbody>
                            {payments.map(p => (
                                <tr key={p.id}>
                                    <td>{new Date(p.payment_date).toLocaleDateString()}</td>
                                    <td>{p.donee_name}</td>
                                    <td>{p.cnic}</td>
                                    <td>PKR {parseFloat(p.amount_paid).toFixed(2)}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </>
            )}

        </div>
    );
}
