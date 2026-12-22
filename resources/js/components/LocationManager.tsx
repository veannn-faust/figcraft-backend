import { useEffect, useState } from 'react';

type Location = {
    id: number;
    nama: string;
    kode: string;
    keterangan: string;
};

export default function LocationManager() {
    const [items, setItems] = useState<Location[]>([]);
    const [search, setSearch] = useState('');
    const [nama, setNama] = useState('');
    const [kode, setKode] = useState('');
    const [keterangan, setKeterangan] = useState('');
    const [editing, setEditing] = useState<Location | null>(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    async function load() {
        const response = await fetch('/api/locations', { cache: 'no-store' });
        const data = await response.json();
        if (data.ok) setItems(data.items ?? []);
        setLoading(false);
    }

    useEffect(() => { void load(); }, []);

    function resetForm() {
        setNama(''); setKode(''); setKeterangan(''); setEditing(null);
    }

    function edit(item: Location) {
        setEditing(item); setNama(item.nama); setKode(item.kode || ''); setKeterangan(item.keterangan || '');
    }

    async function save() {
        if (!nama.trim() || saving) return;
        setSaving(true);
        const response = await fetch(editing ? '/api/locations/' + editing.id : '/api/locations', {
            method: editing ? 'PUT' : 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ nama, kode, keterangan }),
        });
        const data = await response.json();
        setSaving(false);
        if (!response.ok || !data.ok) { alert(data.message || 'Gagal menyimpan lokasi'); return; }
        resetForm(); await load();
    }

    async function remove(id: number) {
        if (!confirm('Hapus lokasi ini?')) return;
        const response = await fetch('/api/locations/' + id, { method: 'DELETE' });
        const data = await response.json();
        if (!response.ok || !data.ok) { alert(data.message || 'Gagal menghapus lokasi'); return; }
        await load();
    }

    const filtered = items.filter((item) => (item.nama + ' ' + item.kode).toLowerCase().includes(search.toLowerCase()));

    return (
        <div className='space-y-5'>
            <div className='rounded-[24px] border border-[#C3C8C2] bg-[#FFFDF7] p-5 sm:p-6'>
                <div className='mb-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between'>
                    <div><h3 className='text-lg font-black text-[#0F2018]'>Master Lokasi</h3><p className='text-sm text-black/50'>{items.length} lokasi terdaftar.</p></div>
                    <button type='button' onClick={resetForm} className='rounded-xl bg-[#B7F34A] px-4 py-2.5 text-sm font-black text-[#0F2018]'>+ Tambah Lokasi</button>
                </div>
                <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder='Cari lokasi atau kode...' className='mb-5 h-11 w-full rounded-xl border border-[#C3C8C2] bg-white px-4 text-sm outline-none' />
                <div className='grid gap-3'>
                    {loading ? <div className='py-8 text-center text-sm text-black/40'>Memuat...</div> : filtered.map((item) => (
                        <div key={item.id} className='flex flex-col gap-3 rounded-2xl border border-[#C3C8C2] bg-white p-4 sm:flex-row sm:items-center sm:justify-between'>
                            <div><div className='flex items-center gap-2'><span className='font-black text-[#0F2018]'>{item.nama}</span><span className='rounded-full bg-[#E8F4EA] px-2 py-1 text-[10px] font-black'>{item.kode || '-'}</span></div><div className='text-sm text-black/50'>{item.keterangan || 'Tanpa keterangan'}</div></div>
                            <div className='flex gap-2'><button type='button' onClick={() => edit(item)} className='rounded-lg bg-[#E8F4EA] px-3 py-2 text-xs font-bold text-[#17583F]'>Edit</button><button type='button' onClick={() => remove(item.id)} className='rounded-lg bg-[#FFE8E5] px-3 py-2 text-xs font-bold text-[#9B3025]'>Hapus</button></div>
                        </div>
                    ))}
                    {!loading && filtered.length === 0 && <div className='py-8 text-center text-sm text-black/40'>Belum ada lokasi.</div>}
                </div>
            </div>
            {(editing || nama || kode || keterangan) && (
                <div className='rounded-[24px] border border-[#C3C8C2] bg-[#FFFDF7] p-5 sm:p-6'>
                    <h3 className='mb-4 font-black text-[#0F2018]'>{editing ? 'Edit Lokasi' : 'Tambah Lokasi'}</h3>
                    <div className='grid gap-4 sm:grid-cols-3'>
                        <input value={nama} onChange={(e) => setNama(e.target.value)} placeholder='Nama lokasi' className='h-11 rounded-xl border border-[#C3C8C2] bg-white px-4 text-sm outline-none' />
                        <input value={kode} onChange={(e) => setKode(e.target.value)} placeholder='Kode' className='h-11 rounded-xl border border-[#C3C8C2] bg-white px-4 text-sm outline-none' />
                        <input value={keterangan} onChange={(e) => setKeterangan(e.target.value)} placeholder='Keterangan' className='h-11 rounded-xl border border-[#C3C8C2] bg-white px-4 text-sm outline-none' />
                    </div>
                    <div className='mt-4 flex gap-2'><button type='button' onClick={save} disabled={saving} className='rounded-xl bg-[#0F2018] px-5 py-2.5 text-sm font-bold text-white disabled:opacity-50'>{saving ? 'Menyimpan...' : 'Simpan'}</button><button type='button' onClick={resetForm} className='rounded-xl border border-[#C3C8C2] px-5 py-2.5 text-sm font-bold'>Batal</button></div>
                </div>
            )}
        </div>
    );
}
