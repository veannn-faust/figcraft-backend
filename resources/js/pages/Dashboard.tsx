import { useEffect, useMemo, useState } from 'react';

type Asset = {
    id: number;
    nomor_aset: string;
    jenis_barang: string;
    tempat: string;
    pengguna: string;
    kondisi: string;
};

type AssetForm = {
    nomor_aset: string;
    jenis_barang: string;
    tempat: string;
    pengguna: string;
    kondisi: string;
};

type MenuKey =
    | 'dashboard'
    | 'inventaris'
    | 'kategori'
    | 'lokasi'
    | 'pengguna'
    | 'maintenance'
    | 'laporan'
    | 'settings';

const emptyForm: AssetForm = {
    nomor_aset: '',
    jenis_barang: '',
    tempat: '',
    pengguna: '',
    kondisi: 'BAIK',
};

function Icon({ name, size = 20 }: { name: string; size?: number }) {
    const paths: Record<string, React.ReactNode> = {
        dashboard: (
            <>
                <rect x="3" y="3" width="7" height="7" rx="1" />
                <rect x="14" y="3" width="7" height="7" rx="1" />
                <rect x="3" y="14" width="7" height="7" rx="1" />
                <rect x="14" y="14" width="7" height="7" rx="1" />
            </>
        ),
        box: (
            <>
                <path d="m21 8-9-5-9 5 9 5 9-5Z" />
                <path d="M3 8v8l9 5 9-5V8" />
                <path d="M12 13v8" />
            </>
        ),
        category: (
            <>
                <rect x="3" y="3" width="7" height="7" rx="1" />
                <rect x="14" y="3" width="7" height="7" rx="1" />
                <rect x="3" y="14" width="7" height="7" rx="1" />
                <rect x="14" y="14" width="7" height="7" rx="1" />
            </>
        ),
        location: (
            <>
                <path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z" />
                <circle cx="12" cy="10" r="2.5" />
            </>
        ),
        users: (
            <>
                <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                <circle cx="9" cy="7" r="4" />
                <path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
            </>
        ),
        maintenance: (
            <>
                <path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4L21 6l-3-3-3.3 3.3Z" />
            </>
        ),
        report: (
            <>
                <path d="M4 19V5" />
                <path d="M4 18h17" />
                <path d="m7 15 3-4 3 2 5-6" />
            </>
        ),
        settings: (
            <>
                <circle cx="12" cy="12" r="3" />
                <path d="M19.4 15a1.7 1.7 0 0 0 .34 1.88l.06.06-1.7 1.7-.06-.06a1.7 1.7 0 0 0-1.88-.34 1.7 1.7 0 0 0-1.03 1.56V22h-2.4v-.2a1.7 1.7 0 0 0-1.03-1.56 1.7 1.7 0 0 0-1.88.34l-.06.06-1.7-1.7.06-.06A1.7 1.7 0 0 0 8.4 15a1.7 1.7 0 0 0-1.56-1.03H6v-2.4h.84A1.7 1.7 0 0 0 8.4 10a1.7 1.7 0 0 0-.34-1.88L8 8.06l1.7-1.7.06.06a1.7 1.7 0 0 0 1.88.34A1.7 1.7 0 0 0 12.67 5.2V5h2.4v.2a1.7 1.7 0 0 0 1.03 1.56 1.7 1.7 0 0 0 1.88-.34l.06-.06 1.7 1.7-.06.06a1.7 1.7 0 0 0-.34 1.88 1.7 1.7 0 0 0 1.56 1.03h.2v2.4h-.2A1.7 1.7 0 0 0 19.4 15Z" />
            </>
        ),
        search: (
            <>
                <circle cx="11" cy="11" r="7" />
                <path d="m20 20-4-4" />
            </>
        ),
        plus: (
            <>
                <path d="M12 5v14M5 12h14" />
            </>
        ),
        refresh: (
            <>
                <path d="M20 11a8.1 8.1 0 0 0-15.5-2M4 5v4h4" />
                <path d="M4 13a8.1 8.1 0 0 0 15.5 2M20 19v-4h-4" />
            </>
        ),
        edit: (
            <>
                <path d="M12 20h9" />
                <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4Z" />
            </>
        ),
        trash: (
            <>
                <path d="M3 6h18M8 6V4h8v2M19 6l-1 15H6L5 6" />
                <path d="M10 11v6M14 11v6" />
            </>
        ),
        eye: (
            <>
                <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
                <circle cx="12" cy="12" r="3" />
            </>
        ),
        menu: (
            <>
                <path d="M4 6h16M4 12h16M4 18h16" />
            </>
        ),
    };

    return (
        <svg
            width={size}
            height={size}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
        >
            {paths[name]}
        </svg>
    );
}

const menuItems: { key: MenuKey; label: string; icon: string }[] = [
    { key: 'dashboard', label: 'Dashboard', icon: 'dashboard' },
    { key: 'inventaris', label: 'Inventaris', icon: 'box' },
    { key: 'kategori', label: 'Kategori', icon: 'category' },
    { key: 'lokasi', label: 'Lokasi', icon: 'location' },
    { key: 'pengguna', label: 'Pengguna', icon: 'users' },
    { key: 'maintenance', label: 'Maintenance', icon: 'maintenance' },
    { key: 'laporan', label: 'Laporan', icon: 'report' },
];

