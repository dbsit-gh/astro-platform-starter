import { useState } from 'react';

interface StudentRecord {
    student_id: string;
    class: string;
    class_no: string;
    name_en: string;
    name_zh: string;
    game_data: string | null;
}

export default function StudentLookup() {
    const [studentId, setStudentId] = useState('');
    const [student, setStudent] = useState<StudentRecord | null>(null);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [submitSuccess, setSubmitSuccess] = useState(false);

    async function handleSearch(e: React.FormEvent) {
        e.preventDefault();
        if (!studentId.trim()) return;

        setLoading(true);
        setError('');
        setStudent(null);
        setSubmitSuccess(false);

        try {
            const res = await fetch(`/api/student?student_id=${encodeURIComponent(studentId.trim())}`);
            const data = await res.json();

            if (!res.ok) {
                setError(data.error || 'Failed to fetch student record');
                return;
            }

            setStudent(data);
        } catch {
            setError('Failed to connect to the server');
        } finally {
            setLoading(false);
        }
    }

    async function handleSubmit() {
        if (!student) return;

        setSubmitting(true);
        setSubmitSuccess(false);

        try {
            const res = await fetch('/api/student', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ student_id: student.student_id })
            });
            const data = await res.json();

            if (!res.ok) {
                setError(data.error || 'Failed to update record');
                return;
            }

            setStudent({ ...student, game_data: data.game_data });
            setSubmitSuccess(true);
        } catch {
            setError('Failed to connect to the server');
        } finally {
            setSubmitting(false);
        }
    }

    return (
        <div>
            <form onSubmit={handleSearch} className="flex flex-col gap-4 sm:flex-row sm:items-end">
                <div className="flex flex-col gap-2 grow">
                    <label htmlFor="student-id" className="text-sm font-medium text-gray-300">
                        Student ID
                    </label>
                    <input
                        id="student-id"
                        type="text"
                        value={studentId}
                        onChange={(e) => setStudentId(e.target.value)}
                        placeholder="Enter student ID"
                        className="px-4 py-3 text-white bg-gray-900 border border-gray-700 rounded focus:outline-none focus:border-primary"
                    />
                </div>
                <button type="submit" disabled={loading || !studentId.trim()} className="btn">
                    {loading ? 'Searching...' : 'Search'}
                </button>
            </form>

            {error && <div className="p-4 mt-6 text-red-300 bg-red-900/30 border border-red-800 rounded">{error}</div>}

            {student && (
                <div className="mt-8">
                    <div className="overflow-hidden border border-gray-700 rounded-lg">
                        <table className="w-full text-left">
                            <tbody>
                                <tr className="border-b border-gray-700">
                                    <td className="px-4 py-3 font-medium text-gray-400 bg-gray-900/50 w-36">Class</td>
                                    <td className="px-4 py-3">{student.class}</td>
                                </tr>
                                <tr className="border-b border-gray-700">
                                    <td className="px-4 py-3 font-medium text-gray-400 bg-gray-900/50">Class No</td>
                                    <td className="px-4 py-3">{student.class_no}</td>
                                </tr>
                                <tr className="border-b border-gray-700">
                                    <td className="px-4 py-3 font-medium text-gray-400 bg-gray-900/50">Name (EN)</td>
                                    <td className="px-4 py-3">{student.name_en}</td>
                                </tr>
                                <tr className="border-b border-gray-700">
                                    <td className="px-4 py-3 font-medium text-gray-400 bg-gray-900/50">Name (ZH)</td>
                                    <td className="px-4 py-3">{student.name_zh}</td>
                                </tr>
                                <tr>
                                    <td className="px-4 py-3 font-medium text-gray-400 bg-gray-900/50">Game Data</td>
                                    <td className="px-4 py-3">{student.game_data || '—'}</td>
                                </tr>
                            </tbody>
                        </table>
                    </div>

                    <div className="mt-6">
                        <button onClick={handleSubmit} disabled={submitting} className="btn btn-lg">
                            {submitting ? 'Submitting...' : 'Submit'}
                        </button>
                    </div>

                    {submitSuccess && (
                        <div className="p-4 mt-4 text-green-300 bg-green-900/30 border border-green-800 rounded">
                            Game data updated successfully.
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
