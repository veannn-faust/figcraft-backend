import { useEffect, useState } from 'react';

type Category = {
    id: number;
    nama: string;
    deskripsi: string;
};

export default function CategoryManager() {
    const [items, setItems] = useState<Category[]>([]);
    const [search, setSearch] = useState('');
    const [nama, setNama] = useState('');
    const [deskripsi, setDeskripsi] = useState('');
    const [editing, setEditing] = useState<Category | null>(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    async function load() {
        const response = await fetch('/api/categories', { cache: 'no-store' });
        const data = await response.json();
        if (data.ok) setItems(data.items ?? []);
        setLoading(false);
    }

    useEffect(() => { void load(); }, []);

    function resetForm() {
        setNama('');
        setDeskripsi('');
        setEditing(null);
    }

    function edit(item: Category) {
        setEditing(item);
        setNama(item.nama);
        setDeskripsi(item.deskripsi || '');
    }

    async function save() {
        if (!nama.trim() || saving) return;
        setSaving(true);
        const response = await fetch(editing ? '/api/categories/' + editing.id : '/api/categories', {
            method: editing ? 'PUT' : 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ nama, deskripsi }),
        });
        const data = await response.json();
        setSaving(false);
        if (!response.ok || !data.ok) { alert(data.message || 'Gagal menyimpan kategori'); return; }
        resetForm();
        await load();
    }

    async function remove(id: number) {
        if (!confirm('Hapus kategori ini?')) return;
        const response = await fetch('/api/categories/' + id, { method: 'DELETE' });
        const data = await response.json();
        if (!response.ok || !data.ok) { alert(data.message || 'Gagal menghapus kategori'); return; }
        await load();
    }

    const filtered = items.filter((item) => item.nama.toLowerCase().includes(search.toLowerCase()));

    return (
        <div className='space-y-5'>
            <div className='rounded-[24px] border border-[#C3C8C2] bg-[#FFFDF7] p-5 sm:p-6'>
                <div className='mb-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between'>
                    <div>
                        <h3 className='text-lg font-black text-[#0F2018]'>Master Kategori</h3>
                        <p className='text-sm text-black/50'>{items.length} kategori terdaftar.</p>
                    </div>
                    <button type='button' onClick={resetForm} className='rounded-xl bg-[#B7F34A] px-4 py-2.5 text-sm font-black text-[#0F2018]'>
                        + Tambah Kategori
                    </button>
                </div>

                <div className='mb-5'>
                    <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder='Cari kategori...' className='h-11 w-full rounded-xl border border-[#C3C8C2] bg-white px-4 text-sm outline-none focus:border-[#0F2018]' />
                </div>

                <div className='grid gap-3'>
                    {loading ? <div className='py-8 text-center text-sm text-black/40'>Memuat...</div> : filtered.map((item) => (
                        <div key={item.id} className='flex flex-col gap-3 rounded-2xl border border-[#C3C8C2] bg-white p-4 sm:flex-row sm:items-center sm:justify-between'>
                            <div>
                                <div className='font-black text-[#0F2018]'>{item.nama}</div>
                                <div className='text-sm text-black/50'>{item.deskripsi || 'Tanpa deskripsi'}</div>
                            </div>
                            <div className='flex gap-2'>
                                <button type='button' onClick={() => edit(item)} className='rounded-lg bg-[#E8F4EA] px-3 py-2 text-xs font-bold text-[#17583F]'>Edit</button>
                                <button type='button' onClick={() => remove(item.id)} className='rounded-lg bg-[#FFE8E5] px-3 py-2 text-xs font-bold text-[#9B3025]'>Hapus</button>
                            </div>
                        </div>
                    ))}
                    {!loading && filtered.length === 0 && <div className='py-8 text-center text-sm text-black/40'>Belum ada kategori.</div>}
                </div>
            </div>

            {(editing || nama || deskripsi) && (
                <div className='rounded-[24px] border border-[#C3C8C2] bg-[#FFFDF7] p-5 sm:p-6'>
                    <h3 className='mb-4 font-black text-[#0F2018]'>{editing ? 'Edit Kategori' : 'Tambah Kategori'}</h3>
                    <div className='grid gap-4 sm:grid-cols-2'>
                        <input value={nama} onChange={(e) => setNama(e.target.value)} placeholder='Nama kategori' className='h-11 rounded-xl border border-[#C3C8C2] bg-white px-4 text-sm outline-none' />
                        <input value={deskripsi} onChange={(e) => setDeskripsi(e.target.value)} placeholder='Deskripsi' className='h-11 rounded-xl border border-[#C3C8C2] bg-white px-4 text-sm outline-none' />
                    </div>
                    <div className='mt-4 flex gap-2'>
                        <button type='button' onClick={save} disabled={saving} className='rounded-xl bg-[#0F2018] px-5 py-2.5 text-sm font-bold text-white disabled:opacity-50'>{saving ? 'Menyimpan...' : 'Simpan'}</button>
                        <button type='button' onClick={resetForm} className='rounded-xl border border-[#C3C8C2] px-5 py-2.5 text-sm font-bold'>Batal</button>
                    </div>
                </div>
            )}
        </div>
    );
}
