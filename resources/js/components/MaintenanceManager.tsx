import { useEffect, useState } from 'react';

type Asset = { id: number; nomor_aset: string; jenis_barang: string };
type Maintenance = {
    id: number;
    asset_id: number;
    tanggal: string;
    jenis: string;
    deskripsi: string;
    status: string;
    biaya: string;
};

const emptyForm = {
    asset_id: 0,
    tanggal: new Date().toISOString().slice(0, 10),
    jenis: '',
    deskripsi: '',
    status: 'OPEN',
    biaya: '',
};

export default function MaintenanceManager() {
    const [items, setItems] = useState<Maintenance[]>([]);
    const [assets, setAssets] = useState<Asset[]>([]);
    const [form, setForm] = useState(emptyForm);
    const [editingId, setEditingId] = useState<number | null>(null);
    const [saving, setSaving] = useState(false);

    async function load() {
        const [m, a] = await Promise.all([
            fetch('/api/maintenances', { cache: 'no-store' }),
            fetch('/api/assets', { cache: 'no-store' }),
        ]);
        const md = await m.json();
        const ad = await a.json();
        setItems(md.items ?? []);
        setAssets(ad.items ?? []);
    }

    useEffect(() => {
        load();
    }, []);

    function reset() {
        setForm({
            ...emptyForm,
            tanggal: new Date().toISOString().slice(0, 10),
        });
        setEditingId(null);
    }

    async function save() {
        if (!form.asset_id || !form.tanggal || !form.jenis.trim()) {
            alert('Aset, tanggal, dan jenis wajib diisi.');
            return;
        }

        setSaving(true);

        try {
            const response = await fetch(
                editingId ? `/api/maintenances/${editingId}` : '/api/maintenances',
                {
                    method: editingId ? 'PUT' : 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(form),
                },
            );

            const data = await response.json();

            if (!response.ok || !data.ok) {
                throw new Error(data.error ?? 'Gagal menyimpan.');
            }

            reset();
            await load();
        } catch (error) {
            alert(error instanceof Error ? error.message : 'Gagal menyimpan.');
        } finally {
            setSaving(false);
        }
    }

    function edit(item: Maintenance) {
        setEditingId(item.id);
        setForm({
            asset_id: item.asset_id,
            tanggal: item.tanggal,
            jenis: item.jenis,
            deskripsi: item.deskripsi,
            status: item.status,
            biaya: item.biaya,
        });
    }

    async function remove(id: number) {
        if (!confirm('Hapus maintenance ini?')) return;

        const response = await fetch(`/api/maintenances/${id}`, {
            method: 'DELETE',
        });

        const data = await response.json();

        if (!response.ok || !data.ok) {
            alert(data.error ?? 'Gagal menghapus.');
            return;
        }

        await load();
    }

    const assetLabel = (id: number) => {
        const asset = assets.find((item) => item.id === id);
        return asset
            ? `${asset.nomor_aset || 'Tanpa nomor'} — ${asset.jenis_barang}`
            : `Asset #${id}`;
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-2xl font-black text-[#0F2018]">
                        Maintenance
                    </h2>
                    <p className="mt-1 text-sm text-black/50">
                        Kelola riwayat perawatan dan perbaikan aset.
                    </p>
                </div>

                <button
                    onClick={reset}
                    className="rounded-2xl bg-[#0F2018] px-5 py-3 text-sm font-bold text-white"
                >
                    {editingId ? 'Batal Edit' : 'Maintenance Baru'}
                </button>
            </div>

            <div className="rounded-3xl border border-black/10 bg-white p-5 shadow-sm">
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                    <Field label="Aset *">
                        <select
                            value={form.asset_id || ''}
                            onChange={(e) =>
                                setForm({
                                    ...form,
                                    asset_id: Number(e.target.value),
                                })
                            }
                            className={inputClass}
                        >
                            <option value="">Pilih aset</option>
                            {assets.map((asset) => (
                                <option key={asset.id} value={asset.id}>
                                    {assetLabel(asset.id)}
                                </option>
                            ))}
                        </select>
                    </Field>

                    <Field label="Tanggal *">
                        <input
                            type="date"
                            value={form.tanggal}
                            onChange={(e) =>
                                setForm({
                                    ...form,
                                    tanggal: e.target.value,
                                })
                            }
                            className={inputClass}
                        />
                    </Field>

                    <Field label="Jenis *">
                        <input
                            value={form.jenis}
                            onChange={(e) =>
                                setForm({
                                    ...form,
                                    jenis: e.target.value,
                                })
                            }
                            placeholder="Perbaikan / Servis / Preventif"
                            className={inputClass}
                        />
                    </Field>

                    <Field label="Status">
                        <select
                            value={form.status}
                            onChange={(e) =>
                                setForm({
                                    ...form,
                                    status: e.target.value,
                                })
                            }
                            className={inputClass}
                        >
                            <option>OPEN</option>
                            <option>PROCESS</option>
                            <option>DONE</option>
                            <option>CANCELLED</option>
                        </select>
                    </Field>

                    <Field label="Biaya">
                        <input
                            value={form.biaya}
                            onChange={(e) =>
                                setForm({
                                    ...form,
                                    biaya: e.target.value,
                                })
                            }
                            placeholder="250000"
                            className={inputClass}
                        />
                    </Field>

                    <div className="md:col-span-2 lg:col-span-3">
                        <label className="mb-2 block text-xs font-bold text-black/55">
                            Deskripsi
                        </label>
                        <textarea
                            value={form.deskripsi}
                            onChange={(e) =>
                                setForm({
                                    ...form,
                                    deskripsi: e.target.value,
                                })
                            }
                            rows={3}
                            className="w-full rounded-xl border border-[#C3C8C2] bg-white px-4 py-3 text-sm"
                        />
                    </div>
                </div>

                <div className="mt-4 flex justify-end gap-3">
                    {editingId && (
                        <button
                            onClick={reset}
                            className="rounded-xl border border-black/10 px-5 py-2.5 text-sm font-bold"
                        >
                            Batal
                        </button>
                    )}

                    <button
                        onClick={save}
                        disabled={saving}
                        className="rounded-xl bg-[#A8E63D] px-6 py-2.5 text-sm font-black text-[#0F2018] disabled:opacity-50"
                    >
                        {saving
                            ? 'Menyimpan...'
                            : editingId
                              ? 'Simpan Perubahan'
                              : 'Simpan Maintenance'}
                    </button>
                </div>
            </div>

            <div className="overflow-hidden rounded-3xl border border-black/10 bg-white shadow-sm">
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-[#F3F6F1] text-xs font-black uppercase text-black/50">
                            <tr>
                                <th className="px-5 py-4">Aset</th>
                                <th className="px-5 py-4">Tanggal</th>
                                <th className="px-5 py-4">Jenis</th>
                                <th className="px-5 py-4">Status</th>
                                <th className="px-5 py-4">Biaya</th>
                                <th className="px-5 py-4">Aksi</th>
                            </tr>
                        </thead>

                        <tbody className="divide-y divide-black/5">
                            {items.length === 0 ? (
                                <tr>
                                    <td
                                        colSpan={6}
                                        className="px-5 py-8 text-center text-black/40"
                                    >
                                        Belum ada maintenance.
                                    </td>
                                </tr>
                            ) : (
                                items.map((item) => (
                                    <tr
                                        key={item.id}
                                        className="hover:bg-[#F8FAF7]"
                                    >
                                        <td className="px-5 py-4 font-bold">
                                            {assetLabel(item.asset_id)}
                                        </td>
                                        <td className="px-5 py-4">
                                            {item.tanggal}
                                        </td>
                                        <td className="px-5 py-4">
                                            {item.jenis}
                                        </td>
                                        <td className="px-5 py-4">
                                            <span className="rounded-full bg-black/5 px-3 py-1 text-xs font-bold">
                                                {item.status}
                                            </span>
                                        </td>
                                        <td className="px-5 py-4">
                                            {item.biaya || '-'}
                                        </td>
                                        <td className="px-5 py-4">
                                            <button
                                                onClick={() => edit(item)}
                                                className="mr-2 rounded-lg bg-black/5 px-3 py-1.5 text-xs font-bold"
                                            >
                                                Edit
                                            </button>
                                            <button
                                                onClick={() =>
                                                    remove(item.id)
                                                }
                                                className="rounded-lg bg-red-50 px-3 py-1.5 text-xs font-bold text-red-600"
                                            >
                                                Hapus
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}

function Field({
    label,
    children,
}: {
    label: string;
    children: React.ReactNode;
}) {
    return (
        <div>
            <label className="mb-2 block text-xs font-bold text-black/55">
                {label}
            </label>
            {children}
        </div>
    );
}

const inputClass =
    'h-11 w-full rounded-xl border border-[#C3C8C2] bg-white px-4 text-sm outline-none focus:border-[#0F2018]';
