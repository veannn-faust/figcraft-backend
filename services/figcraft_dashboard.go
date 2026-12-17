package services

import (
	"context"
	"encoding/json"
	"fmt"
)

type FigCraftDashboardParams struct {
	X      float64
	Y      float64
	Width  float64
	Height float64
	Name   string
}

type FigCraftDashboardBuilder struct {
	Client *FigCraftClient
}

func NewFigCraftDashboardBuilder(
	client *FigCraftClient,
) *FigCraftDashboardBuilder {
	return &FigCraftDashboardBuilder{
		Client: client,
	}
}

func (b *FigCraftDashboardBuilder) Create(
	ctx context.Context,
	input FigCraftDashboardParams,
	items []Inventory,
) (json.RawMessage, error) {

	// =========================================================
	// CALCULATE INVENTORY STATISTICS
	// =========================================================

	totalStock := int64(0)
	lowStock := 0
	outOfStock := 0

	categories := make(map[string]bool)
	categoryStock := make(map[string]int64)

	for _, item := range items {
		totalStock += item.Stock
		categories[item.Category] = true
		categoryStock[item.Category] += item.Stock

		switch item.Status {
		case "Low Stock":
			lowStock++
		case "Out of Stock":
			outOfStock++
		}
	}

	// =========================================================
	// MAIN DASHBOARD
	// =========================================================

	dashboard, err := b.Client.CreateNode(ctx, map[string]any{
		"type":   "frame",
		"x":      input.X,
		"y":      input.Y,
		"width":  input.Width,
		"height": input.Height,
		"name":   input.Name,
		"props": map[string]any{
			"fill":         "#F5F1E8",
			"cornerRadius": 32,
		},
	})
	if err != nil {
		return nil, err
	}

	var dashboardData struct {
		ID int `json:"id"`
	}

	if err := json.Unmarshal(dashboard, &dashboardData); err != nil {
		return nil, err
	}

	dashboardID := dashboardData.ID

	// =========================================================
	// HEADER
	// =========================================================

	if _, err := b.CreateHeader(ctx, dashboardID); err != nil {
		return nil, err
	}

	if _, err := b.CreateLogo(
		ctx,
		dashboardID,
		`C:\Users\Ikhsan1453\Downloads\TRIATAMA LOGO (1).png`,
	); err != nil {
		return nil, err
	}

	if _, err := b.CreateTitle(
		ctx,
		dashboardID,
		"PT. Triata Mulia Indonesia",
	); err != nil {
		return nil, err
	}

	if _, err := b.CreateSubtitle(
		ctx,
		dashboardID,
		"Inventory Management Dashboard",
	); err != nil {
		return nil, err
	}

	// =========================================================
	// STATISTICS
	// =========================================================

	stats := []struct {
		x     float64
		title string
		value string
		color string
	}{
		{
			32,
			"Total Inventory",
			formatNumber(totalStock),
			"#B7F34A",
		},
		{
			312,
			"Low Stock",
			formatNumber(int64(lowStock)),
			"#FFE58A",
		},
		{
			592,
			"Categories",
			formatNumber(int64(len(categories))),
			"#C7F9E9",
		},
		{
			872,
			"Out of Stock",
			formatNumber(int64(outOfStock)),
			"#FFB4AB",
		},
	}

	for _, stat := range stats {
		if _, err := b.CreateStatsCard(
			ctx,
			dashboardID,
			stat.x,
			140,
			stat.title,
			stat.value,
			stat.color,
		); err != nil {
			return nil, err
		}
	}

	// =========================================================
	// INVENTORY OVERVIEW
	// =========================================================

	if _, err := b.CreateSectionTitle(
		ctx,
		dashboardID,
		32,
		310,
		"Inventory Overview",
	); err != nil {
		return nil, err
	}

	categoryColors := map[string]string{
		"Raw Materials":  "#B7F34A",
		"Finished Goods": "#C7F9E9",
		"Packaging":      "#FFE58A",
		"Spare Parts":    "#E8D9FF",
	}

	categoryOrder := []string{
		"Raw Materials",
		"Finished Goods",
		"Packaging",
		"Spare Parts",
	}

	overview := []struct {
		x       float64
		title   string
		value   string
		percent float64
		color   string
	}{}

	for i, category := range categoryOrder {
		stock := categoryStock[category]

		percent := 0.0

		if totalStock > 0 {
			percent = float64(stock) / float64(totalStock) * 100
		}

		overview = append(overview, struct {
			x       float64
			title   string
			value   string
			percent float64
			color   string
		}{
			x:       32 + float64(i)*280,
			title:   category,
			value:   formatNumber(stock) + " " + categoryUnit(items, category),
			percent: percent,
			color:   categoryColors[category],
		})
	}

	for _, item := range overview {
		if _, err := b.CreateOverviewCard(
			ctx,
			dashboardID,
			item.x,
			350,
			item.title,
			item.value,
			item.percent,
			item.color,
		); err != nil {
			return nil, err
		}
	}

	// =========================================================
	// RECENT INVENTORY
	// =========================================================

	if _, err := b.CreateSectionTitle(
		ctx,
		dashboardID,
		32,
		520,
		"Recent Inventory",
	); err != nil {
		return nil, err
	}

	if _, err := b.CreateInventoryRow(
		ctx,
		dashboardID,
		32,
		560,
		"Item",
		"Category",
		"Stock",
		"Status",
		"",
		true,
	); err != nil {
		return nil, err
	}

	limit := 4

	if len(items) < limit {
		limit = len(items)
	}

	for i := 0; i < limit; i++ {
		item := items[len(items)-1-i]

		if _, err := b.CreateInventoryRow(
			ctx,
			dashboardID,
			32,
			605+float64(i)*45,
			item.Name,
			item.Category,
			formatNumber(item.Stock)+" "+item.Unit,
			item.Status,
			inventoryStatusColor(item.Status),
			false,
		); err != nil {
			return nil, err
		}
	}

	// =========================================================
	// ACTIONS
	// =========================================================

	if _, err := b.CreateActionButton(
		ctx,
		dashboardID,
		872,
		820,
		"Add Inventory",
		"#B7F34A",
	); err != nil {
		return nil, err
	}

	if _, err := b.CreateActionButton(
		ctx,
		dashboardID,
		1022,
		820,
		"Stock In",
		"#C7F9E9",
	); err != nil {
		return nil, err
	}

	return dashboard, nil
}

