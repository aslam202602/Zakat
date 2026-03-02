import pool from '../../../lib/db';

export async function GET(request) {
    const { searchParams } = new URL(request.url);
    const q = searchParams.get('q');

    try {
        if (!q) {
            return new Response(JSON.stringify({ error: "Missing search parameter" }), { status: 400 });
        }

        // 1. Check if Q is a CNIC returning that single donee
        const { rows: cnicRows } = await pool.query(
            `SELECT *, (SELECT COALESCE(SUM(amount_paid), 0) FROM payments WHERE donee_id = donees.id) as total_received 
       FROM donees WHERE cnic = $1`, [q]
        );

        if (cnicRows.length > 0) {
            return new Response(JSON.stringify({ type: 'cnic', data: cnicRows[0] }), { status: 200 });
        }

        // 2. If no CNIC found, try Family ID
        const { rows: familyRows } = await pool.query(
            `SELECT cnic, donee_name, status, amount FROM donees WHERE family_id = $1`, [q]
        );

        if (familyRows.length > 0) {
            return new Response(JSON.stringify({ type: 'family', data: familyRows }), { status: 200 });
        }

        return new Response(JSON.stringify({ type: 'none', data: null }), { status: 200 });
    } catch (error) {
        return new Response(JSON.stringify({ error: error.message }), { status: 500 });
    }
}

export async function POST(request) {
    try {
        const body = await request.json();
        const { id, family_id, cnic, donee_name, father_name, address, status, amount } = body;

        if (!cnic || !donee_name || !amount) {
            return new Response(JSON.stringify({ error: "CNIC, Donee Name, and Amount are required." }), { status: 400 });
        }

        if (id) {
            // Update
            await pool.query(
                `UPDATE donees SET family_id = $1, donee_name = $2, father_name = $3, address = $4, status = $5, amount = $6 WHERE id = $7`,
                [family_id, donee_name, father_name, address, status, amount, id]
            );
            return new Response(JSON.stringify({ message: "Donee updated successfully!" }), { status: 200 });
        } else {
            // Insert
            const { rows } = await pool.query(
                `INSERT INTO donees (family_id, cnic, donee_name, father_name, address, status, amount) VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING id`,
                [family_id, cnic, donee_name, father_name, address, status, amount]
            );
            return new Response(JSON.stringify({ message: "Donee created successfully!", id: rows[0].id }), { status: 201 });
        }
    } catch (error) {
        if (error.code === '23505') {
            return new Response(JSON.stringify({ error: "CNIC already exists in the system." }), { status: 400 });
        }
        return new Response(JSON.stringify({ error: error.message }), { status: 500 });
    }
}