function conditionClass(condition: string) {
    const value = condition.toUpperCase();

    if (value === 'BAIK') {
        return 'bg-[#b7f34a] text-[#294000]';
    }

    if (
        value.includes('NORMAL') ||
        value.includes('OUTPUT') ||
        value === '-'
    ) {
        return 'bg-[#c7f9e9] text-[#14624d]';
    }

    return 'bg-[#ffe58a] text-[#735500]';
}

function isGood(condition: string) {
    return condition.trim().toUpperCase() === 'BAIK';
}

function Modal({
    title,
    children,
    onClose,
}: {
    title: string;
    children: React.ReactNode;
    onClose: () => void;
}) {
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm">
            <div className="max-h-[90vh] w-full max-w-2xl overflow-auto rounded-[28px] bg-white p-6 shadow-2xl">
                <div className="mb-5 flex items-center justify-between">
                    <h2 className="text-xl font-bold text-[#20251d]">{title}</h2>
                    <button
                        onClick={onClose}
                        className="flex h-9 w-9 items-center justify-center rounded-full bg-[#f1f1ec] text-xl hover:bg-[#e6e6df]"
                    >
                        Ã—
                    </button>
                </div>
                {children}
            </div>
        </div>
    );
}

export default function Dashboard() {
    const [assets, setAssets] = useState<Asset[]>([]);
    const [active, setActive] = useState<MenuKey>('dashboard');
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [locationFilter, setLocationFilter] = useState('ALL');
    const [conditionFilter, setConditionFilter] = useState('ALL');
    const [selected, setSelected] = useState<Asset | null>(null);
    const [editing, setEditing] = useState<Asset | null>(null);
    const [showForm, setShowForm] = useState(false);
    const [form, setForm] = useState<AssetForm>(emptyForm);
    const [saving, setSaving] = useState(false);
    const [sidebarOpen, setSidebarOpen] = useState(false);

    async function loadAssets() {
        try {
            setLoading(true);
            const response = await fetch('/api/assets');
            const data = await response.json();
            setAssets(data.items ?? []);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        loadAssets();
    }, []);

    const locations = useMemo(
        () =>
            Array.from(
                new Set(
                    assets
                        .map((item) => item.tempat)
                        .filter(Boolean),
                ),
            ),
        [assets],
    );

    const types = useMemo(
        () =>
            Array.from(
                new Set(
                    assets
                        .map((item) => item.jenis_barang)
                        .filter(Boolean),
                ),
            ).sort(),
        [assets],
    );

    const users = useMemo(
        () =>
            Array.from(
                new Set(
                    assets
                        .map((item) => item.pengguna)
                        .filter((item) => item && item !== '-'),
                ),
            ).sort(),
        [assets],
    );

    const filteredAssets = useMemo(() => {
        const q = search.trim().toLowerCase();

        return assets.filter((item) => {
            const matchesSearch =
                !q ||
                [
                    item.nomor_aset,
                    item.jenis_barang,
                    item.tempat,
                    item.pengguna,
                    item.kondisi,
                ].some((value) => value?.toLowerCase().includes(q));

            const matchesLocation =
                locationFilter === 'ALL' ||
                item.tempat === locationFilter;

            const matchesCondition =
                conditionFilter === 'ALL' ||
                (conditionFilter === 'BAIK'
                    ? isGood(item.kondisi)
                    : !isGood(item.kondisi));

            return matchesSearch && matchesLocation && matchesCondition;
        });
    }, [assets, search, locationFilter, conditionFilter]);

    const goodCount = assets.filter((item) => isGood(item.kondisi)).length;
    const attentionCount = assets.length - goodCount;

    const typeCounts = useMemo(() => {
        const counts: Record<string, number> = {};

        assets.forEach((item) => {
            counts[item.jenis_barang] =
                (counts[item.jenis_barang] ?? 0) + 1;
        });

        return Object.entries(counts)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 4);
    }, [assets]);

    const locationCounts = useMemo(() => {
        const counts: Record<string, number> = {};

        assets.forEach((item) => {
            counts[item.tempat] =
                (counts[item.tempat] ?? 0) + 1;
        });

        return Object.entries(counts).sort((a, b) => b[1] - a[1]);
    }, [assets]);

    function openCreate() {
        setEditing(null);
        setForm(emptyForm);
        setShowForm(true);
    }

    function openEdit(asset: Asset) {
        setSelected(null);
        setEditing(asset);
        setForm({
            nomor_aset: asset.nomor_aset,
            jenis_barang: asset.jenis_barang,
            tempat: asset.tempat,
            pengguna: asset.pengguna,
            kondisi: asset.kondisi,
        });
        setShowForm(true);
    }

    async function saveAsset() {
        if (!form.jenis_barang.trim()) {
            alert('Jenis barang wajib diisi.');
            return;
        }

        try {
            setSaving(true);

            const url = editing
                ? `/api/assets/${editing.id}`
                : '/api/assets';

            const response = await fetch(url, {
                method: editing ? 'PUT' : 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(form),
            });

            const data = await response.json();

            if (!data.ok) {
                throw new Error('Gagal menyimpan aset');
            }

            setShowForm(false);
            await loadAssets();
        } catch (error) {
            console.error(error);
            alert('Gagal menyimpan aset.');
        } finally {
            setSaving(false);
        }
    }

    async function deleteAsset(asset: Asset) {
        if (!confirm(`Hapus aset ${asset.nomor_aset || asset.jenis_barang}?`)) {
            return;
        }

        try {
            await fetch(`/api/assets/${asset.id}`, {
                method: 'DELETE',
            });

            await loadAssets();
            setSelected(null);
        } catch (error) {
            console.error(error);
            alert('Gagal menghapus aset.');
        }
    }

    function changeMenu(key: MenuKey) {
        setActive(key);
        setSidebarOpen(false);
    }

    function pageTitle() {
        return (
            menuItems.find((item) => item.key === active)?.label ??
            'Dashboard'
        );
    }

    return (
        <div className="min-h-screen bg-[#f5f1e8] text-[#20251d]">
            {/* MOBILE OVERLAY */}
            {sidebarOpen && (
                <div
                    className="fixed inset-0 z-30 bg-black/30 lg:hidden"
                    onClick={() => setSidebarOpen(false)}
                />
            )}

            {/* SIDEBAR */}
            <aside
                className={`fixed inset-y-0 left-0 z-40 flex w-[250px] flex-col bg-[#20251d] text-white transition-transform duration-200 ${
                    sidebarOpen
                        ? 'translate-x-0'
                        : '-translate-x-full lg:translate-x-0'
                }`}
            >
                <div className="flex h-[88px] items-center gap-3 border-b border-white/10 px-6">
                    <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#b7f34a] text-[#203000]">
                        <span className="text-lg font-black">T</span>
                    </div>

                    <div>
                        <div className="text-lg font-black tracking-tight">
                            TRIATAMA
                        </div>
                        <div className="text-[10px] uppercase tracking-[0.18em] text-white/50">
                            Inventory System
                        </div>
                    </div>
                </div>

                <div className="px-4 pt-6">
                    <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.18em] text-white/35">
                        Main Menu
                    </p>

                    <nav className="space-y-1">
                        {menuItems.map((item) => (
                            <button
                                key={item.key}
                                onClick={() => changeMenu(item.key)}
                                className={`flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-sm font-semibold transition ${
                                    active === item.key
                                        ? 'bg-[#b7f34a] text-[#294000]'
                                        : 'text-white/65 hover:bg-white/8 hover:text-white'
                                }`}
                            >
                                <Icon name={item.icon} size={19} />
                                {item.label}
                            </button>
                        ))}
                    </nav>
                </div>

                <div className="mt-auto p-4">
                    <button
                        onClick={() => changeMenu('settings')}
                        className={`flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-sm font-semibold ${
                            active === 'settings'
                                ? 'bg-white/10 text-white'
                                : 'text-white/55 hover:bg-white/8 hover:text-white'
                        }`}
                    >
                        <Icon name="settings" size={19} />
                        Settings
                    </button>

                    <div className="mt-4 rounded-2xl bg-white/5 p-4">
                        <div className="text-xs text-white/40">
                            Asset Database
                        </div>
                        <div className="mt-1 text-lg font-bold">
                            PostgreSQL
                        </div>
                        <div className="mt-2 flex items-center gap-2 text-[11px] text-[#b7f34a]">
                            <span className="h-2 w-2 rounded-full bg-[#b7f34a]" />
                            Connected
                        </div>
                    </div>
                </div>
            </aside>

            {/* MAIN */}
            <main className="min-h-screen lg:ml-[250px]">
                {/* TOPBAR */}
                <header className="sticky top-0 z-20 flex h-[76px] items-center justify-between border-b border-black/5 bg-[#f5f1e8]/90 px-5 backdrop-blur-xl sm:px-8">
                    <div className="flex items-center gap-3">
                        <button
                            onClick={() => setSidebarOpen(true)}
                            className="flex h-10 w-10 items-center justify-center rounded-xl bg-white lg:hidden"
                        >
                            <Icon name="menu" />
                        </button>

                        <div>
                            <p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-black/35">
                                PT. Triata Mulia Indonesia
                            </p>
                            <h1 className="text-xl font-black">
                                {pageTitle()}
                            </h1>
                        </div>
                    </div>

                    <div className="flex items-center gap-3">
                        <button
                            onClick={loadAssets}
                            className="hidden h-10 items-center gap-2 rounded-full bg-white px-4 text-sm font-semibold shadow-sm sm:flex"
                        >
                            <Icon name="refresh" size={16} />
                            Refresh
                        </button>

                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#20251d] text-sm font-bold text-white">
                            I
                        </div>
                    </div>
                </header>

                <div className="p-5 sm:p-8">
                    {/* DASHBOARD */}
                    {active === 'dashboard' && (
                        <div className="space-y-6">
                            <div className="rounded-[30px] bg-white p-6 shadow-sm sm:p-8">
                                <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
                                    <div>
                                        <p className="mb-1 text-xs font-bold uppercase tracking-[0.16em] text-black/35">
                                            Asset & Inventory Management
                                        </p>
                                        <h2 className="text-2xl font-black sm:text-3xl">
                                            Selamat datang
                                        </h2>
                                        <p className="mt-2 max-w-xl text-sm text-black/45">
                                            Kelola seluruh aset perusahaan,
                                            lokasi, pengguna, dan kondisi
                                            inventaris dari satu dashboard.
                                        </p>
                                    </div>

                                    <button
                                        onClick={openCreate}
                                        className="flex items-center justify-center gap-2 rounded-full bg-[#b7f34a] px-5 py-3 text-sm font-bold text-[#294000] shadow-sm"
                                    >
                                        <Icon name="plus" size={17} />
                                        Tambah Aset
                                    </button>
                                </div>
                            </div>

                            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                                {[
                                    {
                                        title: 'Total Aset',
                                        value: assets.length,
                                        className: 'bg-[#b7f34a]',
                                    },
                                    {
                                        title: 'Kondisi Baik',
                                        value: goodCount,
                                        className: 'bg-[#c7f9e9]',
                                    },
                                    {
                                        title: 'Perlu Perhatian',
                                        value: attentionCount,
                                        className: 'bg-[#ffe58a]',
                                    },
                                    {
                                        title: 'Lokasi',
                                        value: locations.length,
                                        className: 'bg-[#e8d9ff]',
                                    },
                                ].map((card) => (
                                    <div
                                        key={card.title}
                                        className={`rounded-[26px] p-5 ${card.className}`}
                                    >
                                        <p className="text-xs font-semibold opacity-65">
                                            {card.title}
                                        </p>
                                        <p className="mt-3 text-3xl font-black">
                                            {card.value}
                                        </p>
                                    </div>
                                ))}
                            </div>

                            <div className="grid gap-6 xl:grid-cols-[1.35fr_1fr]">
                                <section className="rounded-[28px] bg-white p-6 shadow-sm">
                                    <div className="mb-5 flex items-center justify-between">
                                        <div>
                                            <h3 className="font-black">
                                                Asset Overview
                                            </h3>
                                            <p className="text-xs text-black/40">
                                                Berdasarkan jenis barang
                                            </p>
                                        </div>
                                        <button
                                            onClick={() =>
                                                changeMenu('inventaris')
                                            }
                                            className="text-xs font-bold text-[#648500]"
                                        >
                                            Lihat semua
                                        </button>
                                    </div>

                                    <div className="grid gap-3 sm:grid-cols-2">
                                        {typeCounts.map(
                                            ([type, count], index) => {
                                                const colors = [
                                                    'bg-[#b7f34a]',
                                                    'bg-[#c7f9e9]',
                                                    'bg-[#ffe58a]',
                                                    'bg-[#e8d9ff]',
                                                ];

                                                return (
                                                    <div
                                                        key={type}
                                                        className="rounded-2xl bg-[#f7f7f3] p-4"
                                                    >
                                                        <div className="flex justify-between gap-3">
                                                            <span className="text-xs font-bold uppercase">
                                                                {type}
                                                            </span>
                                                            <span className="text-sm font-black">
                                                                {count}
                                                            </span>
                                                        </div>
                                                        <div className="mt-3 h-2 overflow-hidden rounded-full bg-black/5">
                                                            <div
                                                                className={`h-full rounded-full ${colors[index]}`}
                                                                style={{
                                                                    width: `${Math.max(
                                                                        10,
                                                                        (count /
                                                                            assets.length) *
                                                                            100,
                                                                    )}%`,
                                                                }}
                                                            />
                                                        </div>
                                                    </div>
                                                );
                                            },
                                        )}
                                    </div>
                                </section>

                                <section className="rounded-[28px] bg-white p-6 shadow-sm">
                                    <div className="mb-5">
                                        <h3 className="font-black">
                                            Lokasi Inventaris
                                        </h3>
                                        <p className="text-xs text-black/40">
                                            Distribusi aset per ruangan
                                        </p>
                                    </div>

                                    <div className="space-y-3">
                                        {locationCounts.map(
                                            ([location, count]) => (
                                                <div
                                                    key={location}
                                                    className="flex items-center justify-between rounded-2xl bg-[#f7f7f3] px-4 py-3"
                                                >
                                                    <div className="flex items-center gap-3">
                                                        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#c7f9e9]">
                                                            <Icon
                                                                name="location"
                                                                size={16}
                                                            />
                                                        </div>
                                                        <span className="text-sm font-semibold">
                                                            {location}
                                                        </span>
                                                    </div>
                                                    <span className="rounded-full bg-white px-3 py-1 text-xs font-black">
                                                        {count}
                                                    </span>
                                                </div>
                                            ),
                                        )}
                                    </div>
                                </section>
                            </div>

                            <section className="rounded-[28px] bg-white p-6 shadow-sm">
                                <div className="mb-5 flex items-center justify-between">
                                    <div>
                                        <h3 className="font-black">
                                            Data Inventaris Terbaru
                                        </h3>
                                        <p className="text-xs text-black/40">
                                            Data langsung dari PostgreSQL
                                        </p>
                                    </div>
                                    <button
                                        onClick={() =>
                                            changeMenu('inventaris')
                                        }
                                        className="rounded-full bg-[#c7f9e9] px-4 py-2 text-xs font-bold"
                                    >
                                        Inventaris
                                    </button>
                                </div>

                                <AssetTable
                                    assets={assets.slice(0, 5)}
                                    onView={setSelected}
                                    onEdit={openEdit}
                                    onDelete={deleteAsset}
                                />
                            </section>
                        </div>
                    )}

                    {/* INVENTARIS */}
                    {active === 'inventaris' && (
                        <div className="space-y-5">
                            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                                <div>
                                    <h2 className="text-2xl font-black">
                                        Inventaris
                                    </h2>
                                    <p className="mt-1 text-sm text-black/45">
                                        {assets.length} aset terdaftar di
                                        sistem.
                                    </p>
                                </div>

                                <button
                                    onClick={openCreate}
                                    className="flex items-center justify-center gap-2 rounded-full bg-[#b7f34a] px-5 py-3 text-sm font-bold"
                                >
                                    <Icon name="plus" size={17} />
                                    Tambah Aset
                                </button>
                            </div>

                            <div className="rounded-[28px] bg-white p-4 shadow-sm">
                                <div className="flex flex-col gap-3 lg:flex-row">
                                    <div className="relative flex-1">
                                        <div className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-black/35">
                                            <Icon name="search" size={18} />
                                        </div>
                                        <input
                                            value={search}
                                            onChange={(e) =>
                                                setSearch(e.target.value)
                                            }
                                            placeholder="Cari nomor aset, jenis, lokasi, pengguna..."
                                            className="w-full rounded-2xl bg-[#f5f5f0] py-3 pl-11 pr-4 text-sm outline-none ring-0 placeholder:text-black/30 focus:bg-[#efefe8]"
                                        />
                                    </div>

                                    <select
                                        value={locationFilter}
                                        onChange={(e) =>
                                            setLocationFilter(e.target.value)
                                        }
                                        className="rounded-2xl bg-[#f5f5f0] px-4 py-3 text-sm font-medium outline-none"
                                    >
                                        <option value="ALL">
                                            Semua Lokasi
                                        </option>
                                        {locations.map((location) => (
                                            <option
                                                key={location}
                                                value={location}
                                            >
                                                {location}
                                            </option>
                                        ))}
                                    </select>

                                    <select
                                        value={conditionFilter}
                                        onChange={(e) =>
                                            setConditionFilter(e.target.value)
                                        }
                                        className="rounded-2xl bg-[#f5f5f0] px-4 py-3 text-sm font-medium outline-none"
                                    >
                                        <option value="ALL">
                                            Semua Kondisi
                                        </option>
                                        <option value="BAIK">
                                            Kondisi Baik
                                        </option>
                                        <option value="ATTENTION">
                                            Perlu Perhatian
                                        </option>
                                    </select>
                                </div>
                            </div>

                            <div className="rounded-[28px] bg-white p-4 shadow-sm sm:p-6">
                                {loading ? (
                                    <div className="py-20 text-center text-sm text-black/40">
                                        Memuat data inventaris...
                                    </div>
                                ) : (
                                    <>
                                        <div className="mb-4 flex items-center justify-between">
                                            <p className="text-sm font-semibold text-black/45">
                                                Menampilkan{' '}
                                                <span className="font-black text-black">
                                                    {filteredAssets.length}
                                                </span>{' '}
                                                aset
                                            </p>

                                            <button
                                                onClick={() => {
                                                    setSearch('');
                                                    setLocationFilter('ALL');
                                                    setConditionFilter(
                                                        'ALL',
                                                    );
                                                }}
                                                className="text-xs font-bold text-black/40 hover:text-black"
                                            >
                                                Reset Filter
                                            </button>
                                        </div>

                                        <AssetTable
                                            assets={filteredAssets}
                                            onView={setSelected}
                                            onEdit={openEdit}
                                            onDelete={deleteAsset}
                                        />
                                    </>
                                )}
                            </div>
                        </div>
                    )}

                    {/* KATEGORI */}
                    {active === 'kategori' && (
                        <SimplePage
                            title="Kategori"
                            description="Ringkasan aset berdasarkan jenis barang."
                            icon="category"
                        >
                            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                                {types.map((type) => {
                                    const count = assets.filter(
                                        (item) =>
                                            item.jenis_barang === type,
                                    ).length;

                                    return (
                                        <div
                                            key={type}
                                            className="rounded-[24px] bg-white p-5 shadow-sm"
                                        >
                                            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#b7f34a]">
                                                <Icon
                                                    name="box"
                                                    size={20}
                                                />
                                            </div>
                                            <h3 className="mt-5 font-black">
                                                {type}
                                            </h3>
                                            <p className="mt-1 text-sm text-black/40">
                                                {count} aset
                                            </p>
                                        </div>
                                    );
                                })}
                            </div>
                        </SimplePage>
                    )}

                    {/* LOKASI */}
                    {active === 'lokasi' && (
                        <SimplePage
                            title="Lokasi"
                            description="Distribusi aset berdasarkan lokasi."
                            icon="location"
                        >
                            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                                {locationCounts.map(([location, count]) => (
                                    <div
                                        key={location}
                                        className="rounded-[26px] bg-white p-5 shadow-sm"
                                    >
                                        <div className="flex items-center gap-4">
                                            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#c7f9e9]">
                                                <Icon name="location" />
                                            </div>
                                            <div>
                                                <h3 className="font-black">
                                                    {location}
                                                </h3>
                                                <p className="text-sm text-black/40">
                                                    {count} aset
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </SimplePage>
                    )}

                    {/* PENGGUNA */}
                    {active === 'pengguna' && (
                        <SimplePage
                            title="Pengguna"
                            description="Daftar pengguna yang tercatat sebagai pemegang aset."
                            icon="users"
                        >
                            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                                {users.map((user) => {
                                    const count = assets.filter(
                                        (item) =>
                                            item.pengguna === user,
                                    ).length;

                                    return (
                                        <div
                                            key={user}
                                            className="rounded-[24px] bg-white p-5 shadow-sm"
                                        >
                                            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#e8d9ff] font-black">
                                                {user
                                                    .charAt(0)
                                                    .toUpperCase()}
                                            </div>
                                            <h3 className="mt-4 font-black">
                                                {user}
                                            </h3>
                                            <p className="mt-1 text-sm text-black/40">
                                                {count} aset
                                            </p>
                                        </div>
                                    );
                                })}
                            </div>
                        </SimplePage>
                    )}

                    {/* MAINTENANCE */}
                    {active === 'maintenance' && (
                        <SimplePage
                            title="Maintenance"
                            description="Daftar aset yang membutuhkan perhatian atau perbaikan."
                            icon="maintenance"
                        >
                            <div className="rounded-[28px] bg-white p-5 shadow-sm sm:p-6">
                                <div className="mb-5 rounded-2xl bg-[#ffe58a] p-4">
                                    <div className="text-sm font-black">
                                        {attentionCount} aset perlu
                                        perhatian
                                    </div>
                                    <div className="mt-1 text-xs text-black/50">
                                        Data berdasarkan kolom kondisi pada
                                        inventaris.
                                    </div>
                                </div>

                                <AssetTable
                                    assets={assets.filter(
                                        (item) => !isGood(item.kondisi),
                                    )}
                                    onView={setSelected}
                                    onEdit={openEdit}
                                    onDelete={deleteAsset}
                                />
                            </div>
                        </SimplePage>
                    )}

                    {/* LAPORAN */}
                    {active === 'laporan' && (
                        <SimplePage
                            title="Laporan"
                            description="Ringkasan kondisi dan distribusi inventaris."
                            icon="report"
                        >
                            <div className="grid gap-4 md:grid-cols-3">
                                <ReportCard
                                    title="Total Aset"
                                    value={assets.length}
                                    subtitle="Seluruh inventaris"
                                    className="bg-[#b7f34a]"
                                />
                                <ReportCard
                                    title="Kondisi Baik"
                                    value={goodCount}
                                    subtitle={`${assets.length ? Math.round(
                                        (goodCount / assets.length) * 100,
                                    ) : 0}% dari total aset`}
                                    className="bg-[#c7f9e9]"
                                />
                                <ReportCard
                                    title="Perlu Perhatian"
                                    value={attentionCount}
                                    subtitle="Perlu dicek / diperbaiki"
                                    className="bg-[#ffe58a]"
                                />
                            </div>

                            <div className="mt-6 rounded-[28px] bg-white p-6 shadow-sm">
                                <h3 className="font-black">
                                    Ringkasan per Lokasi
                                </h3>

                                <div className="mt-5 space-y-4">
                                    {locationCounts.map(
                                        ([location, count]) => (
                                            <div key={location}>
                                                <div className="mb-2 flex justify-between text-sm">
                                                    <span className="font-semibold">
                                                        {location}
                                                    </span>
                                                    <span className="font-black">
                                                        {count}
                                                    </span>
                                                </div>
                                                <div className="h-3 overflow-hidden rounded-full bg-[#f0f0eb]">
                                                    <div
                                                        className="h-full rounded-full bg-[#b7f34a]"
                                                        style={{
                                                            width: `${
                                                                (count /
                                                                    assets.length) *
                                                                100
                                                            }%`,
                                                        }}
                                                    />
                                                </div>
                                            </div>
                                        ),
                                    )}
                                </div>
                            </div>
                        </SimplePage>
                    )}

                    {/* SETTINGS */}
                    {active === 'settings' && (
                        <SimplePage
                            title="Settings"
                            description="Informasi konfigurasi aplikasi."
                            icon="settings"
                        >
                            <div className="max-w-2xl rounded-[28px] bg-white p-6 shadow-sm">
                                <div className="space-y-4">
                                    <SettingRow
                                        label="Nama Perusahaan"
                                        value="PT. Triata Mulia Indonesia"
                                    />
                                    <SettingRow
                                        label="Database"
                                        value="PostgreSQL"
                                    />
                                    <SettingRow
                                        label="Backend"
                                        value="Laravel Go"
                                    />
                                    <SettingRow
                                        label="FigCraft"
                                        value="Connected"
                                    />
                                    <SettingRow
                                        label="Total Data"
                                        value={`${assets.length} aset`}
                                    />
                                </div>
                            </div>
                        </SimplePage>
                    )}
                </div>
            </main>

            {/* DETAIL */}
            {selected && (
                <Modal
                    title="Detail Aset"
                    onClose={() => setSelected(null)}
                >
                    <div className="grid gap-3 sm:grid-cols-2">
                        <Detail
                            label="Nomor Aset"
                            value={selected.nomor_aset}
                        />
                        <Detail
                            label="Jenis Barang"
                            value={selected.jenis_barang}
                        />
                        <Detail
                            label="Lokasi"
                            value={selected.tempat}
                        />
                        <Detail
                            label="Pengguna"
                            value={selected.pengguna}
                        />
                        <div className="sm:col-span-2">
                            <Detail
                                label="Kondisi"
                                value={selected.kondisi}
                            />
                        </div>
                    </div>

                    <div className="mt-6 flex gap-3">
                        <button
                            onClick={() => openEdit(selected)}
                            className="flex flex-1 items-center justify-center gap-2 rounded-full bg-[#b7f34a] px-5 py-3 text-sm font-bold"
                        >
                            <Icon name="edit" size={16} />
                            Edit
                        </button>

                        <button
                            onClick={() => deleteAsset(selected)}
                            className="flex items-center justify-center gap-2 rounded-full bg-[#ffe0e0] px-5 py-3 text-sm font-bold text-[#9b2020]"
                        >
                            <Icon name="trash" size={16} />
                            Hapus
                        </button>
                    </div>
                </Modal>
            )}

            {/* ADD / EDIT */}
            {showForm && (
                <Modal
                    title={editing ? 'Edit Aset' : 'Tambah Aset'}
                    onClose={() => setShowForm(false)}
                >
                    <div className="grid gap-4 sm:grid-cols-2">
                        <Field
                            label="Nomor Aset"
                            value={form.nomor_aset}
                            onChange={(value) =>
                                setForm({
                                    ...form,
                                    nomor_aset: value,
                                })
                            }
                            placeholder="Contoh: L.IT.148"
                        />

                        <Field
                            label="Jenis Barang *"
                            value={form.jenis_barang}
                            onChange={(value) =>
                                setForm({
                                    ...form,
                                    jenis_barang: value,
                                })
                            }
                            placeholder="Contoh: LAPTOP"
                        />

                        <Field
                            label="Tempat / Lokasi"
                            value={form.tempat}
                            onChange={(value) =>
                                setForm({
                                    ...form,
                                    tempat: value,
                                })
                            }
                            placeholder="Contoh: R. HRD"
                        />

                        <Field
                            label="Pengguna"
                            value={form.pengguna}
                            onChange={(value) =>
                                setForm({
                                    ...form,
                                    pengguna: value,
                                })
                            }
                            placeholder="Nama pengguna"
                        />

                        <div className="sm:col-span-2">
                            <label className="mb-2 block text-xs font-bold text-black/55">
                                Kondisi
                            </label>
                            <input
                                value={form.kondisi}
                                onChange={(e) =>
                                    setForm({
                                        ...form,
                                        kondisi: e.target.value,
                                    })
                                }
                                className="w-full rounded-2xl bg-[#f5f5f0] px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-[#b7f34a]"
                                placeholder="BAIK / LEMOT / RUSAK / ..."
                            />
                        </div>
                    </div>

                    <div className="mt-6 flex justify-end gap-3">
                        <button
                            onClick={() => setShowForm(false)}
                            className="rounded-full bg-[#f1f1ec] px-5 py-3 text-sm font-bold"
                        >
                            Batal
                        </button>

                        <button
                            disabled={saving}
                            onClick={saveAsset}
                            className="rounded-full bg-[#b7f34a] px-6 py-3 text-sm font-bold disabled:opacity-50"
                        >
                            {saving
                                ? 'Menyimpan...'
                                : editing
                                  ? 'Simpan Perubahan'
                                  : 'Tambah Aset'}
                        </button>
                    </div>
                </Modal>
            )}
        </div>
    );
}

function AssetTable({
    assets,
    onView,
    onEdit,
    onDelete,
}: {
    assets: Asset[];
    onView: (asset: Asset) => void;
    onEdit: (asset: Asset) => void;
    onDelete: (asset: Asset) => void;
}) {
    if (!assets.length) {
        return (
            <div className="rounded-2xl bg-[#f7f7f3] py-16 text-center text-sm text-black/40">
                Tidak ada data yang cocok.
            </div>
        );
    }

    return (
        <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] border-collapse">
                <thead>
                    <tr className="border-b border-black/5 text-left text-[10px] font-black uppercase tracking-[0.12em] text-black/35">
                        <th className="px-3 py-3">Nomor Aset</th>
                        <th className="px-3 py-3">Jenis Barang</th>
                        <th className="px-3 py-3">Lokasi</th>
                        <th className="px-3 py-3">Pengguna</th>
                        <th className="px-3 py-3">Kondisi</th>
                        <th className="px-3 py-3 text-right">Aksi</th>
                    </tr>
                </thead>

                <tbody>
                    {assets.map((asset) => (
                        <tr
                            key={asset.id}
                            className="border-b border-black/5 last:border-0 hover:bg-[#fafaf6]"
                        >
                            <td className="px-3 py-3.5 text-sm font-bold">
                                {asset.nomor_aset || '-'}
                            </td>

                            <td className="px-3 py-3.5 text-sm">
                                {asset.jenis_barang}
                            </td>

                            <td className="px-3 py-3.5 text-sm text-black/55">
                                {asset.tempat || '-'}
                            </td>

                            <td className="px-3 py-3.5 text-sm text-black/55">
                                {asset.pengguna || '-'}
                            </td>

                            <td className="px-3 py-3.5">
                                <span
                                    className={`inline-flex max-w-[230px] rounded-full px-3 py-1 text-[10px] font-black uppercase ${conditionClass(
                                        asset.kondisi,
                                    )}`}
                                    title={asset.kondisi}
                                >
                                    <span className="truncate">
                                        {asset.kondisi || '-'}
                                    </span>
                                </span>
                            </td>

                            <td className="px-3 py-3.5">
                                <div className="flex justify-end gap-1">
                                    <button
                                        onClick={() => onView(asset)}
                                        className="flex h-8 w-8 items-center justify-center rounded-xl hover:bg-[#e9f8f2]"
                                        title="Detail"
                                    >
                                        <Icon name="eye" size={15} />
                                    </button>

                                    <button
                                        onClick={() => onEdit(asset)}
                                        className="flex h-8 w-8 items-center justify-center rounded-xl hover:bg-[#f0f5d9]"
                                        title="Edit"
                                    >
                                        <Icon name="edit" size={15} />
                                    </button>

                                    <button
                                        onClick={() => onDelete(asset)}
                                        className="flex h-8 w-8 items-center justify-center rounded-xl text-[#a73535] hover:bg-[#ffe8e8]"
                                        title="Hapus"
                                    >
                                        <Icon name="trash" size={15} />
                                    </button>
                                </div>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}

function SimplePage({
    title,
    description,
    icon,
    children,
}: {
    title: string;
    description: string;
    icon: string;
    children: React.ReactNode;
}) {
    return (
        <div>
            <div className="mb-6 flex items-center gap-4">
                <div className="flex h-14 w-14 items-center justify-center rounded-[20px] bg-[#b7f34a]">
                    <Icon name={icon} size={24} />
                </div>

                <div>
                    <h2 className="text-2xl font-black">{title}</h2>
                    <p className="mt-1 text-sm text-black/45">
                        {description}
                    </p>
                </div>
            </div>

            {children}
        </div>
    );
}

function ReportCard({
    title,
    value,
    subtitle,
    className,
}: {
    title: string;
    value: number;
    subtitle: string;
    className: string;
}) {
    return (
        <div className={`rounded-[26px] p-6 ${className}`}>
            <p className="text-xs font-bold opacity-60">{title}</p>
            <p className="mt-3 text-4xl font-black">{value}</p>
            <p className="mt-2 text-xs font-semibold opacity-55">
                {subtitle}
            </p>
        </div>
    );
}

function SettingRow({
    label,
    value,
}: {
    label: string;
    value: string;
}) {
    return (
        <div className="flex items-center justify-between gap-5 rounded-2xl bg-[#f7f7f3] px-4 py-4">
            <span className="text-sm font-semibold text-black/50">
                {label}
            </span>
            <span className="text-right text-sm font-black">
                {value}
            </span>
        </div>
    );
}

function Detail({
    label,
    value,
}: {
    label: string;
    value: string;
}) {
    return (
        <div className="rounded-2xl bg-[#f7f7f3] p-4">
            <div className="text-[10px] font-bold uppercase tracking-wider text-black/35">
                {label}
            </div>
            <div className="mt-2 text-sm font-bold">
                {value || '-'}
            </div>
        </div>
    );
}

function Field({
    label,
    value,
    onChange,
    placeholder,
}: {
    label: string;
    value: string;
    onChange: (value: string) => void;
    placeholder?: string;
}) {
    return (
        <div>
            <label className="mb-2 block text-xs font-bold text-black/55">
                {label}
            </label>
            <input
                value={value}
                onChange={(e) => onChange(e.target.value)}
                placeholder={placeholder}
                className="w-full rounded-2xl bg-[#f5f5f0] px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-[#b7f34a]"
            />
        </div>
    );
}