// =============================================================
// HEADER
// =============================================================

func (b *FigCraftDashboardBuilder) CreateHeader(
	ctx context.Context,
	parent int,
) (json.RawMessage, error) {

	return b.Client.CreateFrame(ctx, map[string]any{
		"x":      24,
		"y":      24,
		"width":  1152,
		"height": 92,
		"parent": parent,
		"name":   "Dashboard Header",
		"props": map[string]any{
			"fill":         "#FFFFFF",
			"cornerRadius": 24,
		},
	})
}

// =============================================================
// LOGO
// =============================================================

func (b *FigCraftDashboardBuilder) CreateLogo(
	ctx context.Context,
	parent int,
	path string,
) (json.RawMessage, error) {

	return b.Client.CreateImage(ctx, FigCraftImageParams{
		Path:   path,
		X:      48,
		Y:      48,
		Width:  72,
		Height: 40,
		Parent: parent,
		Name:   "TRIATAMA Logo",
		Mode:   "fit",
	})
}

// =============================================================
// TITLE
// =============================================================

func (b *FigCraftDashboardBuilder) CreateTitle(
	ctx context.Context,
	parent int,
	text string,
) (json.RawMessage, error) {

	return b.Client.CreateText(ctx, FigCraftTextParams{
		X:          140,
		Y:          48,
		Parent:     parent,
		Characters: text,
		Name:       "Dashboard Title",
		FontSize:   24,
		FontWeight: 700,
	})
}

