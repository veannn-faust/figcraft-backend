package services

import (
	"context"
	"fmt"

	"go.laravel.com/db"
)

type Inventory struct {
	ID           int64  `json:"id"`
	Name         string `json:"name"`
	Category     string `json:"category"`
	Stock        int64  `json:"stock"`
	MinimumStock int64  `json:"minimum_stock"`
	Unit         string `json:"unit"`
	Status       string `json:"status"`
}

type InventoryService struct{}

func NewInventoryService() *InventoryService {
	return &InventoryService{}
}

func (s *InventoryService) All(ctx context.Context) ([]Inventory, error) {
	return db.Table("inventory").
		OrderBy("id").
		Get[Inventory](ctx)
}

func (s *InventoryService) Find(
	ctx context.Context,
	id int64,
) (Inventory, error) {
	return db.Table("inventory").
		Find[Inventory](ctx, id)
}

func (s *InventoryService) Create(
	ctx context.Context,
	item Inventory,
) (Inventory, error) {
	if item.Name == "" {
		return Inventory{}, fmt.Errorf("name is required")
	}

	if item.Category == "" {
		return Inventory{}, fmt.Errorf("category is required")
	}

	if item.Unit == "" {
		item.Unit = "pcs"
	}

	item.Status = calculateInventoryStatus(
		item.Stock,
		item.MinimumStock,
	)

	return db.Table("inventory").InsertReturning[Inventory](
		ctx,
		db.Values{
			"name":          item.Name,
			"category":      item.Category,
			"stock":         item.Stock,
			"minimum_stock": item.MinimumStock,
			"unit":          item.Unit,
			"status":        item.Status,
		},
	)
}

func (s *InventoryService) Update(
	ctx context.Context,
	id int64,
	item Inventory,
) (Inventory, error) {
	if item.Name == "" {
		return Inventory{}, fmt.Errorf("name is required")
	}

	if item.Category == "" {
		return Inventory{}, fmt.Errorf("category is required")
	}

	if item.Unit == "" {
		item.Unit = "pcs"
	}

	item.Status = calculateInventoryStatus(
		item.Stock,
		item.MinimumStock,
	)

	return db.Table("inventory").
		WhereEq("id", id).
		UpdateReturning[Inventory](
		ctx,
		db.Values{
			"name":          item.Name,
			"category":      item.Category,
			"stock":         item.Stock,
			"minimum_stock": item.MinimumStock,
			"unit":          item.Unit,
			"status":        item.Status,
		},
	)
}

func (s *InventoryService) StockIn(
	ctx context.Context,
	id int64,
	quantity int64,
) (Inventory, error) {
	if quantity <= 0 {
		return Inventory{}, fmt.Errorf("quantity must be greater than 0")
	}

	item, err := s.Find(ctx, id)
	if err != nil {
		return Inventory{}, err
	}

	item.Stock += quantity
	item.Status = calculateInventoryStatus(
		item.Stock,
		item.MinimumStock,
	)

	return db.Table("inventory").
		WhereEq("id", id).
		UpdateReturning[Inventory](
		ctx,
		db.Values{
			"stock":  item.Stock,
			"status": item.Status,
		},
	)
}

func (s *InventoryService) Delete(
	ctx context.Context,
	id int64,
) (Inventory, error) {
	return db.Table("inventory").
		WhereEq("id", id).
		DeleteReturning[Inventory](ctx)
}

func calculateInventoryStatus(stock, minimumStock int64) string {
	if stock <= 0 {
		return "Out of Stock"
	}

	if stock < minimumStock {
		return "Low Stock"
	}

	return "In Stock"
}
