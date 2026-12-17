package migrations

import (
	"context"

	"go.laravel.com/schema"
)

func createAssetsTable(ctx context.Context) error {
	return schema.Create(ctx, "assets", func(table *schema.Blueprint) {
		table.ID()

		table.String("nomor_aset").Nullable()
		table.String("jenis_barang")
		table.String("tempat").Nullable()
		table.String("pengguna").Nullable()
		table.String("kondisi").Nullable()

		table.Timestamps()
	})
}