// =============================================================
// SUBTITLE
// =============================================================

func (b *FigCraftDashboardBuilder) CreateSubtitle(
	ctx context.Context,
	parent int,
	text string,
) (json.RawMessage, error) {

	return b.Client.CreateText(ctx, FigCraftTextParams{
		X:          140,
		Y:          78,
		Parent:     parent,
		Characters: text,
		Name:       "Dashboard Subtitle",
		FontSize:   13,
		FontWeight: 400,
	})
}

// =============================================================
// STAT CARD
// =============================================================

func (b *FigCraftDashboardBuilder) CreateStatsCard(
	ctx context.Context,
	parent int,
	x float64,
	y float64,
	title string,
	value string,
	color string,
) (json.RawMessage, error) {

	return b.Client.CreateNode(ctx, map[string]any{
		"type":   "frame",
		"x":      x,
		"y":      y,
		"width":  260,
		"height": 140,
		"parent": parent,
		"name":   title + " Card",
		"props": map[string]any{
			"fill":         color,
			"cornerRadius": 28,
		},
		"children": []map[string]any{
			{
				"type":       "text",
				"x":          20,
				"y":          20,
				"characters": title,
				"name":       "Card Title",
				"props": map[string]any{
					"fontSize":   14,
					"fontWeight": 500,
				},
			},
			{
				"type":       "text",
				"x":          20,
				"y":          55,
				"characters": value,
				"name":       "Card Value",
				"props": map[string]any{
					"fontSize":   32,
					"fontWeight": 700,
				},
			},
		},
	})
}

// =============================================================
// SECTION TITLE
// =============================================================

func (b *FigCraftDashboardBuilder) CreateSectionTitle(
	ctx context.Context,
	parent int,
	x float64,
	y float64,
	text string,
) (json.RawMessage, error) {

	return b.Client.CreateText(ctx, FigCraftTextParams{
		X:          x,
		Y:          y,
		Parent:     parent,
		Characters: text,
		Name:       text,
		FontSize:   22,
		FontWeight: 700,
	})
}

// =============================================================
// OVERVIEW CARD + PROGRESS BAR
// =============================================================

func (b *FigCraftDashboardBuilder) CreateOverviewCard(
	ctx context.Context,
	parent int,
	x float64,
	y float64,
	title string,
	value string,
	percent float64,
	color string,
) (json.RawMessage, error) {

	width := 260.0

	progressWidth := width * percent / 100

	if progressWidth < 0 {
		progressWidth = 0
	}

	if progressWidth > 220 {
		progressWidth = 220
	}

	return b.Client.CreateNode(ctx, map[string]any{
		"type":   "frame",
		"x":      x,
		"y":      y,
		"width":  width,
		"height": 140,
		"parent": parent,
		"name":   title + " Card",
		"props": map[string]any{
			"fill":         "#FFFFFF",
			"cornerRadius": 24,
		},
		"children": []map[string]any{
			{
				"type":       "text",
				"x":          20,
				"y":          20,
				"characters": title,
				"name":       "Overview Title",
				"props": map[string]any{
					"fontSize":   15,
					"fontWeight": 600,
				},
			},
			{
				"type":       "text",
				"x":          20,
				"y":          50,
				"characters": value,
				"name":       "Overview Value",
				"props": map[string]any{
					"fontSize":   20,
					"fontWeight": 700,
				},
			},
			{
				"type":   "frame",
				"x":      20,
				"y":      94,
				"width":  220,
				"height": 12,
				"name":   "Progress Background",
				"props": map[string]any{
					"fill":         "#E8E8E8",
					"cornerRadius": 6,
				},
			},
			{
				"type":   "frame",
				"x":      20,
				"y":      94,
				"width":  progressWidth,
				"height": 12,
				"name":   "Progress",
				"props": map[string]any{
					"fill":         color,
					"cornerRadius": 6,
				},
			},
		},
	})
}

