import { useEffect, useMemo, useState } from 'react';

type User = {
    id: number;
    name: string;
    email: string;
    jabatan: string;
    departemen: string;
    status: string;
    role: string;
};

type UserForm = {
    name: string;
    email: string;
    jabatan: string;
    departemen: string;
    status: string;
    role: string;
    password: string;
};

const emptyForm: UserForm = {
    name: '',
    email: '',
    jabatan: '',
    departemen: '',
    status: 'aktif',
    role: 'user',
    password: '',
};

export default function UserManager() {
    const [users, setUsers] = useState<User[]>([]);
    const [form, setForm] = useState<UserForm>(emptyForm);
    const [editingId, setEditingId] = useState<number | null>(null);
    const [search, setSearch] = useState('');
    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');

    async function loadUsers() {
        setLoading(true);
        setError('');
        try {
            const response = await fetch('/api/users');
            const data = await response.json();
            if (!response.ok || !data.ok) throw new Error(data.message || 'Gagal memuat pengguna');
            setUsers(data.items || []);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Gagal memuat pengguna');
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        loadUsers();
    }, []);

    const filteredUsers = useMemo(() => {
        const keyword = search.trim().toLowerCase();
        if (!keyword) return users;
        return users.filter((user) =>
            [user.name, user.email, user.jabatan, user.departemen, user.role]
                .join(' ')
                .toLowerCase()
                .includes(keyword),
        );
    }, [users, search]);

    function resetForm() {
        setForm(emptyForm);
        setEditingId(null);
    }

    function editUser(user: User) {
        setEditingId(user.id);
        setForm({
            name: user.name,
            email: user.email,
            jabatan: user.jabatan,
            departemen: user.departemen,
            status: user.status || 'aktif',
            role: user.role || 'user',
            password: '',
        });
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    async function saveUser() {
        if (!form.name.trim() || !form.email.trim()) {
            setError('Nama dan email wajib diisi.');
            return;
        }
        if (!editingId && !form.password) {
            setError('Password wajib diisi saat membuat pengguna.');
            return;
        }

        setSaving(true);
        setError('');
        try {
            const response = await fetch(editingId ? `/api/users/${editingId}` : '/api/users', {
                method: editingId ? 'PUT' : 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(form),
            });
            const data = await response.json();
            if (!response.ok || !data.ok) throw new Error(data.message || 'Gagal menyimpan pengguna');
            await loadUsers();
            resetForm();
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Gagal menyimpan pengguna');
        } finally {
            setSaving(false);
        }
    }

    async function deleteUser(id: number) {
        if (!window.confirm('Hapus pengguna ini?')) return;
        try {
            const response = await fetch(`/api/users/${id}`, { method: 'DELETE' });
            const data = await response.json();
            if (!response.ok || !data.ok) throw new Error(data.message || 'Gagal menghapus pengguna');
            await loadUsers();
            if (editingId === id) resetForm();
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Gagal menghapus pengguna');
        }
    }

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold text-slate-900">Pengguna</h1>
                <p className="mt-1 text-sm text-slate-500">Kelola akun dan data pengguna inventaris.</p>
            </div>

            <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="mb-4 flex items-center justify-between">
                    <h2 className="font-semibold text-slate-900">{editingId ? 'Edit Pengguna' : 'Tambah Pengguna'}</h2>
                    {editingId && (
                        <button onClick={resetForm} className="rounded-2xl px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100">Batal</button>
                    )}
                </div>

                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                    {(['name', 'email', 'jabatan', 'departemen'] as const).map((field) => (
                        <input
                            key={field}
                            value={form[field]}
                            onChange={(e) => setForm({ ...form, [field]: e.target.value })}
                            placeholder={field === 'name' ? 'Nama' : field === 'email' ? 'Email' : field === 'jabatan' ? 'Jabatan' : 'Departemen'}
                            className="rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-lime-500"
                        />
                    ))}

                    <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className="rounded-2xl border border-slate-200 px-4 py-3 text-sm">
                        <option value="aktif">Aktif</option>
                        <option value="nonaktif">Nonaktif</option>
                    </select>

                    <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} className="rounded-2xl border border-slate-200 px-4 py-3 text-sm">
                        <option value="user">User</option>
                        <option value="admin">Admin</option>
                    </select>

                    <input
                        type="password"
                        value={form.password}
                        onChange={(e) => setForm({ ...form, password: e.target.value })}
                        placeholder={editingId ? 'Password baru (opsional)' : 'Password'}
                        className="rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-lime-500"
                    />

                    <button onClick={saveUser} disabled={saving} className="rounded-2xl bg-lime-500 px-5 py-3 text-sm font-semibold text-slate-950 hover:bg-lime-400 disabled:opacity-50">
                        {saving ? 'Menyimpan...' : editingId ? 'Simpan Perubahan' : 'Tambah Pengguna'}
                    </button>
                </div>

                {error && <div className="mt-4 rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-600">{error}</div>}
            </div>

            <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="mb-4 flex items-center justify-between gap-4">
                    <h2 className="font-semibold text-slate-900">Daftar Pengguna</h2>
                    <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Cari pengguna..." className="w-full max-w-xs rounded-2xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-lime-500" />
                </div>

                {loading ? (
                    <div className="py-10 text-center text-sm text-slate-500">Memuat pengguna...</div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead>
                                <tr className="border-b border-slate-100 text-slate-500">
                                    <th className="px-3 py-3">Nama</th>
                                    <th className="px-3 py-3">Email</th>
                                    <th className="px-3 py-3">Jabatan</th>
                                    <th className="px-3 py-3">Departemen</th>
                                    <th className="px-3 py-3">Status</th>
                                    <th className="px-3 py-3">Role</th>
                                    <th className="px-3 py-3 text-right">Aksi</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredUsers.map((user) => (
                                    <tr key={user.id} className="border-b border-slate-50">
                                        <td className="px-3 py-3 font-medium text-slate-900">{user.name}</td>
                                        <td className="px-3 py-3 text-slate-600">{user.email}</td>
                                        <td className="px-3 py-3 text-slate-600">{user.jabatan || '-'}</td>
                                        <td className="px-3 py-3 text-slate-600">{user.departemen || '-'}</td>
                                        <td className="px-3 py-3">{user.status || '-'}</td>
                                        <td className="px-3 py-3">{user.role || '-'}</td>
                                        <td className="px-3 py-3 text-right">
                                            <button onClick={() => editUser(user)} className="mr-2 rounded-xl px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100">Edit</button>
                                            <button onClick={() => deleteUser(user.id)} className="rounded-xl px-3 py-2 text-xs font-medium text-red-600 hover:bg-red-50">Hapus</button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
}
