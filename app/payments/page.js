'use client';
import { useState, useRef, useEffect } from 'react';

export default function Payments() {
    const [searchCnic, setSearchCnic] = useState('');
    const [donee, setDonee] = useState(null);

    const [paymentData, setPaymentData] = useState({
        amount_paid: '',
        payment_date: new Date().toISOString().split('T')[0] // Defaults to today
    });

    const [history, setHistory] = useState([]);
    const [message, setMessage] = useState({ type: '', text: '' });

    const fetchHistory = async (id) => {
        try {
            const res = await fetch(`/api/payments?donee_id=${id}`);
            const data = await res.json();
            setHistory(data);
        } catch (err) {
            console.error(err);
        }
    };

    const handleSearch = async (e) => {
        e.preventDefault();
        if (!searchCnic) return;
        setMessage({ type: '', text: '' });
        setDonee(null);
        setHistory([]);

        try {
            const res = await fetch(`/api/donees?q=${searchCnic}`);
            const result = await res.json();

            if (result.type === 'cnic') {
                setDonee(result.data);
                setPaymentData(prev => ({ ...prev, amount_paid: result.data.amount }));
                fetchHistory(result.data.id);
                setMessage({ type: 'success', text: 'Donee loaded. Amount set to default monthly donation.' });
            } else {
                setMessage({ type: 'error', text: 'No Donee found with this CNIC.' });
            }
        } catch (err) {
            setMessage({ type: 'error', text: 'Search failed.' });
        }
    };

    const handleSavePayment = async (e) => {
        e.preventDefault();
        if (!donee) return;

        try {
            const res = await fetch('/api/payments', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    donee_id: donee.id,
                    amount_paid: paymentData.amount_paid,
                    payment_date: paymentData.payment_date
                })
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error);

            setMessage({ type: 'success', text: data.message });
            fetchHistory(donee.id);
        } catch (err) {
            setMessage({ type: 'error', text: err.message });
        }
    };

    const handleKeyDown = (e) => {
        if (e.key === 'Enter' && e.target.tagName !== 'BUTTON') {
            e.preventDefault();
            const form = e.target.closest('form');
            if (!form) return;
            const inputs = Array.from(form.elements).filter(el => el.tagName === 'INPUT' || el.tagName === 'BUTTON');
            const index = inputs.indexOf(e.target);
            const nextEl = inputs[index + 1];
            if (nextEl) nextEl.focus();
        }
    };

    return (
        <div className="glass-container">
            <h1 className="page-title">Make Payment</h1>

            {message.text && (
                <div className={`message ${message.type}`}>
                    {message.text}
                </div>
            )}

            {/* Donee Search Filter */}
            <div style={{ marginBottom: '2rem', paddingBottom: '1.5rem', borderBottom: '1px solid var(--glass-border)' }}>
                <form onSubmit={handleSearch} style={{ display: 'flex', gap: '1rem', alignItems: 'flex-end' }}>
                    <div className="form-group" style={{ marginBottom: 0, flex: 1 }}>
                        <label>Search Donee by CNIC</label>
                        <input
                            type="text"
                            value={searchCnic}
                            onChange={e => setSearchCnic(e.target.value)}
                            placeholder="Enter Exact CNIC..."
                        />
                    </div>
                    <button type="submit">Select Donee</button>
                </form>
            </div>

            {donee && (
                <div style={{ marginBottom: '2rem', padding: '1rem', background: 'rgba(59, 130, 246, 0.1)', borderRadius: '8px' }}>
                    <strong>Selected:</strong> {donee.donee_name} (Family ID: {donee.family_id}) — Status: {donee.status}
                </div>
            )}

            {/* Payment Entry Form */}
            {donee && (
                <form onSubmit={handleSavePayment} onKeyDown={handleKeyDown}>
                    <div className="form-row">
                        <div className="form-group">
                            <label>Amount to Pay (Edit as needed)</label>
                            <input
                                required
                                type="number"
                                step="0.01"
                                value={paymentData.amount_paid}
                                onChange={e => setPaymentData({ ...paymentData, amount_paid: e.target.value })}
                            />
                        </div>
                        <div className="form-group">
                            <label>Payment Date</label>
                            <input
                                required
                                type="date"
                                value={paymentData.payment_date}
                                onChange={e => setPaymentData({ ...paymentData, payment_date: e.target.value })}
                            />
                        </div>
                    </div>
                    <button type="submit">Record Payment</button>
                </form>
            )}

            {/* Payment History Grid */}
            {history.length > 0 && (
                <div style={{ marginTop: '3rem' }}>
                    <h3>Payment History for {donee?.donee_name}</h3>
                    <table className="data-grid">
                        <thead>
                            <tr>
                                <th>Payment Date</th>
                                <th>Amount Paid</th>
                            </tr>
                        </thead>
                        <tbody>
                            {history.map(row => (
                                <tr key={row.id}>
                                    <td>{new Date(row.payment_date).toLocaleDateString()}</td>
                                    <td>PKR {row.amount_paid}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

        </div>
    );
}
