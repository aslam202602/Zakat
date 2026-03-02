const express = require('express');
const pool = require('./lib/db');
const path = require('path');
const cors = require('cors');

const app = express();
app.use(express.json());
app.use(cors());

// Serve static files from the "public" directory
app.use(express.static(path.join(__dirname, 'public')));

// API Routes
app.get('/api/donees', async (req, res) => {
    const q = req.query.q;
    try {
        if (!q) {
            return res.status(400).json({ error: "Missing search parameter" });
        }

        // 1. Check if Q is a CNIC returning that single donee
        const { rows: cnicRows } = await pool.query(
            `SELECT *, (SELECT COALESCE(SUM(amount_paid), 0) FROM payments WHERE donee_id = donees.id) as total_received 
       FROM donees WHERE cnic = $1`, [q]
        );

        if (cnicRows.length > 0) {
            return res.status(200).json({ type: 'cnic', data: cnicRows[0] });
        }

        // 2. If no CNIC found, try Family ID
        const { rows: familyRows } = await pool.query(
            `SELECT cnic, donee_name, status, amount FROM donees WHERE family_id = $1`, [q]
        );

        if (familyRows.length > 0) {
            return res.status(200).json({ type: 'family', data: familyRows });
        }

        return res.status(200).json({ type: 'none', data: null });
    } catch (error) {
        return res.status(500).json({ error: error.message });
    }
});

app.post('/api/donees', async (req, res) => {
    try {
        const { id, family_id, cnic, donee_name, father_name, address, status, amount } = req.body;

        if (!cnic || !donee_name || !amount) {
            return res.status(400).json({ error: "CNIC, Donee Name, and Amount are required." });
        }

        if (id) {
            // Update
            await pool.query(
                `UPDATE donees SET family_id = $1, donee_name = $2, father_name = $3, address = $4, status = $5, amount = $6 WHERE id = $7`,
                [family_id, donee_name, father_name, address, status, amount, id]
            );
            return res.status(200).json({ message: "Donee updated successfully!" });
        } else {
            // Insert
            const { rows } = await pool.query(
                `INSERT INTO donees (family_id, cnic, donee_name, father_name, address, status, amount) VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING id`,
                [family_id, cnic, donee_name, father_name, address, status, amount]
            );
            return res.status(201).json({ message: "Donee created successfully!", id: rows[0].id });
        }
    } catch (error) {
        if (error.code === '23505') {
            return res.status(400).json({ error: "CNIC already exists in the system." });
        }
        return res.status(500).json({ error: error.message });
    }
});

app.get('/api/payments', async (req, res) => {
    const start = req.query.start;
    const end = req.query.end;
    const donee_id = req.query.donee_id;

    try {
        if (donee_id) {
            const { rows } = await pool.query(`SELECT * FROM payments WHERE donee_id = $1 ORDER BY payment_date DESC`, [donee_id]);
            return res.status(200).json(rows);
        } else if (start && end) {
            const { rows } = await pool.query(
                `SELECT p.*, d.donee_name, d.cnic 
         FROM payments p 
         JOIN donees d ON p.donee_id = d.id 
         WHERE p.payment_date >= $1 AND p.payment_date <= $2 
         ORDER BY p.payment_date DESC`,
                [start, end]
            );
            return res.status(200).json(rows);
        }
        return res.status(200).json([]);
    } catch (error) {
        return res.status(500).json({ error: error.message });
    }
});

app.post('/api/payments', async (req, res) => {
    try {
        const { donee_id, amount_paid, payment_date } = req.body;

        if (!donee_id || !amount_paid || !payment_date) {
            return res.status(400).json({ error: "Missing required fields" });
        }

        // Check for duplicate payment in the same month/year
        const d = new Date(payment_date);
        const month = d.getMonth() + 1;
        const year = d.getFullYear();

        const checkQuery = `
      SELECT id FROM payments 
      WHERE donee_id = $1 
      AND EXTRACT(MONTH FROM payment_date) = $2 
      AND EXTRACT(YEAR FROM payment_date) = $3
    `;
        const { rows } = await pool.query(checkQuery, [donee_id, month, year]);

        if (rows.length > 0) {
            return res.status(400).json({ error: "A payment for this donee has already been recorded for this month." });
        }

        await pool.query(
            `INSERT INTO payments (donee_id, amount_paid, payment_date) VALUES ($1, $2, $3)`,
            [donee_id, amount_paid, payment_date]
        );

        return res.status(201).json({ message: "Payment recorded successfully!" });
    } catch (error) {
        return res.status(500).json({ error: error.message });
    }
});

// Fallback handles route matching in frontend
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
