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

const menuItems: { key: MenuKey; label: string; icon: string }[] = [
    { key: 'dashboard', label: 'Dashboard', icon: 'dashboard' },
    { key: 'inventaris', label: 'Inventaris', icon: 'box' },
    { key: 'kategori', label: 'Kategori', icon: 'category' },
    { key: 'lokasi', label: 'Lokasi', icon: 'location' },
    { key: 'pengguna', label: 'Pengguna', icon: 'users' },
    { key: 'maintenance', label: 'Maintenance', icon: 'maintenance' },
    { key: 'laporan', label: 'Laporan', icon: 'report' },
    { key: 'settings', label: 'Settings', icon: 'settings' },
];

function Icon({ name, size = 20 }: { name: string; size?: number }) {
    const paths: Record<string, React.ReactNode> = {
        dashboard: (
            <>
                <rect x="3" y="3" width="7" height="7" rx="1.5" />
                <rect x="14" y="3" width="7" height="7" rx="1.5" />
                <rect x="3" y="14" width="7" height="7" rx="1.5" />
                <rect x="14" y="14" width="7" height="7" rx="1.5" />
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
                <rect x="3" y="3" width="7" height="7" rx="1.5" />
                <rect x="14" y="3" width="7" height="7" rx="1.5" />
                <rect x="3" y="14" width="7" height="7" rx="1.5" />
                <rect x="14" y="14" width="7" height="7" rx="1.5" />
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
        arrow: (
            <>
                <path d="M5 12h14" />
                <path d="m13 6 6 6-6 6" />
            </>
        ),
        check: (
            <>
                <path d="m5 12 4 4L19 6" />
            </>
        ),
        alert: (
            <>
                <path d="M10.3 3.5 2.7 17a2 2 0 0 0 1.75 3h15.1a2 2 0 0 0 1.75-3L13.7 3.5a2 2 0 0 0-3.4 0Z" />
                <path d="M12 9v4M12 17h.01" />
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
            aria-hidden="true"
        >
            {paths[name]}
        </svg>
    );
}

function isGood(condition: string) {
    return condition.trim().toUpperCase() === 'BAIK';
}

function conditionClass(condition: string) {
    const value = condition.trim().toUpperCase();

    if (value === 'BAIK') {
        return 'bg-[#C6EBD9] text-[#17583F]';
    }

    if (
        value.includes('NORMAL') ||
        value.includes('OUTPUT') ||
        value === '-'
    ) {
        return 'bg-[#E8F5EF] text-[#27654E]';
    }

    return 'bg-[#FFE8C7] text-[#8A5315]';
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
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#0f2018]/35 p-4 backdrop-blur-sm"
            onMouseDown={(event) => {
                if (event.target === event.currentTarget) {
                    onClose();
                }
            }}
        >
            <div className="max-h-[90vh] w-full max-w-2xl overflow-auto rounded-[24px] border border-[#C3C8C2] bg-[#FFFDF7] p-5 shadow-2xl sm:p-7">
                <div className="mb-6 flex items-center justify-between">
                    <div>
                        <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-black/35">
                            TRIATAMA INVENTORY
                        </p>
                        <h2 className="mt-1 text-xl font-black text-[#0F2018]">
                            {title}
                        </h2>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        className="flex h-10 w-10 items-center justify-center rounded-xl border border-black/8 bg-white text-xl text-black/55 transition hover:bg-[#EEF5E9] hover:text-black"
                        aria-label="Tutup"
                    >
                        ×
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
    const [syncStatus, setSyncStatus] = useState<
        'idle' | 'syncing' | 'synced'
    >('idle');
    const [lastSyncAt, setLastSyncAt] = useState<string>('');

    async function markSyncQueued(queued?: boolean) {
    if (!queued) return;

    setSyncStatus('syncing');

    const startedAt = Date.now();
    let previousSync = '';

    try {
        const initialResponse = await fetch(
            '/api/figcraft/dashboard/status',
            {
                cache: 'no-store',
            },
        );

        const initialData = await initialResponse.json();

        previousSync = String(
            initialData.last_sync_time ?? '',
        );
    } catch (error) {
        console.error(
            'Gagal membaca status sync awal:',
            error,
        );
    }

    const checkStatus = async (): Promise<void> => {
        try {
            const response = await fetch(
                '/api/figcraft/dashboard/status',
                {
                    cache: 'no-store',
                },
            );

            const data = await response.json();

            const currentSync = String(
                data.last_sync_time ?? '',
            );

            if (
                response.ok &&
                data.ok &&
                data.figcraft === 'online' &&
                currentSync &&
                currentSync !== previousSync
            ) {
                setSyncStatus('synced');
                setLastSyncAt(currentSync);
                return;
            }
        } catch (error) {
            console.error(
                'Gagal mengecek status FigCraft:',
                error,
            );
        }

        if (Date.now() - startedAt < 30000) {
            window.setTimeout(checkStatus, 1000);
            return;
        }

        setSyncStatus('idle');
    };

    await checkStatus();
}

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
            ).sort(),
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
                ].some((value) =>
                    value?.toLowerCase().includes(q),
                );

            const matchesLocation =
                locationFilter === 'ALL' ||
                item.tempat === locationFilter;

            const matchesCondition =
                conditionFilter === 'ALL' ||
                (conditionFilter === 'BAIK'
                    ? isGood(item.kondisi)
                    : !isGood(item.kondisi));

            return (
                matchesSearch &&
                matchesLocation &&
                matchesCondition
            );
        });
    }, [
        assets,
        search,
        locationFilter,
        conditionFilter,
    ]);

    const goodCount = assets.filter((item) =>
        isGood(item.kondisi),
    ).length;

    const attentionCount = assets.length - goodCount;

    const goodPercentage = assets.length
        ? Math.round((goodCount / assets.length) * 100)
        : 0;

    const attentionPercentage = assets.length
        ? 100 - goodPercentage
        : 0;

    const typeCounts = useMemo(() => {
        const counts: Record<string, number> = {};

        assets.forEach((item) => {
            counts[item.jenis_barang] =
                (counts[item.jenis_barang] ?? 0) + 1;
        });

        return Object.entries(counts)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 5);
    }, [assets]);

    const locationCounts = useMemo(() => {
        const counts: Record<string, number> = {};

        assets.forEach((item) => {
            counts[item.tempat] =
                (counts[item.tempat] ?? 0) + 1;
        });

        return Object.entries(counts).sort(
            (a, b) => b[1] - a[1],
        );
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

            markSyncQueued(data.figcraft_sync_queued);

            if (!response.ok || !data.ok) {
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
        if (
            !confirm(
                `Hapus aset ${asset.nomor_aset || asset.jenis_barang}?`,
            )
        ) {
            return;
        }

        try {
            const response = await fetch(`/api/assets/${asset.id}`, {
                method: 'DELETE',
            });

            const data = await response.json();

            markSyncQueued(data.figcraft_sync_queued);

            if (!response.ok || !data.ok) {
                throw new Error('Gagal menghapus aset');
            }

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
        <div className="min-h-screen bg-[#EEF5E9] text-[#0F2018]">
            {sidebarOpen && (
                <div
                    className="fixed inset-0 z-30 bg-[#0F2018]/35 lg:hidden"
                    onClick={() => setSidebarOpen(false)}
                />
            )}

            {/* SIDEBAR */}
            <aside
                className={`fixed inset-y-0 left-0 z-40 flex w-[260px] flex-col border-r border-[#C3C8C2] bg-[#F5F8F1] transition-transform duration-200 ${
                    sidebarOpen
                        ? 'translate-x-0'
                        : '-translate-x-full lg:translate-x-0'
                }`}
            >
                <div className="px-6 pb-5 pt-6">
                    <div className="flex items-center gap-3">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#0F2018] text-[#C6EBD9]">
                            <span className="text-lg font-black">
                                T
                            </span>
                        </div>

                        <div className="min-w-0">
                            <div className="truncate text-[15px] font-black tracking-tight">
                                TRIATAMA
                            </div>
                            <div className="truncate text-[10px] font-semibold uppercase tracking-[0.12em] text-black/40">
                                Inventory System
                            </div>
                        </div>
                    </div>
                </div>

                <div className="px-4">
                    <p className="mb-2 px-3 text-[10px] font-bold uppercase tracking-[0.16em] text-black/35">
                        Main Menu
                    </p>

                    <nav className="space-y-1">
                        {menuItems.map((item) => (
                            <button
                                key={item.key}
                                type="button"
                                onClick={() => changeMenu(item.key)}
                                className={`flex h-11 w-full items-center gap-3 rounded-xl px-4 text-sm font-semibold transition ${
                                    active === item.key
                                        ? 'bg-[#0F2018] text-white'
                                        : 'text-black/55 hover:bg-white hover:text-[#0F2018]'
                                }`}
                            >
                                <Icon
                                    name={item.icon}
                                    size={18}
                                />
                                {item.label}
                            </button>
                        ))}
                    </nav>
                </div>

                <div className="mt-auto border-t border-[#C3C8C2] p-4">
                    <div className="mb-3 rounded-xl bg-white p-4">
                        <div className="text-[10px] font-bold uppercase tracking-[0.12em] text-black/35">
                            Database
                        </div>

                        <div className="mt-1 text-sm font-black">
                            PostgreSQL
                        </div>

                        <div className="mt-2 flex items-center gap-2 text-[11px] font-semibold text-[#26704F]">
                            <span className="h-2 w-2 rounded-full bg-[#4DAA78]" />
                            Connected
                        </div>
                    </div>

                    <div className="px-3 text-[10px] text-black/35">
                        PT. Triata Mulia Indonesia
                    </div>
                </div>
            </aside>

            {/* MAIN */}
            <main className="min-h-screen lg:ml-[260px]">
                {/* TOPBAR */}
                <header className="sticky top-0 z-20 flex min-h-[76px] items-center justify-between border-b border-[#C3C8C2]/70 bg-[#EEF5E9]/90 px-5 backdrop-blur-xl sm:px-8">
                    <div className="flex items-center gap-3">
                        <button
                            type="button"
                            onClick={() =>
                                setSidebarOpen(true)
                            }
                            className="flex h-10 w-10 items-center justify-center rounded-xl bg-white lg:hidden"
                        >
                            <Icon name="menu" size={19} />
                        </button>

                        <div>
                            <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-black/35">
                                PT. Triata Mulia Indonesia
                            </p>

                            <h1 className="mt-0.5 text-xl font-black tracking-tight sm:text-2xl">
                                {pageTitle()}
                            </h1>
                        </div>
                    </div>

                    <div className="flex items-center gap-2">
                        <div className="hidden items-center gap-2 rounded-full border border-[#C3C8C2] bg-[#FFFDF7] px-3 py-2 sm:flex">
                            <span
                                className={`h-2.5 w-2.5 rounded-full ${
                                    syncStatus === 'syncing'
                                        ? 'animate-pulse bg-[#F0B429]'
                                        : syncStatus === 'synced'
                                          ? 'bg-[#4DAA78]'
                                          : 'bg-black/20'
                                }`}
                            />
                                                        <span className="text-xs font-bold text-[#0F2018]">
                                                                {syncStatus === 'syncing'
                                                                        ? 'Syncing...'
                                                                        : syncStatus === 'synced'
                                                                            ? `Synced ${lastSyncAt || ''}`
                                                                            : 'Ready'}
                                                        </span>
                        </div>

                        <button
                            type="button"
                            onClick={loadAssets}
                            className="hidden h-10 items-center gap-2 rounded-xl border border-[#C3C8C2] bg-[#FFFDF7] px-4 text-xs font-bold transition hover:bg-white sm:flex"
                        >
                            <Icon
                                name="refresh"
                                size={15}
                            />
                            Refresh
                        </button>

                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0F2018] text-sm font-black text-white">
                            I
                        </div>
                    </div>
                </header>

                <div className="p-5 sm:p-8">
                    {/* DASHBOARD */}
                    {active === 'dashboard' && (
                        <div className="space-y-6">
                            <section className="rounded-[24px] border border-[#C3C8C2] bg-[#FFFDF7] p-6 sm:p-8">
                                <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
                                    <div>
                                        <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-[#C6EBD9] px-3 py-1.5 text-[10px] font-black uppercase tracking-[0.1em] text-[#17583F]">
                                            <span className="h-1.5 w-1.5 rounded-full bg-[#26704F]" />
                                            Inventory Overview
                                        </div>

                                        <h2 className="max-w-2xl text-3xl font-black tracking-tight sm:text-4xl">
                                            Selamat datang di
                                            TRIATAMA Inventory.
                                        </h2>

                                        <p className="mt-3 max-w-2xl text-sm leading-6 text-black/50">
                                            Pantau aset, kondisi,
                                            lokasi, dan pengguna
                                            inventaris perusahaan
                                            dari satu dashboard.
                                        </p>
                                    </div>

                                    <button
                                        type="button"
                                        onClick={openCreate}
                                        className="flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#0F2018] px-5 py-3 text-sm font-bold text-white transition hover:-translate-y-0.5"
                                    >
                                        <Icon
                                            name="plus"
                                            size={17}
                                        />
                                        Tambah Aset
                                    </button>
                                </div>
                            </section>

                            {/* KPI */}
                            <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                                <KpiCard
                                    label="Total Aset"
                                    value={assets.length}
                                    description="Seluruh inventaris"
                                    icon="box"
                                    className="bg-[#C6EBD9]"
                                />

                                <KpiCard
                                    label="Kondisi Baik"
                                    value={goodCount}
                                    description={`${goodPercentage}% dari total aset`}
                                    icon="check"
                                    className="bg-[#FFFDF7]"
                                />

                                <KpiCard
                                    label="Perlu Perhatian"
                                    value={attentionCount}
                                    description={`${attentionPercentage}% dari total aset`}
                                    icon="alert"
                                    className="bg-[#FFE8C7]"
                                />

                                <KpiCard
                                    label="Lokasi"
                                    value={locations.length}
                                    description="Lokasi inventaris"
                                    icon="location"
                                    className="bg-[#E6DEF8]"
                                />
                            </section>

                            {/* CONDITION OVERVIEW */}
                            <section className="rounded-[24px] border border-[#C3C8C2] bg-[#FFFDF7] p-6 sm:p-7">
                                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
                                    <div>
                                        <h3 className="font-black">
                                            Condition Overview
                                        </h3>
                                        <p className="mt-1 text-xs text-black/40">
                                            Kondisi keseluruhan
                                            inventaris saat ini.
                                        </p>
                                    </div>

                                    <div className="flex gap-4 text-xs font-semibold">
                                        <div className="flex items-center gap-2">
                                            <span className="h-2.5 w-2.5 rounded-full bg-[#4DAA78]" />
                                            Baik {goodCount}
                                        </div>

                                        <div className="flex items-center gap-2">
                                            <span className="h-2.5 w-2.5 rounded-full bg-[#D99135]" />
                                            Perhatian {attentionCount}
                                        </div>
                                    </div>
                                </div>

                                <div className="mt-5 flex h-4 overflow-hidden rounded-full bg-black/5">
                                    {assets.length > 0 && (
                                        <>
                                            <div
                                                className="bg-[#4DAA78] transition-all"
                                                style={{
                                                    width: `${goodPercentage}%`,
                                                }}
                                            />
                                            <div
                                                className="bg-[#D99135] transition-all"
                                                style={{
                                                    width: `${attentionPercentage}%`,
                                                }}
                                            />
                                        </>
                                    )}
                                </div>

                                <div className="mt-3 flex justify-between text-[11px] font-semibold text-black/35">
                                    <span>
                                        {goodPercentage}% kondisi
                                        baik
                                    </span>
                                    <span>
                                        {attentionPercentage}%
                                        perlu perhatian
                                    </span>
                                </div>
                            </section>

                            {/* DISTRIBUTION */}
                            <section className="grid gap-5 xl:grid-cols-2">
                                <DistributionCard
                                    title="Kategori Inventaris"
                                    description="Jenis barang terbanyak."
                                >
                                    {typeCounts.map(
                                        (
                                            [type, count],
                                            index,
                                        ) => (
                                            <div
                                                key={type}
                                                className="rounded-2xl bg-[#F4F7F0] p-4"
                                            >
                                                <div className="flex items-center justify-between gap-4">
                                                    <div className="flex min-w-0 items-center gap-3">
                                                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-[#0F2018]">
                                                            <Icon
                                                                name="box"
                                                                size={16}
                                                            />
                                                        </div>

                                                        <span className="truncate text-sm font-bold">
                                                            {type}
                                                        </span>
                                                    </div>

                                                    <span className="shrink-0 text-sm font-black">
                                                        {count}
                                                    </span>
                                                </div>

                                                <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-black/5">
                                                    <div
                                                        className="h-full rounded-full bg-[#0F2018]"
                                                        style={{
                                                            width: `${
                                                                assets.length
                                                                    ? Math.max(
                                                                          7,
                                                                          (count /
                                                                              assets.length) *
                                                                              100,
                                                                      )
                                                                    : 0
                                                            }%`,
                                                        }}
                                                    />
                                                </div>

                                                {index ===
                                                    typeCounts.length -
                                                        1 &&
                                                    typeCounts.length <
                                                        5 && (
                                                        <div className="mt-2 text-[10px] text-black/30">
                                                            Top
                                                            kategori
                                                            inventaris
                                                        </div>
                                                    )}
                                            </div>
                                        ),
                                    )}

                                    {!typeCounts.length && (
                                        <EmptyState />
                                    )}
                                </DistributionCard>

                                <DistributionCard
                                    title="Lokasi Inventaris"
                                    description="Distribusi aset per ruangan."
                                >
                                    {locationCounts
                                        .slice(0, 6)
                                        .map(
                                            ([
                                                location,
                                                count,
                                            ]) => (
                                                <div
                                                    key={location}
                                                    className="flex items-center justify-between rounded-2xl bg-[#F4F7F0] p-4"
                                                >
                                                    <div className="flex min-w-0 items-center gap-3">
                                                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#C6EBD9] text-[#17583F]">
                                                            <Icon
                                                                name="location"
                                                                size={16}
                                                            />
                                                        </div>

                                                        <span className="truncate text-sm font-bold">
                                                            {
                                                                location
                                                            }
                                                        </span>
                                                    </div>

                                                    <span className="rounded-full bg-white px-3 py-1 text-xs font-black">
                                                        {count}
                                                    </span>
                                                </div>
                                            ),
                                        )}

                                    {!locationCounts.length && (
                                        <EmptyState />
                                    )}
                                </DistributionCard>
                            </section>

                            {/* RECENT */}
                            <section className="rounded-[24px] border border-[#C3C8C2] bg-[#FFFDF7] p-5 sm:p-7">
                                <div className="mb-5 flex items-center justify-between gap-4">
                                    <div>
                                        <h3 className="font-black">
                                            Inventaris Terbaru
                                        </h3>
                                        <p className="mt-1 text-xs text-black/40">
                                            Data langsung dari
                                            PostgreSQL.
                                        </p>
                                    </div>

                                    <button
                                        type="button"
                                        onClick={() =>
                                            changeMenu(
                                                'inventaris',
                                            )
                                        }
                                        className="flex items-center gap-1.5 rounded-xl bg-[#C6EBD9] px-3 py-2 text-xs font-black text-[#17583F]"
                                    >
                                        Lihat Semua
                                        <Icon
                                            name="arrow"
                                            size={14}
                                        />
                                    </button>
                                </div>

                                {loading ? (
                                    <LoadingState />
                                ) : (
                                    <AssetTable
                                        assets={assets.slice(0, 6)}
                                        onView={setSelected}
                                        onEdit={openEdit}
                                        onDelete={deleteAsset}
                                    />
                                )}
                            </section>
                        </div>
                    )}

                    {/* INVENTARIS */}
                    {active === 'inventaris' && (
                        <div className="space-y-5">
                            <PageHeader
                                title="Inventaris"
                                description={`${assets.length} aset terdaftar di sistem.`}
                                action={
                                    <button
                                        type="button"
                                        onClick={openCreate}
                                        className="flex items-center justify-center gap-2 rounded-xl bg-[#0F2018] px-5 py-3 text-sm font-bold text-white"
                                    >
                                        <Icon
                                            name="plus"
                                            size={17}
                                        />
                                        Tambah Aset
                                    </button>
                                }
                            />

                            <div className="rounded-[24px] border border-[#C3C8C2] bg-[#FFFDF7] p-4">
                                <div className="grid gap-3 lg:grid-cols-[1fr_210px_190px]">
                                    <div className="relative">
                                        <div className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-black/30">
                                            <Icon
                                                name="search"
                                                size={18}
                                            />
                                        </div>

                                        <input
                                            value={search}
                                            onChange={(event) =>
                                                setSearch(
                                                    event.target
                                                        .value,
                                                )
                                            }
                                            placeholder="Cari aset, jenis, lokasi, pengguna..."
                                            className="h-11 w-full rounded-xl border border-[#C3C8C2] bg-white pl-11 pr-4 text-sm outline-none transition focus:border-[#0F2018]"
                                        />
                                    </div>

                                    <select
                                        value={locationFilter}
                                        onChange={(event) =>
                                            setLocationFilter(
                                                event.target
                                                    .value,
                                            )
                                        }
                                        className="h-11 rounded-xl border border-[#C3C8C2] bg-white px-4 text-sm font-semibold outline-none"
                                    >
                                        <option value="ALL">
                                            Semua Lokasi
                                        </option>

                                        {locations.map(
                                            (location) => (
                                                <option
                                                    key={location}
                                                    value={location}
                                                >
                                                    {location}
                                                </option>
                                            ),
                                        )}
                                    </select>

                                    <select
                                        value={conditionFilter}
                                        onChange={(event) =>
                                            setConditionFilter(
                                                event.target
                                                    .value,
                                            )
                                        }
                                        className="h-11 rounded-xl border border-[#C3C8C2] bg-white px-4 text-sm font-semibold outline-none"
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

                            <div className="rounded-[24px] border border-[#C3C8C2] bg-[#FFFDF7] p-4 sm:p-6">
                                <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                                    <p className="text-sm font-semibold text-black/45">
                                        Menampilkan{' '}
                                        <span className="font-black text-[#0F2018]">
                                            {
                                                filteredAssets.length
                                            }
                                        </span>{' '}
                                        aset
                                    </p>

                                    {(search ||
                                        locationFilter !==
                                            'ALL' ||
                                        conditionFilter !==
                                            'ALL') && (
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setSearch('');
                                                setLocationFilter(
                                                    'ALL',
                                                );
                                                setConditionFilter(
                                                    'ALL',
                                                );
                                            }}
                                            className="rounded-lg px-2 py-1 text-xs font-bold text-black/40 hover:bg-[#EEF5E9] hover:text-black"
                                        >
                                            Reset Filter
                                        </button>
                                    )}
                                </div>

                                {loading ? (
                                    <LoadingState />
                                ) : (
                                    <AssetTable
                                        assets={filteredAssets}
                                        onView={setSelected}
                                        onEdit={openEdit}
                                        onDelete={deleteAsset}
                                    />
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
                                    const count =
                                        assets.filter(
                                            (item) =>
                                                item.jenis_barang ===
                                                type,
                                        ).length;

                                    return (
                                        <div
                                            key={type}
                                            className="rounded-[24px] border border-[#C3C8C2] bg-[#FFFDF7] p-5"
                                        >
                                            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#C6EBD9] text-[#17583F]">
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

                                {!types.length && (
                                    <div className="sm:col-span-2 xl:col-span-4">
                                        <EmptyState />
                                    </div>
                                )}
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
                                {locationCounts.map(
                                    ([location, count]) => (
                                        <div
                                            key={location}
                                            className="rounded-[24px] border border-[#C3C8C2] bg-[#FFFDF7] p-5"
                                        >
                                            <div className="flex items-center gap-4">
                                                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#C6EBD9] text-[#17583F]">
                                                    <Icon
                                                        name="location"
                                                        size={21}
                                                    />
                                                </div>

                                                <div className="min-w-0">
                                                    <h3 className="truncate font-black">
                                                        {
                                                            location
                                                        }
                                                    </h3>

                                                    <p className="mt-1 text-sm text-black/40">
                                                        {count} aset
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                    ),
                                )}

                                {!locationCounts.length && (
                                    <div className="md:col-span-2 xl:col-span-3">
                                        <EmptyState />
                                    </div>
                                )}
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
                                    const count =
                                        assets.filter(
                                            (item) =>
                                                item.pengguna ===
                                                user,
                                        ).length;

                                    return (
                                        <div
                                            key={user}
                                            className="rounded-[24px] border border-[#C3C8C2] bg-[#FFFDF7] p-5"
                                        >
                                            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#E6DEF8] font-black">
                                                {user
                                                    .charAt(0)
                                                    .toUpperCase()}
                                            </div>

                                            <h3 className="mt-4 truncate font-black">
                                                {user}
                                            </h3>

                                            <p className="mt-1 text-sm text-black/40">
                                                {count} aset
                                            </p>
                                        </div>
                                    );
                                })}

                                {!users.length && (
                                    <div className="sm:col-span-2 xl:col-span-4">
                                        <EmptyState />
                                    </div>
                                )}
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
                            <div className="rounded-[24px] border border-[#C3C8C2] bg-[#FFFDF7] p-5 sm:p-6">
                                <div className="mb-6 flex items-center gap-4 rounded-2xl bg-[#FFE8C7] p-4">
                                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-[#8A5315]">
                                        <Icon
                                            name="alert"
                                            size={18}
                                        />
                                    </div>

                                    <div>
                                        <div className="text-sm font-black">
                                            {attentionCount} aset
                                            perlu perhatian
                                        </div>

                                        <div className="mt-1 text-xs text-black/45">
                                            Berdasarkan kolom
                                            kondisi inventaris.
                                        </div>
                                    </div>
                                </div>

                                <AssetTable
                                    assets={assets.filter(
                                        (item) =>
                                            !isGood(
                                                item.kondisi,
                                            ),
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
                                    className="bg-[#C6EBD9]"
                                />

                                <ReportCard
                                    title="Kondisi Baik"
                                    value={goodCount}
                                    subtitle={`${goodPercentage}% dari total aset`}
                                    className="bg-[#FFFDF7]"
                                />

                                <ReportCard
                                    title="Perlu Perhatian"
                                    value={attentionCount}
                                    subtitle="Perlu dicek / diperbaiki"
                                    className="bg-[#FFE8C7]"
                                />
                            </div>

                            <div className="mt-6 rounded-[24px] border border-[#C3C8C2] bg-[#FFFDF7] p-6">
                                <h3 className="font-black">
                                    Ringkasan per Lokasi
                                </h3>

                                <div className="mt-6 space-y-5">
                                    {locationCounts.map(
                                        ([
                                            location,
                                            count,
                                        ]) => (
                                            <div
                                                key={location}
                                            >
                                                <div className="mb-2 flex justify-between gap-4 text-sm">
                                                    <span className="font-semibold">
                                                        {location}
                                                    </span>

                                                    <span className="font-black">
                                                        {count}
                                                    </span>
                                                </div>

                                                <div className="h-2 overflow-hidden rounded-full bg-black/5">
                                                    <div
                                                        className="h-full rounded-full bg-[#0F2018]"
                                                        style={{
                                                            width: `${
                                                                assets.length
                                                                    ? (count /
                                                                          assets.length) *
                                                                      100
                                                                    : 0
                                                            }%`,
                                                        }}
                                                    />
                                                </div>
                                            </div>
                                        ),
                                    )}

                                    {!locationCounts.length && (
                                        <EmptyState />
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
                            <div className="max-w-2xl rounded-[24px] border border-[#C3C8C2] bg-[#FFFDF7] p-5 sm:p-6">
                                <div className="space-y-3">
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
                                        label="Frontend"
                                        value="React + Inertia"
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

            {/* DETAIL MODAL */}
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

                    <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                        <button
                            type="button"
                            onClick={() =>
                                openEdit(selected)
                            }
                            className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#0F2018] px-5 py-3 text-sm font-bold text-white"
                        >
                            <Icon
                                name="edit"
                                size={16}
                            />
                            Edit
                        </button>

                        <button
                            type="button"
                            onClick={() =>
                                deleteAsset(selected)
                            }
                            className="flex items-center justify-center gap-2 rounded-xl bg-[#FFE1E1] px-5 py-3 text-sm font-bold text-[#9B3030]"
                        >
                            <Icon
                                name="trash"
                                size={16}
                            />
                            Hapus
                        </button>
                    </div>
                </Modal>
            )}

            {/* ADD / EDIT MODAL */}
            {showForm && (
                <Modal
                    title={
                        editing ? 'Edit Aset' : 'Tambah Aset'
                    }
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
                                onChange={(event) =>
                                    setForm({
                                        ...form,
                                        kondisi:
                                            event.target
                                                .value,
                                    })
                                }
                                className="h-11 w-full rounded-xl border border-[#C3C8C2] bg-white px-4 text-sm outline-none focus:border-[#0F2018]"
                                placeholder="BAIK / LEMOT / RUSAK / ..."
                            />
                        </div>
                    </div>

                    <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                        <button
                            type="button"
                            onClick={() =>
                                setShowForm(false)
                            }
                            className="rounded-xl border border-[#C3C8C2] bg-white px-5 py-3 text-sm font-bold"
                        >
                            Batal
                        </button>

                        <button
                            type="button"
                            disabled={saving}
                            onClick={saveAsset}
                            className="rounded-xl bg-[#0F2018] px-6 py-3 text-sm font-bold text-white disabled:opacity-50"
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

function KpiCard({
    label,
    value,
    description,
    icon,
    className,
}: {
    label: string;
    value: number;
    description: string;
    icon: string;
    className: string;
}) {
    return (
        <div
            className={`rounded-[24px] border border-[#C3C8C2] p-5 ${className}`}
        >
            <div className="flex items-start justify-between gap-4">
                <div>
                    <p className="text-xs font-bold text-black/45">
                        {label}
                    </p>

                    <p className="mt-3 text-4xl font-black tracking-tight">
                        {value}
                    </p>
                </div>

                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/75">
                    <Icon name={icon} size={18} />
                </div>
            </div>

            <p className="mt-4 text-[11px] font-semibold text-black/40">
                {description}
            </p>
        </div>
    );
}

function DistributionCard({
    title,
    description,
    children,
}: {
    title: string;
    description: string;
    children: React.ReactNode;
}) {
    return (
        <section className="rounded-[24px] border border-[#C3C8C2] bg-[#FFFDF7] p-5 sm:p-6">
            <div className="mb-5">
                <h3 className="font-black">{title}</h3>
                <p className="mt-1 text-xs text-black/40">
                    {description}
                </p>
            </div>

            <div className="space-y-3">{children}</div>
        </section>
    );
}

function PageHeader({
    title,
    description,
    action,
}: {
    title: string;
    description: string;
    action?: React.ReactNode;
}) {
    return (
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
                <h2 className="text-2xl font-black tracking-tight sm:text-3xl">
                    {title}
                </h2>

                <p className="mt-1 text-sm text-black/45">
                    {description}
                </p>
            </div>

            {action}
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
            <PageHeader
                title={title}
                description={description}
            />

            <div className="mt-6">{children}</div>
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
        <div
            className={`rounded-[24px] border border-[#C3C8C2] p-6 ${className}`}
        >
            <p className="text-xs font-bold text-black/50">
                {title}
            </p>

            <p className="mt-3 text-4xl font-black">
                {value}
            </p>

            <p className="mt-2 text-xs font-semibold text-black/40">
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
        <div className="flex flex-col gap-2 rounded-xl bg-[#F4F7F0] px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
            <span className="text-sm font-semibold text-black/45">
                {label}
            </span>

            <span className="text-sm font-black">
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
        <div className="rounded-xl bg-[#F4F7F0] p-4">
            <div className="text-[10px] font-bold uppercase tracking-[0.12em] text-black/35">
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
                onChange={(event) =>
                    onChange(event.target.value)
                }
                placeholder={placeholder}
                className="h-11 w-full rounded-xl border border-[#C3C8C2] bg-white px-4 text-sm outline-none transition placeholder:text-black/25 focus:border-[#0F2018]"
            />
        </div>
    );
}

function LoadingState() {
    return (
        <div className="flex flex-col items-center justify-center rounded-2xl bg-[#F4F7F0] py-16">
            <div className="h-7 w-7 animate-spin rounded-full border-2 border-black/10 border-t-[#0F2018]" />
            <p className="mt-3 text-xs font-semibold text-black/40">
                Memuat data inventaris...
            </p>
        </div>
    );
}

function EmptyState() {
    return (
        <div className="rounded-2xl bg-[#F4F7F0] py-12 text-center">
            <p className="text-sm font-bold text-black/45">
                Belum ada data.
            </p>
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
        return <EmptyState />;
    }

    return (
        <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] border-collapse">
                <thead>
                    <tr className="border-b border-[#C3C8C2] text-left text-[10px] font-black uppercase tracking-[0.12em] text-black/35">
                        <th className="px-3 py-3">
                            Nomor Aset
                        </th>
                        <th className="px-3 py-3">
                            Jenis Barang
                        </th>
                        <th className="px-3 py-3">
                            Lokasi
                        </th>
                        <th className="px-3 py-3">
                            Pengguna
                        </th>
                        <th className="px-3 py-3">
                            Kondisi
                        </th>
                        <th className="px-3 py-3 text-right">
                            Aksi
                        </th>
                    </tr>
                </thead>

                <tbody>
                    {assets.map((asset) => (
                        <tr
                            key={asset.id}
                            className="border-b border-[#C3C8C2]/60 last:border-0 hover:bg-[#F7F9F4]"
                        >
                            <td className="px-3 py-4 text-sm font-black">
                                {asset.nomor_aset || '-'}
                            </td>

                            <td className="px-3 py-4 text-sm font-semibold">
                                {asset.jenis_barang}
                            </td>

                            <td className="px-3 py-4 text-sm text-black/50">
                                {asset.tempat || '-'}
                            </td>

                            <td className="px-3 py-4 text-sm text-black/50">
                                {asset.pengguna || '-'}
                            </td>

                            <td className="px-3 py-4">
                                <span
                                    className={`inline-flex max-w-[230px] rounded-full px-3 py-1.5 text-[10px] font-black uppercase tracking-[0.04em] ${conditionClass(
                                        asset.kondisi,
                                    )}`}
                                    title={asset.kondisi}
                                >
                                    <span className="truncate">
                                        {asset.kondisi ||
                                            '-'}
                                    </span>
                                </span>
                            </td>

                            <td className="px-3 py-4">
                                <div className="flex justify-end gap-1">
                                    <ActionButton
                                        title="Detail"
                                        onClick={() =>
                                            onView(asset)
                                        }
                                    >
                                        <Icon
                                            name="eye"
                                            size={15}
                                        />
                                    </ActionButton>

                                    <ActionButton
                                        title="Edit"
                                        onClick={() =>
                                            onEdit(asset)
                                        }
                                    >
                                        <Icon
                                            name="edit"
                                            size={15}
                                        />
                                    </ActionButton>

                                    <ActionButton
                                        title="Hapus"
                                        danger
                                        onClick={() =>
                                            onDelete(asset)
                                        }
                                    >
                                        <Icon
                                            name="trash"
                                            size={15}
                                        />
                                    </ActionButton>
                                </div>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}

function ActionButton({
    children,
    title,
    onClick,
    danger = false,
}: {
    children: React.ReactNode;
    title: string;
    onClick: () => void;
    danger?: boolean;
}) {
    return (
        <button
            type="button"
            onClick={onClick}
            title={title}
            className={`flex h-8 w-8 items-center justify-center rounded-lg transition ${
                danger
                    ? 'text-[#A73535] hover:bg-[#FFE8E8]'
                    : 'text-black/45 hover:bg-[#EEF5E9] hover:text-[#0F2018]'
            }`}
        >
            {children}
        </button>
    );
}