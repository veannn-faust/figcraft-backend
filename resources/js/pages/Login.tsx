import { useState } from 'react';

export default function Login() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [remember, setRemember] = useState(true);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            const response = await fetch('/api/auth/login', {
                method: 'POST',
                credentials: 'same-origin',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password, remember }),
            });

            const data = await response.json();

            if (!response.ok || !data.ok) {
                throw new Error(data.message || 'Email atau password salah.');
            }

            window.location.href = '/';
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Login gagal.');
        } finally {
            setLoading(false);
        }
    }

    return (
        <main className='min-h-screen flex items-center justify-center bg-[#f3f5e9] px-5 py-10'>
            <section className='w-full max-w-md rounded-[2rem] bg-white p-8 shadow-xl shadow-[#243b2b]/10 sm:p-10'>
                <div className='mb-8 text-center'>
                    <div className='mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-3xl bg-lime-300 text-2xl font-black text-green-950'>T</div>
                    <h1 className='text-2xl font-black tracking-[0.18em] text-green-950'>TRIATAMA</h1>
                    <p className='mt-2 text-sm text-gray-500'>PT. Triata Mulia Indonesia</p>
                    <h2 className='mt-8 text-xl font-bold text-gray-800'>Selamat Datang</h2>
                    <p className='mt-1 text-sm text-gray-500'>Masuk ke sistem inventaris Anda</p>
                </div>

                <form onSubmit={handleSubmit} className='space-y-5'>
                    <div>
                        <label className='mb-2 block text-sm font-semibold text-gray-700'>Email</label>
                        <input type='email' value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete='username' placeholder='nama@perusahaan.com' className='w-full rounded-2xl border border-gray-200 bg-[#fafbf6] px-4 py-3 outline-none transition focus:border-lime-500 focus:ring-2 focus:ring-lime-200' />
                    </div>
                    <div>
                        <label className='mb-2 block text-sm font-semibold text-gray-700'>Password</label>
                        <input type='password' value={password} onChange={(e) => setPassword(e.target.value)} required autoComplete='current-password' placeholder='Masukkan password' className='w-full rounded-2xl border border-gray-200 bg-[#fafbf6] px-4 py-3 outline-none transition focus:border-lime-500 focus:ring-2 focus:ring-lime-200' />
                    </div>
                    <label className='flex items-center gap-2 text-sm text-gray-600'>
                        <input type='checkbox' checked={remember} onChange={(e) => setRemember(e.target.checked)} className='h-4 w-4 accent-lime-600' />
                        Ingat saya
                    </label>
                    {error && <p className='rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700'>{error}</p>}
                    <button type='submit' disabled={loading} className='w-full rounded-2xl bg-lime-400 px-5 py-3.5 font-bold text-green-950 shadow-lg shadow-lime-200 transition hover:bg-lime-300 disabled:cursor-not-allowed disabled:opacity-60'>
                        {loading ? 'Memproses...' : 'Masuk ke Dashboard'}
                    </button>
                </form>
                <p className='mt-8 text-center text-xs text-gray-400'>TRIATAMA INVENTORY SYSTEM</p>
            </section>
        </main>
    );
}