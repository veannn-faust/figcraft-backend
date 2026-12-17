package migrations

import (
	"context"

	"go.laravel.com/schema"
)

func createInventoryTable(ctx context.Context) error {
	return schema.Create(ctx, "inventory", func(table *schema.Blueprint) {
		table.ID()
		table.String("name")
		table.String("category")
		table.Integer("stock")
		table.Integer("minimum_stock")
		table.String("unit")
		table.String("status")
		table.Timestamps()
	})
}