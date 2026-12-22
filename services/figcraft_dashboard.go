package services

import (
	"context"
	"encoding/json"
	"fmt"
	"strings"
	"time"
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
	items []Asset,
) (json.RawMessage, error) {

	// =========================================================
	// ASSET STATISTICS
	// =========================================================

	totalAssets := len(items)
	goodAssets := 0
	attentionAssets := 0

	types := make(map[string]bool)
	locations := make(map[string]bool)
	typeCount := make(map[string]int)
	locationCount := make(map[string]int)

	for _, item := range items {
		jenis := strings.TrimSpace(item.JenisBarang)
		tempat := strings.TrimSpace(item.Tempat)
		kondisi := strings.TrimSpace(item.Kondisi)

		if jenis != "" {
			types[jenis] = true
			typeCount[jenis]++
		}

		if tempat != "" {
			locations[tempat] = true
			locationCount[tempat]++
		}

		if strings.EqualFold(kondisi, "BAIK") {
			goodAssets++
		} else {
			attentionAssets++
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
		"Asset & Inventory Management",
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
			"Total Aset",
			formatNumber(int64(totalAssets)),
			"#B7F34A",
		},
		{
			312,
			"Kondisi Baik",
			formatNumber(int64(goodAssets)),
			"#C7F9E9",
		},
		{
			592,
			"Perlu Perhatian",
			formatNumber(int64(attentionAssets)),
			"#FFE58A",
		},
		{
			872,
			"Lokasi",
			formatNumber(int64(len(locations))),
			"#E8D9FF",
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
	// ASSET OVERVIEW
	// =========================================================

	if _, err := b.CreateSectionTitle(
		ctx,
		dashboardID,
		32,
		310,
		"Asset Overview",
	); err != nil {
		return nil, err
	}

	typeColors := []string{
		"#B7F34A",
		"#C7F9E9",
		"#FFE58A",
		"#E8D9FF",
	}

	overviewTypes := topAssetTypes(typeCount, 4)

	for i, itemType := range overviewTypes {
		percent := 0.0

		if totalAssets > 0 {
			percent = float64(typeCount[itemType]) /
				float64(totalAssets) * 100
		}

		color := typeColors[i%len(typeColors)]

		if _, err := b.CreateOverviewCard(
			ctx,
			dashboardID,
			32+float64(i)*280,
			350,
			itemType,
			fmt.Sprintf("%d aset", typeCount[itemType]),
			percent,
			color,
		); err != nil {
			return nil, err
		}
	}

	// =========================================================
	// RECENT ASSETS
	// =========================================================

	if _, err := b.CreateSectionTitle(
		ctx,
		dashboardID,
		32,
		520,
		"Data Inventaris",
	); err != nil {
		return nil, err
	}

	if _, err := b.CreateAssetRow(
		ctx,
		dashboardID,
		32,
		560,
		"Nomor Aset",
		"Jenis Barang",
		"Lokasi",
		"Kondisi",
		"",
		true,
	); err != nil {
		return nil, err
	}

	limit := 5

	if len(items) < limit {
		limit = len(items)
	}

	for i := 0; i < limit; i++ {
		item := items[i]

		if _, err := b.CreateAssetRow(
			ctx,
			dashboardID,
			32,
			605+float64(i)*45,
			item.NomorAset,
			item.JenisBarang,
			item.Tempat,
			item.Kondisi,
			assetConditionColor(item.Kondisi),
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
		"Tambah Aset",
		"#B7F34A",
	); err != nil {
		return nil, err
	}

	if _, err := b.CreateActionButton(
		ctx,
		dashboardID,
		1022,
		820,
		"Inventaris",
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
// OVERVIEW CARD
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
// ASSET ROW
// =============================================================

func (b *FigCraftDashboardBuilder) CreateAssetRow(
	ctx context.Context,
	parent int,
	x float64,
	y float64,
	nomorAset string,
	jenisBarang string,
	tempat string,
	kondisi string,
	conditionColor string,
	header bool,
) (json.RawMessage, error) {

	fontSize := 12.0
	fontWeight := 400

	if header {
		fontWeight = 700
	}

	children := []map[string]any{
		{
			"type":       "text",
			"x":          16,
			"y":          12,
			"characters": nomorAset,
			"name":       "Nomor Aset",
			"props": map[string]any{
				"fontSize":   fontSize,
				"fontWeight": fontWeight,
			},
		},
		{
			"type":       "text",
			"x":          170,
			"y":          12,
			"characters": jenisBarang,
			"name":       "Jenis Barang",
			"props": map[string]any{
				"fontSize":   fontSize,
				"fontWeight": fontWeight,
			},
		},
		{
			"type":       "text",
			"x":          420,
			"y":          12,
			"characters": tempat,
			"name":       "Lokasi",
			"props": map[string]any{
				"fontSize":   fontSize,
				"fontWeight": fontWeight,
			},
		},
	}

	if header {
		children = append(children, map[string]any{
			"type":       "text",
			"x":          670,
			"y":          12,
			"characters": kondisi,
			"name":       "Kondisi",
			"props": map[string]any{
				"fontSize":   fontSize,
				"fontWeight": fontWeight,
			},
		})
	} else {
		badgeText := kondisi

		if len(badgeText) > 22 {
			badgeText = badgeText[:22] + "..."
		}

		children = append(children, map[string]any{
			"type":   "frame",
			"x":      660,
			"y":      7,
			"width":  145,
			"height": 26,
			"name":   "Condition Badge",
			"props": map[string]any{
				"fill":         conditionColor,
				"cornerRadius": 13,
			},
			"children": []map[string]any{
				{
					"type":       "text",
					"x":          10,
					"y":          6,
					"characters": badgeText,
					"name":       "Condition Label",
					"props": map[string]any{
						"fontSize":   10,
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

	rowName := "Asset Row"
	if header {
		rowName = "Asset Header"
	}

	return b.Client.CreateNode(ctx, map[string]any{
		"type":   "frame",
		"x":      x,
		"y":      y,
		"width":  820,
		"height": 40,
		"parent": parent,
		"name":   rowName,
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

func assetConditionColor(condition string) string {
	condition = strings.TrimSpace(strings.ToUpper(condition))

	if condition == "BAIK" {
		return "#B7F34A"
	}

	if condition == "" || condition == "-" {
		return "#E8E8E8"
	}

	return "#FFE58A"
}

func topAssetTypes(
	counts map[string]int,
	limit int,
) []string {

	type pair struct {
		Name  string
		Count int
	}

	items := make([]pair, 0, len(counts))

	for name, count := range counts {
		items = append(items, pair{
			Name:  name,
			Count: count,
		})
	}

	// Sort sederhana berdasarkan jumlah terbesar.
	for i := 0; i < len(items); i++ {
		for j := i + 1; j < len(items); j++ {
			if items[j].Count > items[i].Count {
				items[i], items[j] = items[j], items[i]
			}
		}
	}

	if len(items) > limit {
		items = items[:limit]
	}

	result := make([]string, 0, len(items))

	for _, item := range items {
		result = append(result, item.Name)
	}

	return result
}

func (b *FigCraftDashboardBuilder) Update(
	ctx context.Context,
	dashboardID int64,
	items []Asset,
) error {
	totalAssets := len(items)
	goodAssets := 0
	attentionAssets := 0

	locations := map[string]bool{}
	typeCount := map[string]int{}

	for _, item := range items {
		jenis := strings.TrimSpace(item.JenisBarang)
		tempat := strings.TrimSpace(item.Tempat)
		kondisi := strings.TrimSpace(item.Kondisi)

		if jenis != "" {
			typeCount[jenis]++
		}

		if tempat != "" {
			locations[tempat] = true
		}

		if strings.EqualFold(kondisi, "BAIK") {
			goodAssets++
		} else {
			attentionAssets++
		}
	}

	raw, err := b.Client.GetNode(ctx, dashboardID)
	if err != nil {
		return err
	}

	var dashboard struct {
		ID       int64 `json:"id"`
		Children []struct {
			ID   int64  `json:"id"`
			Name string `json:"name"`
		} `json:"children"`
	}

	if err := json.Unmarshal(raw, &dashboard); err != nil {
		return err
	}

	if dashboard.ID == 0 {
		return fmt.Errorf("dashboard %d tidak ditemukan", dashboardID)
	}

	findChild := func(name string) int64 {
		for _, child := range dashboard.Children {
			if child.Name == name {
				return child.ID
			}
		}
		return 0
	}

	// =========================================================
	// LAST SYNC
	// =========================================================

	if subtitleID := findChild("Dashboard Subtitle"); subtitleID != 0 {
		now := time.Now()

		if _, err := b.Client.SetNode(ctx, map[string]any{
			"id": subtitleID,
			"characters": fmt.Sprintf(
				"Asset & Inventory Management • Last sync %s [sync:%d]",
				now.Format("15:04:05"),
				now.UnixNano(),
			),
		}); err != nil {
			return err
		}
	}

	// =========================================================
	// KPI
	// =========================================================

	kpi := []struct {
		cardName string
		value    string
	}{
		{"Total Aset Card", formatNumber(int64(totalAssets))},
		{"Kondisi Baik Card", formatNumber(int64(goodAssets))},
		{"Perlu Perhatian Card", formatNumber(int64(attentionAssets))},
		{"Lokasi Card", formatNumber(int64(len(locations)))},
	}

	type dashboardCard struct {
		Children []struct {
			ID   int64  `json:"id"`
			Name string `json:"name"`
		} `json:"children"`
	}

	for _, item := range kpi {
		cardID := findChild(item.cardName)
		if cardID == 0 {
			continue
		}

		cardRaw, err := b.Client.GetNode(ctx, cardID)
		if err != nil {
			continue
		}

		var card dashboardCard
		if err := json.Unmarshal(cardRaw, &card); err != nil {
			continue
		}

		for _, child := range card.Children {
			if child.Name != "Card Value" {
				continue
			}

			if _, err := b.Client.SetNode(ctx, map[string]any{
				"id":         child.ID,
				"characters": item.value,
			}); err != nil {
				return err
			}
		}
	}

	// =========================================================
	// OVERVIEW
	// =========================================================

	overviewTypes := topAssetTypes(typeCount, 4)

	// Empat card overview yang sudah dibuat saat dashboard pertama kali dibuat.
	// Nama card sengaja dipertahankan sebagai slot agar bisa diisi ulang
	// dengan kategori apa pun yang sedang menjadi top 4.
	overviewCardNames := []string{
		"LAPTOP Card",
		"PRINTER Card",
		"KOMPUTER Card",
		"TELEPON MANASONIK Card",
	}

	for i, cardName := range overviewCardNames {
		cardID := findChild(cardName)
		if cardID == 0 {
			continue
		}

		cardRaw, err := b.Client.GetNode(ctx, cardID)
		if err != nil {
			continue
		}

		var card dashboardCard
		if err := json.Unmarshal(cardRaw, &card); err != nil {
			continue
		}

		itemType := "-"
		count := 0
		progressWidth := 0.0

		if i < len(overviewTypes) {
			itemType = overviewTypes[i]
			count = typeCount[itemType]

			if totalAssets > 0 {
				progressWidth = 220 * float64(count) / float64(totalAssets)
			}
			if progressWidth > 220 {
				progressWidth = 220
			}
		}

		for _, child := range card.Children {
			var update map[string]any

			switch child.Name {
			case "Overview Title":
				update = map[string]any{
					"id":         child.ID,
					"characters": itemType,
				}
			case "Overview Value":
				update = map[string]any{
					"id":         child.ID,
					"characters": fmt.Sprintf("%d aset", count),
				}
			case "Progress":
				update = map[string]any{
					"id":     child.ID,
					"width":  progressWidth,
					"height": 12,
				}
			}

			if update != nil {
				if _, err := b.Client.SetNode(ctx, update); err != nil {
					return err
				}
			}
		}
	}

	// =========================================================
	// INVENTORY ROWS
	// =========================================================

	rowIDs := make([]int64, 0, 5)
	for _, child := range dashboard.Children {
		if child.Name == "Asset Row" {
			rowIDs = append(rowIDs, child.ID)
		}
	}

	limit := len(items)
	if limit > 5 {
		limit = 5
	}

	for i := 0; i < len(rowIDs) && i < limit; i++ {
		item := items[i]

		rowRaw, err := b.Client.GetNode(ctx, rowIDs[i])
		if err != nil {
			continue
		}

		var row dashboardCard

		if err := json.Unmarshal(rowRaw, &row); err != nil {
			continue
		}

		for _, child := range row.Children {
			switch child.Name {
			case "Nomor Aset":
				if _, err := b.Client.SetNode(ctx, map[string]any{
					"id":         child.ID,
					"characters": item.NomorAset,
				}); err != nil {
					return err
				}

			case "Jenis Barang":
				if _, err := b.Client.SetNode(ctx, map[string]any{
					"id":         child.ID,
					"characters": item.JenisBarang,
				}); err != nil {
					return err
				}

			case "Lokasi":
				if _, err := b.Client.SetNode(ctx, map[string]any{
					"id":         child.ID,
					"characters": item.Tempat,
				}); err != nil {
					return err
				}

			case "Condition Badge":
				// Update warna badge.
				if _, err := b.Client.SetNode(ctx, map[string]any{
					"id":   child.ID,
					"fill": assetConditionColor(item.Kondisi),
				}); err != nil {
					return err
				}

				// Update label di dalam badge.
				badgeRaw, err := b.Client.GetNode(ctx, child.ID)
				if err != nil {
					continue
				}

				var badge struct {
					Children []struct {
						ID   int64  `json:"id"`
						Name string `json:"name"`
					} `json:"children"`
				}

				if err := json.Unmarshal(badgeRaw, &badge); err != nil {
					continue
				}

				for _, badgeChild := range badge.Children {
					if badgeChild.Name != "Condition Label" {
						continue
					}

					if _, err := b.Client.SetNode(ctx, map[string]any{
						"id":         badgeChild.ID,
						"characters": item.Kondisi,
					}); err != nil {
						return err
					}
				}
			}
		}
	}

	// =========================================================
	// BERSIHKAN ROW YANG TIDAK TERPAKAI
	// =========================================================

	for i := limit; i < len(rowIDs); i++ {
		rowRaw, err := b.Client.GetNode(ctx, rowIDs[i])
		if err != nil {
			continue
		}

		var row struct {
			Children []struct {
				ID   int64  `json:"id"`
				Name string `json:"name"`
			} `json:"children"`
		}

		if err := json.Unmarshal(rowRaw, &row); err != nil {
			continue
		}

		for _, child := range row.Children {
			var value string

			switch child.Name {
			case "Nomor Aset", "Jenis Barang", "Lokasi":
				value = "-"
			case "Condition Label":
				value = "-"
			}

			if value != "" {
				if _, err := b.Client.SetNode(ctx, map[string]any{
					"id":         child.ID,
					"characters": value,
				}); err != nil {
					return err
				}
			}
		}

		// Badge kosong dibuat netral.
		for _, child := range row.Children {
			if child.Name == "Condition Badge" {
				if _, err := b.Client.SetNode(ctx, map[string]any{
					"id":   child.ID,
					"fill": "#E8E8E8",
				}); err != nil {
					return err
				}
			}
		}
	}

	return nil
}
