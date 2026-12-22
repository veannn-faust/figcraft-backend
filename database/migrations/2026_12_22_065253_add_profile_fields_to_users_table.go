package migrations

import (
	"context"

	"go.laravel.com/schema"
)

func addProfileFieldsToUsersTable(ctx context.Context) error {
	return schema.Alter(ctx, "users", func(table *schema.Blueprint) {
		table.String("jabatan").Nullable()
		table.String("departemen").Nullable()
		table.String("status").Nullable()
		table.String("role").Nullable()
	})
}
