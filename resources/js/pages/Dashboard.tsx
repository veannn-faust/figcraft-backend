import { Head } from '@inertiajs/react';
import { useCallback, useEffect, useMemo, useState } from 'react';

type InventoryItem = {
    id: number;
    name: string;
    category: string;
    stock: number;
    minimum_stock: number;
    unit: string;
    status: string;
};

const emptyForm = {
    name: '',
    category: '',
    stock: 0,
    minimum_stock: 0,
    unit: 'pcs',
};

type ItemForm = typeof emptyForm;

function getStatus(item: InventoryItem) {
    if (item.stock <= 0) return 'Out of Stock';
    if (item.stock < item.minimum_stock) return 'Low Stock';
    return 'In Stock';
}

const numberFormat = (value: number) =>
    new Intl.NumberFormat('id-ID').format(value);

export default function Dashboard() {
    const [items, setItems] = useState<InventoryItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [search, setSearch] = useState('');
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');
    const [modal, setModal] = useState<'add' | 'edit' | 'stock' | null>(null);
    const [selected, setSelected] = useState<InventoryItem | null>(null);
    const [form, setForm] = useState<ItemForm>(emptyForm);
    const [quantity, setQuantity] = useState(1);

    const loadItems = useCallback(async () => {
        setLoading(true);
        try {
            const response = await fetch('/api/inventory');
            if (!response.ok) throw new Error('Gagal mengambil data inventory');

            const data = await response.json();
            setItems(data.items ?? []);
            setError('');
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Gagal memuat data');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        void loadItems();
    }, [loadItems]);

    const stats = useMemo(() => ({
        total: items.reduce((sum, item) => sum + Number(item.stock), 0),
        low: items.filter(item => getStatus(item) === 'Low Stock').length,
        categories: new Set(items.map(item => item.category)).size,
        empty: items.filter(item => getStatus(item) === 'Out of Stock').length,
    }), [items]);

    const filtered = items.filter(item =>
        `${item.name} ${item.category} ${getStatus(item)}`
            .toLowerCase()
            .includes(search.toLowerCase())
    );

    function openAdd() {
        setSelected(null);
        setForm(emptyForm);
        setModal('add');
    }

    function openEdit(item: InventoryItem) {
        setSelected(item);
        setForm({
            name: item.name,
            category: item.category,
            stock: item.stock,
            minimum_stock: item.minimum_stock,
            unit: item.unit,
        });
        setModal('edit');
    }

    async function saveItem(event: React.FormEvent) {
        event.preventDefault();
        setSaving(true);
        setError('');

        try {
            const editing = modal === 'edit' && selected;

            const response = await fetch(
                editing ? `/api/inventory/${selected.id}` : '/api/inventory',
                {
                    method: editing ? 'PUT' : 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(form),
                }
            );

            const data = await response.json();
            if (!response.ok || data.ok === false) {
                throw new Error(data.error || 'Gagal menyimpan barang');
            }

            setModal(null);
            setMessage(editing ? 'Barang berhasil diperbarui.' : 'Barang berhasil ditambahkan.');
            await loadItems();
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Terjadi kesalahan');
        } finally {
            setSaving(false);
        }
    }

    async function stockIn(event: React.FormEvent) {
        event.preventDefault();
        if (!selected) return;

        setSaving(true);
        setError('');

        try {
            const response = await fetch(
                `/api/inventory/${selected.id}/stock-in`,
                {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ quantity }),
                }
            );

            const data = await response.json();
            if (!response.ok || data.ok === false) {
                throw new Error(data.error || 'Stock In gagal');
            }

            setModal(null);
            setMessage('Stok berhasil ditambahkan.');
            await loadItems();
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Terjadi kesalahan');
        } finally {
            setSaving(false);
        }
    }

    async function deleteItem(item: InventoryItem) {
        if (!window.confirm(`Hapus ${item.name}?`)) return;

        try {
            const response = await fetch(`/api/inventory/${item.id}`, {
                method: 'DELETE',
            });

            const data = await response.json();
            if (!response.ok || data.ok === false) {
                throw new Error(data.error || 'Gagal menghapus barang');
            }

            setMessage('Barang berhasil dihapus.');
            await loadItems();
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Gagal menghapus');
        }
    }

    async function syncFigCraft() {
        setSaving(true);
        setError('');

        try {
            const response = await fetch('/api/figcraft/dashboard/sync', {
                method: 'POST',
            });

            const data = await response.json();
            if (!response.ok || data.ok === false) {
                throw new Error(data.error || 'Sinkronisasi gagal');
            }

            setMessage('Dashboard FigCraft berhasil disinkronkan.');
            await loadItems();
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Sinkronisasi gagal');
        } finally {
            setSaving(false);
        }
    }

    return (
        <>
            <Head title="Inventory Dashboard" />

            <main className="min-h-screen bg-[#f5f1e8] px-4 py-7 text-[#24332b] sm:px-8">
                <div className="mx-auto max-w-7xl">

                    <header className="mb-8 flex flex-wrap items-center justify-between gap-4 rounded-[28px] bg-white p-6 shadow-sm">
                        <div className="flex items-center gap-4">
                            <div className="flex h-14 w-14 items-center justify-center overflow-hidden rounded-2xl bg-white">
                                <img
                                    src="/triatama-logo.png"
                                    alt="TRIATAMA"
                                    className="h-full w-full object-contain"
                                />
                            </div>
                            <div>
                                <h1 className="text-xl font-extrabold sm:text-2xl">
                                    PT. Triata Mulia Indonesia
                                </h1>
                                <p className="text-sm text-gray-500">
                                    Inventory Management Dashboard
                                </p>
                            </div>
                        </div>

                        <div className="flex gap-2">
                            <button
                                onClick={() => void loadItems()}
                                className="rounded-full border px-5 py-3 text-sm font-bold"
                            >
                                Refresh
                            </button>
                            <button
                                onClick={() => void syncFigCraft()}
                                disabled={saving}
                                className="rounded-full bg-[#24332b] px-5 py-3 text-sm font-bold text-white disabled:opacity-50"
                            >
                                Sync FigCraft
                            </button>
                        </div>
                    </header>

                    {message && (
                        <div className="mb-5 rounded-2xl bg-green-100 p-4 text-sm font-semibold text-green-800">
                            {message}
                        </div>
                    )}

                    {error && (
                        <div className="mb-5 rounded-2xl bg-red-100 p-4 text-sm text-red-800">
                            {error}
                        </div>
                    )}

                    <section className="mb-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                        <StatCard title="Total Inventory" value={`${numberFormat(stats.total)} pcs`} color="bg-[#b7f34a]" />
                        <StatCard title="Low Stock" value={String(stats.low)} color="bg-[#ffe58a]" />
                        <StatCard title="Categories" value={String(stats.categories)} color="bg-[#c7f9e9]" />
                        <StatCard title="Out of Stock" value={String(stats.empty)} color="bg-[#ffb4ab]" />
                    </section>

                    <section className="mb-8">
                        <h2 className="mb-4 text-2xl font-extrabold">Inventory Overview</h2>

                        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                            {Array.from(new Set(items.map(item => item.category))).map(category => {
                                const total = items
                                    .filter(item => item.category === category)
                                    .reduce((sum, item) => sum + item.stock, 0);

                                return (
                                    <div key={category} className="rounded-[25px] bg-white p-6 shadow-sm">
                                        <p className="text-sm font-semibold text-gray-500">{category}</p>
                                        <p className="mt-3 text-3xl font-black">{numberFormat(total)}</p>
                                        <p className="mt-1 text-xs text-gray-400">Total unit stok</p>
                                        <div className="mt-4 h-2 overflow-hidden rounded-full bg-gray-100">
                                            <div
                                                className="h-full rounded-full bg-[#a8df43]"
                                                style={{ width: `${stats.total ? total / stats.total * 100 : 0}%` }}
                                            />
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </section>

                    <section className="rounded-[28px] bg-white p-6 shadow-sm">
                        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
                            <div>
                                <h2 className="text-2xl font-extrabold">Recent Inventory</h2>
                                <p className="mt-1 text-sm text-gray-500">Kelola data persediaan barang</p>
                            </div>

                            <button
                                onClick={openAdd}
                                className="rounded-full bg-[#b7f34a] px-6 py-3 text-sm font-bold"
                            >
                                + Add Inventory
                            </button>
                        </div>

                        <input
                            value={search}
                            onChange={event => setSearch(event.target.value)}
                            placeholder="Cari barang atau kategori..."
                            className="mb-5 w-full rounded-2xl border bg-[#fafbf8] px-4 py-3 text-sm outline-none sm:max-w-md"
                        />

                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[700px] text-left text-sm">
                                <thead className="text-xs uppercase text-gray-400">
                                    <tr>
                                        <th className="p-4">Item</th>
                                        <th className="p-4">Category</th>
                                        <th className="p-4">Stock</th>
                                        <th className="p-4">Minimum</th>
                                        <th className="p-4">Status</th>
                                        <th className="p-4 text-right">Actions</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {loading ? (
                                        <tr><td colSpan={6} className="p-8 text-center">Loading...</td></tr>
                                    ) : filtered.length === 0 ? (
                                        <tr><td colSpan={6} className="p-8 text-center">Data tidak ditemukan.</td></tr>
                                    ) : filtered.map(item => {
                                        const status = getStatus(item);

                                        return (
                                            <tr key={item.id} className="border-t border-gray-100">
                                                <td className="p-4 font-bold">{item.name}</td>
                                                <td className="p-4 text-gray-500">{item.category}</td>
                                                <td className="p-4 font-semibold">{numberFormat(item.stock)} {item.unit}</td>
                                                <td className="p-4">{numberFormat(item.minimum_stock)} {item.unit}</td>
                                                <td className="p-4">
                                                    <span className={`rounded-full px-3 py-2 text-xs font-bold ${
                                                        status === 'In Stock'
                                                            ? 'bg-green-100 text-green-700'
                                                            : status === 'Low Stock'
                                                                ? 'bg-yellow-100 text-yellow-700'
                                                                : 'bg-red-100 text-red-700'
                                                    }`}>
                                                        {status}
                                                    </span>
                                                </td>
                                                <td className="p-4">
                                                    <div className="flex justify-end gap-2">
                                                        <button
                                                            onClick={() => {
                                                                setSelected(item);
                                                                setQuantity(1);
                                                                setModal('stock');
                                                            }}
                                                            className="rounded-full bg-green-100 px-3 py-2 text-xs font-bold text-green-800"
                                                        >
                                                            Stock In
                                                        </button>
                                                        <button
                                                            onClick={() => openEdit(item)}
                                                            className="rounded-full bg-gray-100 px-3 py-2 text-xs font-bold"
                                                        >
                                                            Edit
                                                        </button>
                                                        <button
                                                            onClick={() => void deleteItem(item)}
                                                            className="rounded-full bg-red-100 px-3 py-2 text-xs font-bold text-red-700"
                                                        >
                                                            Delete
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>

                        <p className="mt-4 text-xs text-gray-400">
                            Menampilkan {filtered.length} dari {items.length} barang
                        </p>
                    </section>

                    <footer className="py-8 text-center text-xs text-gray-400">
                        TRIATAMA · Inventory Management System
                    </footer>
                </div>
            </main>

            {modal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
                    <div className="w-full max-w-lg rounded-[28px] bg-white p-7 shadow-xl">
                        <div className="mb-6 flex items-center justify-between">
                            <h3 className="text-xl font-extrabold">
                                {modal === 'add' ? 'Add Inventory' : modal === 'edit' ? 'Edit Inventory' : 'Stock In'}
                            </h3>
                            <button onClick={() => setModal(null)} className="text-2xl">×</button>
                        </div>

                        {modal === 'stock' ? (
                            <form onSubmit={stockIn} className="space-y-5">
                                <p className="text-sm text-gray-500">{selected?.name}</p>
                                <label className="block text-sm font-semibold">
                                    Jumlah stok masuk
                                    <input
                                        type="number"
                                        min="1"
                                        required
                                        value={quantity}
                                        onChange={event => setQuantity(Number(event.target.value))}
                                        className="mt-2 w-full rounded-2xl border p-3"
                                    />
                                </label>
                                <button disabled={saving} className="w-full rounded-full bg-[#b7f34a] p-3 font-bold">
                                    {saving ? 'Menyimpan...' : 'Simpan Stock In'}
                                </button>
                            </form>
                        ) : (
                            <form onSubmit={saveItem} className="space-y-4">
                                <FormField label="Nama barang" value={form.name} onChange={value => setForm({ ...form, name: value })} />
                                <FormField label="Kategori" value={form.category} onChange={value => setForm({ ...form, category: value })} />
                                <div className="grid grid-cols-2 gap-3">
                                    <FormField label="Jumlah stok" type="number" value={String(form.stock)} onChange={value => setForm({ ...form, stock: Number(value) })} />
                                    <FormField label="Minimum stok" type="number" value={String(form.minimum_stock)} onChange={value => setForm({ ...form, minimum_stock: Number(value) })} />
                                </div>
                                <FormField label="Satuan" value={form.unit} onChange={value => setForm({ ...form, unit: value })} />
                                <button disabled={saving} className="w-full rounded-full bg-[#b7f34a] p-3 font-bold">
                                    {saving ? 'Menyimpan...' : 'Simpan Barang'}
                                </button>
                            </form>
                        )}
                    </div>
                </div>
            )}
        </>
    );
}

function StatCard({ title, value, color }: { title: string; value: string; color: string }) {
    return (
        <div className={`${color} rounded-[28px] p-6 shadow-sm`}>
            <p className="text-sm font-semibold">{title}</p>
            <p className="mt-5 text-3xl font-black">{value}</p>
        </div>
    );
}

function FormField({
    label,
    value,
    onChange,
    type = 'text',
}: {
    label: string;
    value: string;
    onChange: (value: string) => void;
    type?: string;
}) {
    return (
        <label className="block text-sm font-semibold">
            {label}
            <input
                type={type}
                required={type === 'text'}
                value={value}
                onChange={event => onChange(event.target.value)}
                className="mt-2 w-full rounded-2xl border p-3 font-normal outline-none focus:border-[#9bcf43]"
            />
        </label>
    );
}