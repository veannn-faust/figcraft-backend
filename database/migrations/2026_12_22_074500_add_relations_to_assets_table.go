package migrations

import (
	"context"

	"go.laravel.com/schema"
)

func addRelationsToAssetsTable(ctx context.Context) error {
	return schema.Alter(ctx, "assets", func(table *schema.Blueprint) {
		table.ForeignID("category_id").Nullable().References("categories").NullOnDelete()
		table.ForeignID("location_id").Nullable().References("locations").NullOnDelete()
		table.ForeignID("assigned_user_id").Nullable().References("users").NullOnDelete()
	})
}
