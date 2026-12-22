package migrations

import (
	"context"

	"go.laravel.com/schema"
)

func createLocationsTable(ctx context.Context) error {
	return schema.Create(ctx, "locations", func(table *schema.Blueprint) {
		table.ID()
                table.String("nama")
                table.String("kode").Nullable()
                table.Text("keterangan").Nullable()
		table.Timestamps()
	})
}
