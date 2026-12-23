package migrations

import "go.laravel.com/db"

var All = []db.Migration{
	{Name: "0001_01_01_000000_create_users_table", Run: createUsersTable},
	{Name: "0001_01_01_000001_create_cache_table", Run: createCacheTable},
	{Name: "0001_01_01_000002_create_jobs_table", Run: createJobsTable},
	{Name: "0001_01_01_000003_create_inventory_table", Run: createInventoryTable},
	{Name: "2026_12_17_075732_create_assets_table", Run: createAssetsTable},
	{Name: "2026_12_22_062224_create_categories_table", Run: createCategoriesTable},
	{Name: "2026_12_22_062346_create_locations_table", Run: createLocationsTable},
	{Name: "2026_12_22_065253_add_profile_fields_to_users_table", Run: addProfileFieldsToUsersTable},
	{Name: "2026_12_22_074500_add_relations_to_assets_table", Run: addRelationsToAssetsTable},
        {Name: "2026_12_22_083000_create_maintenances_table", Run: createMaintenanceTable},
}
