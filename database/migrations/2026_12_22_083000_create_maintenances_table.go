package migrations

import (
    "context"
    "go.laravel.com/schema"

)

func createMaintenanceTable(ctx context.Context) error {
    return schema.Create(ctx, "maintenances", func(table *schema.Blueprint) {
        table.ID()
        table.ForeignID("asset_id").References("assets").CascadeOnDelete()
        table.String("tanggal")
        table.String("jenis")
        table.Text("deskripsi").Nullable()
        table.String("status")
        table.String("biaya").Nullable()
        table.Timestamps()
    })
}
