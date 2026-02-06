import type { APIRoute } from 'astro';
import { neon } from '@netlify/neon';

export const prerender = false;

export const GET: APIRoute = async ({ url }) => {
    const studentId = url.searchParams.get('student_id');
    if (!studentId) {
        return new Response(JSON.stringify({ error: 'student_id is required' }), {
            status: 400,
            headers: { 'Content-Type': 'application/json' }
        });
    }

    try {
        const sql = neon();
        const rows = await sql('SELECT student_id, class, class_no, name_en, name_zh, game_data FROM student_data WHERE student_id = $1', [studentId]);

        if (rows.length === 0) {
            return new Response(JSON.stringify({ error: 'Student not found' }), {
                status: 404,
                headers: { 'Content-Type': 'application/json' }
            });
        }

        return new Response(JSON.stringify(rows[0]), {
            status: 200,
            headers: { 'Content-Type': 'application/json' }
        });
    } catch (err) {
        const message = err instanceof Error ? err.message : 'Unknown error';
        return new Response(JSON.stringify({ error: message }), {
            status: 500,
            headers: { 'Content-Type': 'application/json' }
        });
    }
};

export const POST: APIRoute = async ({ request }) => {
    try {
        const body = await request.json();
        const { student_id } = body;

        if (!student_id) {
            return new Response(JSON.stringify({ error: 'student_id is required' }), {
                status: 400,
                headers: { 'Content-Type': 'application/json' }
            });
        }

        const sql = neon();
        const now = new Date().toISOString();
        await sql('UPDATE student_data SET game_data = $1 WHERE student_id = $2', [now, student_id]);

        return new Response(JSON.stringify({ success: true, game_data: now }), {
            status: 200,
            headers: { 'Content-Type': 'application/json' }
        });
    } catch (err) {
        const message = err instanceof Error ? err.message : 'Unknown error';
        return new Response(JSON.stringify({ error: message }), {
            status: 500,
            headers: { 'Content-Type': 'application/json' }
        });
    }
};