// =============================================================
// INVENTORY ROW
// =============================================================

func (b *FigCraftDashboardBuilder) CreateInventoryRow(
	ctx context.Context,
	parent int,
	x float64,
	y float64,
	item string,
	category string,
	stock string,
	status string,
	statusColor string,
	header bool,
) (json.RawMessage, error) {

	fontSize := 13.0
	fontWeight := 400

	if header {
		fontWeight = 700
	}

	children := []map[string]any{
		{
			"type":       "text",
			"x":          16,
			"y":          12,
			"characters": item,
			"name":       "Item",
			"props": map[string]any{
				"fontSize":   fontSize,
				"fontWeight": fontWeight,
			},
		},
		{
			"type":       "text",
			"x":          300,
			"y":          12,
			"characters": category,
			"name":       "Category",
			"props": map[string]any{
				"fontSize":   fontSize,
				"fontWeight": fontWeight,
			},
		},
		{
			"type":       "text",
			"x":          560,
			"y":          12,
			"characters": stock,
			"name":       "Stock",
			"props": map[string]any{
				"fontSize":   fontSize,
				"fontWeight": fontWeight,
			},
		},
	}

	if header {
		children = append(children, map[string]any{
			"type":       "text",
			"x":          680,
			"y":          12,
			"characters": status,
			"name":       "Status",
			"props": map[string]any{
				"fontSize":   fontSize,
				"fontWeight": fontWeight,
			},
		})
	} else {
		children = append(children, map[string]any{
			"type":   "frame",
			"x":      670,
			"y":      7,
			"width":  120,
			"height": 26,
			"name":   status + " Badge",
			"props": map[string]any{
				"fill":         statusColor,
				"cornerRadius": 13,
			},
			"children": []map[string]any{
				{
					"type":       "text",
					"x":          12,
					"y":          6,
					"characters": status,
					"name":       "Status Label",
					"props": map[string]any{
						"fontSize":   11,
						"fontWeight": 700,
					},
				},
			},
		})
	}

	fill := "#FFFFFF"

	if header {
		fill = "#EDE8DD"
	}

	return b.Client.CreateNode(ctx, map[string]any{
		"type":   "frame",
		"x":      x,
		"y":      y,
		"width":  820,
		"height": 40,
		"parent": parent,
		"name":   "Inventory Row",
		"props": map[string]any{
			"fill":         fill,
			"cornerRadius": 12,
		},
		"children": children,
	})
}

// =============================================================
// ACTION BUTTON
// =============================================================

func (b *FigCraftDashboardBuilder) CreateActionButton(
	ctx context.Context,
	parent int,
	x float64,
	y float64,
	text string,
	color string,
) (json.RawMessage, error) {

	return b.Client.CreateNode(ctx, map[string]any{
		"type":   "frame",
		"x":      x,
		"y":      y,
		"width":  130,
		"height": 44,
		"parent": parent,
		"name":   text,
		"props": map[string]any{
			"fill":         color,
			"cornerRadius": 22,
		},
		"children": []map[string]any{
			{
				"type":       "text",
				"x":          18,
				"y":          13,
				"characters": text,
				"name":       "Button Label",
				"props": map[string]any{
					"fontSize":   13,
					"fontWeight": 700,
				},
			},
		},
	})
}

// =============================================================
// HELPERS
// =============================================================

func formatNumber(value int64) string {
	if value < 1000 {
		return fmt.Sprintf("%d", value)
	}

	return fmt.Sprintf("%d,%03d", value/1000, value%1000)
}

func categoryUnit(items []Inventory, category string) string {
	for _, item := range items {
		if item.Category == category {
			return item.Unit
		}
	}

	return "pcs"
}

func inventoryStatusColor(status string) string {
	switch status {
	case "Low Stock":
		return "#FFE58A"
	case "Out of Stock":
		return "#FFB4AB"
	case "In Stock":
		return "#B7F34A"
	default:
		return "#E8E8E8"
	}
}