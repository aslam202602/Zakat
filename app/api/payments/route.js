import pool from '../../../lib/db';

export async function GET(request) {
    const { searchParams } = new URL(request.url);
    const start = searchParams.get('start');
    const end = searchParams.get('end');
    const donee_id = searchParams.get('donee_id');

    try {
        if (donee_id) {
            const { rows } = await pool.query(`SELECT * FROM payments WHERE donee_id = $1 ORDER BY payment_date DESC`, [donee_id]);
            return new Response(JSON.stringify(rows), { status: 200 });
        } else if (start && end) {
            const { rows } = await pool.query(
                `SELECT p.*, d.donee_name, d.cnic 
         FROM payments p 
         JOIN donees d ON p.donee_id = d.id 
         WHERE p.payment_date >= $1 AND p.payment_date <= $2 
         ORDER BY p.payment_date DESC`,
                [start, end]
            );
            return new Response(JSON.stringify(rows), { status: 200 });
        }
        return new Response(JSON.stringify([]), { status: 200 });
    } catch (error) {
        return new Response(JSON.stringify({ error: error.message }), { status: 500 });
    }
}

export async function POST(request) {
    try {
        const body = await request.json();
        const { donee_id, amount_paid, payment_date } = body;

        if (!donee_id || !amount_paid || !payment_date) {
            return new Response(JSON.stringify({ error: "Missing required fields" }), { status: 400 });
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
            return new Response(JSON.stringify({ error: "A payment for this donee has already been recorded for this month." }), { status: 400 });
        }

        await pool.query(
            `INSERT INTO payments (donee_id, amount_paid, payment_date) VALUES ($1, $2, $3)`,
            [donee_id, amount_paid, payment_date]
        );

        return new Response(JSON.stringify({ message: "Payment recorded successfully!" }), { status: 201 });
    } catch (error) {
        return new Response(JSON.stringify({ error: error.message }), { status: 500 });
    }
}
