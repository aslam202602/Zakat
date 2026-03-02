'use client';
import { useState, useRef } from 'react';

export default function Donees() {
    const [formData, setFormData] = useState({
        id: null,
        family_id: '',
        cnic: '',
        donee_name: '',
        father_name: '',
        address: '',
        status: 'Active',
        amount: ''
    });

    const [searchQuery, setSearchQuery] = useState('');
    const [message, setMessage] = useState({ type: '', text: '' });
    const [paymentHistoryTotal, setPaymentHistoryTotal] = useState(null);
    const [familyList, setFamilyList] = useState([]);

    const handleSearch = async (e) => {
        e.preventDefault();
        if (!searchQuery) return;
        setMessage({ type: '', text: '' });
        setFamilyList([]);
        setPaymentHistoryTotal(null);

        try {
            const res = await fetch(`/api/donees?q=${searchQuery}`);
            const result = await res.json();

            if (result.type === 'cnic') {
                const d = result.data;
                setFormData({
                    id: d.id, family_id: d.family_id || '', cnic: d.cnic,
                    donee_name: d.donee_name, father_name: d.father_name || '',
                    address: d.address || '', status: d.status || 'Active', amount: d.amount
                });
                setPaymentHistoryTotal(d.total_received);
                setMessage({ type: 'success', text: 'Donee record loaded for editing.' });
            } else if (result.type === 'family') {
                setFamilyList(result.data);
                setMessage({ type: 'success', text: `Found ${result.data.length} donee(s) associated with this Family ID.` });
                resetForm(false);
            } else {
                setMessage({ type: 'error', text: 'No records found. You can add a new donee.' });
                resetForm(false);
                setFormData(prev => ({ ...prev, cnic: searchQuery.length > 10 ? searchQuery : '', family_id: searchQuery.length <= 10 ? searchQuery : '' }));
            }
        } catch (err) {
            setMessage({ type: 'error', text: 'Search failed.' });
        }
    };

    const handleSave = async (e) => {
        e.preventDefault();
        try {
            const res = await fetch('/api/donees', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData)
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error);

            setMessage({ type: 'success', text: data.message });
            if (!formData.id) setFormData(prev => ({ ...prev, id: data.id }));
        } catch (err) {
            setMessage({ type: 'error', text: err.message });
        }
    };

    const resetForm = (full = true) => {
        setFormData({
            id: null, family_id: '', cnic: '', donee_name: '',
            father_name: '', address: '', status: 'Active', amount: ''
        });
        if (full) {
            setSearchQuery('');
            setMessage({ type: '', text: '' });
            setFamilyList([]);
            setPaymentHistoryTotal(null);
        }
    };

    // Utility to handle Enter key forwarding
    const handleKeyDown = (e) => {
        if (e.key === 'Enter' && e.target.tagName !== 'TEXTAREA' && e.target.tagName !== 'BUTTON') {
            e.preventDefault();
            const form = e.target.form;
            const index = Array.prototype.indexOf.call(form, e.target);
            const nextEl = form.elements[index + 1];
            if (nextEl) {
                nextEl.focus();
            }
        }
    };

    return (
        <div className="glass-container">
            <h1 className="page-title">Donee Registration</h1>

            {message.text && (
                <div className={`message ${message.type}`}>
                    {message.text}
                </div>
            )}

            {/* Search Header */}
            <div style={{ marginBottom: '2rem', paddingBottom: '1.5rem', borderBottom: '1px solid var(--glass-border)' }}>
                <form onSubmit={handleSearch} style={{ display: 'flex', gap: '1rem', alignItems: 'flex-end' }}>
                    <div className="form-group" style={{ marginBottom: 0, flex: 1 }}>
                        <label>Search by CNIC or Family ID</label>
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={e => setSearchQuery(e.target.value)}
                            placeholder="Enter CNIC or Family ID..."
                        />
                    </div>
                    <button type="submit">Search</button>
                </form>
            </div>

            {familyList.length > 0 && (
                <div style={{ marginBottom: '2rem' }}>
                    <h3>Family Members</h3>
                    <table className="data-grid">
                        <thead>
                            <tr><th>CNIC</th><th>Name</th><th>Status</th><th>Amount</th></tr>
                        </thead>
                        <tbody>
                            {familyList.map(f => (
                                <tr key={f.cnic}>
                                    <td>{f.cnic}</td>
                                    <td>{f.donee_name}</td>
                                    <td>{f.status}</td>
                                    <td>{f.amount}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {paymentHistoryTotal !== null && (
                <div style={{ padding: '1rem', background: 'rgba(59, 130, 246, 0.1)', borderRadius: '8px', marginBottom: '1.5rem' }}>
                    <strong>Total Payment History: </strong> PKR {paymentHistoryTotal}
                </div>
            )}

            <form onSubmit={handleSave} onKeyDown={handleKeyDown}>
                <div className="form-row">
                    <div className="form-group">
                        <label>CNIC (Required)</label>
                        <input required type="text" value={formData.cnic} onChange={e => setFormData({ ...formData, cnic: e.target.value })} />
                    </div>
                    <div className="form-group">
                        <label>Family ID</label>
                        <input type="text" value={formData.family_id} onChange={e => setFormData({ ...formData, family_id: e.target.value })} />
                    </div>
                </div>

                <div className="form-row">
                    <div className="form-group">
                        <label>Donee Name</label>
                        <input required type="text" value={formData.donee_name} onChange={e => setFormData({ ...formData, donee_name: e.target.value })} />
                    </div>
                    <div className="form-group">
                        <label>Father Name</label>
                        <input type="text" value={formData.father_name} onChange={e => setFormData({ ...formData, father_name: e.target.value })} />
                    </div>
                </div>

                <div className="form-group">
                    <label>Address (Optional)</label>
                    <textarea rows="2" value={formData.address} onChange={e => setFormData({ ...formData, address: e.target.value })}></textarea>
                </div>

                <div className="form-row">
                    <div className="form-group">
                        <label>Status</label>
                        <select value={formData.status} onChange={e => setFormData({ ...formData, status: e.target.value })}>
                            <option value="Active">Active</option>
                            <option value="Inactive">Inactive</option>
                        </select>
                    </div>
                    <div className="form-group">
                        <label>Monthly Donation Amount (Required)</label>
                        <input required type="number" step="0.01" value={formData.amount} onChange={e => setFormData({ ...formData, amount: e.target.value })} />
                    </div>
                </div>

                <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
                    <button type="submit">{formData.id ? 'Update Record' : 'Save New Record'}</button>
                    <button type="button" className="secondary" onClick={() => resetForm(true)}>Clear</button>
                </div>
            </form>
        </div>
    );
}
