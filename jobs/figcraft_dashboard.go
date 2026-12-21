package jobs

import (
	"context"
	"fmt"
	"time"

	"app/services"
	"go.laravel.com/queue"
)

type SyncFigCraftDashboard struct{}

func (SyncFigCraftDashboard) JobOptions() queue.Options {
	return queue.Options{
		Queue: "figcraft",
		Tries: 12,
		Backoff: []time.Duration{
			5 * time.Second,
			15 * time.Second,
			30 * time.Second,
			1 * time.Minute,
			2 * time.Minute,
			5 * time.Minute,
		},
		Timeout: 45 * time.Second,
	}
}

func (SyncFigCraftDashboard) Handle(ctx context.Context) error {
	svc := services.From(ctx)

	dashboardID := services.LoadFigCraftDashboardID()
	if dashboardID <= 0 {
		return fmt.Errorf("figcraft dashboard ID belum tersedia; jalankan dashboard sync terlebih dahulu")
	}

	items, err := svc.Assets.All(ctx)
	if err != nil {
		return err
	}

	builder := services.NewFigCraftDashboardBuilder(svc.FigCraft)

	return builder.Update(ctx, dashboardID, items)
}
