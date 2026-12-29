package services

import (
	"context"

	laravel "go.laravel.com"
	"go.laravel.com/config"
)

type Services struct {
	FigCraft   *FigCraftClient
	Inventory  *InventoryService
	Assets     *AssetsService
	Categories *CategoriesService
	Locations  *LocationsService
	Users      *UsersService
	Maintenance *MaintenanceService
}

func New(env *config.Env, app *laravel.App) Services {
       figcraft, _ := NewFigCraftClient()

	return Services{
		FigCraft:   figcraft,
		Inventory:  NewInventoryService(),
		Assets:     NewAssetsService(),
		Categories: NewCategoriesService(),
		Locations:  NewLocationsService(),
		Users:      NewUsersService(),
		Maintenance: NewMaintenanceService(),
	}
}

func From(ctx context.Context) *Services {
	return laravel.ServicesOf[*Services](ctx)
}
