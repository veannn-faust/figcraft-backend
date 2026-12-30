package routes

import (
	"app/jobs"
	"app/models"
	"app/services"
	"encoding/json"
	"fmt"
	"strings"

	laravel "go.laravel.com"
	"go.laravel.com/auth"
	"go.laravel.com/config"
	"go.laravel.com/queue"
	"go.laravel.com/routing"
	"go.laravel.com/web"
)

type LoginRequest struct {
	Email    string `json:"email"`
	Password string `json:"password"`
	Remember bool   `json:"remember"`
}

func authLogin(r *web.Request) *web.Response {
	input, err := r.Bind[LoginRequest]()
	if err != nil {
		return web.Fail(err)
	}

	if input.Email == "" || input.Password == "" {
		return web.Fail(fmt.Errorf("email dan password wajib diisi"))
	}

	if err := auth.Attempt(r, input.Email, input.Password, input.Remember); err != nil {
		return web.Fail(err)
	}

	user := models.CurrentUser(r.Context())
	if user == nil {
		return web.Fail(fmt.Errorf("user tidak ditemukan setelah login"))
	}

	return web.JSON(map[string]any{
		"ok":   true,
		"user": user,
	})
}

func authMe(r *web.Request) *web.Response {
	user := models.CurrentUser(r.Context())

	if user == nil {
		return web.JSON(map[string]any{
			"ok":            true,
			"authenticated": false,
			"user":          nil,
		})
	}

	return web.JSON(map[string]any{
		"ok":            true,
		"authenticated": true,
		"user":          user,
	})
}

func authLogout(r *web.Request) *web.Response {
	if err := auth.Logout(r); err != nil {
		return web.Fail(err)
	}

	return web.JSON(map[string]any{
		"ok": true,
	})
}

type ExecuteRequest struct {
	Command string         `json:"command"`
	Params  map[string]any `json:"params"`
}

type NodeRequest struct {
	Type       string         `json:"type"`
	X          float64        `json:"x"`
	Y          float64        `json:"y"`
	Width      float64        `json:"width"`
	Height     float64        `json:"height"`
	Parent     int            `json:"parent"`
	Name       string         `json:"name"`
	Characters string         `json:"characters"`
	Props      map[string]any `json:"props"`
}

type FrameRequest struct {
	X      float64        `json:"x"`
	Y      float64        `json:"y"`
	Width  float64        `json:"width"`
	Height float64        `json:"height"`
	Parent int            `json:"parent"`
	Name   string         `json:"name"`
	Props  map[string]any `json:"props"`
}

type TextRequest struct {
	X          float64 `json:"x"`
	Y          float64 `json:"y"`
	Parent     int     `json:"parent"`
	Characters string  `json:"characters"`
	Name       string  `json:"name"`
	FontSize   float64 `json:"fontSize"`
	FontWeight int     `json:"fontWeight"`
}

type ImageRequest struct {
	Path   string  `json:"path"`
	X      float64 `json:"x"`
	Y      float64 `json:"y"`
	Width  float64 `json:"width"`
	Height float64 `json:"height"`
	Parent int     `json:"parent"`
	Name   string  `json:"name"`
	Mode   string  `json:"mode"`
}

type CardRequest struct {
	Parent  int     `json:"parent"`
	X       float64 `json:"x"`
	Y       float64 `json:"y"`
	Width   float64 `json:"width"`
	Height  float64 `json:"height"`
	Title   string  `json:"title"`
	Value   string  `json:"value"`
	Percent float64 `json:"percent"`
	Color   string  `json:"color"`
	Name    string  `json:"name"`
}

type DashboardRequest struct {
	X      float64 `json:"x"`
	Y      float64 `json:"y"`
	Width  float64 `json:"width"`
	Height float64 `json:"height"`
	Name   string  `json:"name"`
}

type InventoryRequest struct {
	Name         string `json:"name"`
	Category     string `json:"category"`
	Stock        int64  `json:"stock"`
	MinimumStock int64  `json:"minimum_stock"`
	Unit         string `json:"unit"`
	Status       string `json:"status"`
}

type StockInRequest struct {
	Quantity int64 `json:"quantity"`
}

func API(r *routing.Router, cfg *config.Config) {
	r.Get("/version", version)

	r.Get("/figcraft/status", figcraftStatus)
	r.Get("/figcraft/dashboard/status", figcraftDashboardStatus)
	r.Get("/figcraft/commands", figcraftCommands)

	r.Post("/figcraft/execute", figcraftExecute)
	r.Post("/figcraft/node", figcraftNode)
	r.Post("/figcraft/frame", figcraftFrame)
	r.Post("/figcraft/text", figcraftText)
	r.Post("/figcraft/image", figcraftImage)
	r.Post("/figcraft/card", figcraftCard)

	r.Post("/figcraft/dashboard", figcraftDashboard)
	r.Post("/figcraft/dashboard/refresh", figcraftDashboardRefresh)
	r.Post("/figcraft/dashboard/sync", figcraftDashboardSync)
	r.Post("/figcraft/dashboard/header", figcraftDashboardHeader)
	r.Post("/figcraft/dashboard/title", figcraftDashboardTitle)

	r.Get("/inventory", inventoryIndex)
	r.Post("/inventory", inventoryStore)
	r.Put("/inventory/{id}", inventoryUpdate)
	r.Delete("/inventory/{id}", inventoryDestroy)
	r.Post("/inventory/{id}/stock-in", inventoryStockIn)

	r.Get("/assets", assetsIndex)
	r.Post("/assets", assetsStore)
	r.Put("/assets/{id}", assetsUpdate)
	r.Delete("/assets/{id}", assetsDestroy)
	r.Get("/maintenances", maintenancesIndex)
	r.Post("/maintenances", maintenancesStore)
	r.Put("/maintenances/{id}", maintenancesUpdate)
	r.Delete("/maintenances/{id}", maintenancesDestroy)
	r.Get("/categories", categoriesIndex)
	r.Post("/categories", categoriesStore)
	r.Put("/categories/{id}", categoriesUpdate)
	r.Delete("/categories/{id}", categoriesDestroy)

	r.Get("/locations", locationsIndex)
	r.Post("/locations", locationsStore)
	r.Put("/locations/{id}", locationsUpdate)
	r.Delete("/locations/{id}", locationsDestroy)

	_ = cfg
}

func version(r *web.Request) *web.Response {
	return web.JSON(map[string]any{
		"laravel": laravel.Version,
	})
}

func figcraftStatus(r *web.Request) *web.Response {
	result, err := services.From(r).FigCraft.Call(
		r,
		"engine.execute",
		map[string]any{
			"command": "frame.create",
			"params": map[string]any{
				"preset": "iPhone 16",
				"x":      0,
				"y":      0,
			},
		},
	)
	if err != nil {
		return web.Fail(err)
	}

	return web.JSON(map[string]any{
		"ok":     true,
		"result": result,
	})
}

func figcraftDashboardStatus(r *web.Request) *web.Response {
	dashboardID := services.LoadFigCraftDashboardID()

	if dashboardID <= 0 {
		return web.JSON(map[string]any{
			"ok":             false,
			"figcraft":       "offline",
			"dashboard_id":   0,
			"last_sync":      "",
			"last_sync_time": "",
			"sync_id":        "",
			"message":        "FigCraft dashboard ID belum tersedia",
		})
	}

	result, err := services.From(r).FigCraft.GetNode(r, dashboardID)
	if err != nil {
		return web.JSON(map[string]any{
			"ok":             false,
			"figcraft":       "offline",
			"dashboard_id":   dashboardID,
			"last_sync":      "",
			"last_sync_time": "",
			"sync_id":        "",
			"message":        err.Error(),
		})
	}

	var dashboard struct {
		Children []struct {
			ID         int64  `json:"id"`
			Name       string `json:"name"`
			Characters string `json:"characters"`
		} `json:"children"`
	}

	if err := json.Unmarshal(result, &dashboard); err != nil {
		return web.JSON(map[string]any{
			"ok":             true,
			"figcraft":       "online",
			"dashboard_id":   dashboardID,
			"last_sync":      "",
			"last_sync_time": "",
			"sync_id":        "",
		})
	}

	lastSync := ""
	lastSyncTime := ""
	syncID := ""

	for _, child := range dashboard.Children {
		if child.Name != "Dashboard Subtitle" {
			continue
		}

		lastSync = child.Characters

		if marker := strings.LastIndex(lastSync, "Last sync "); marker >= 0 {
			value := strings.TrimSpace(
				lastSync[marker+len("Last sync "):],
			)

			if syncMarker := strings.Index(value, " [sync:"); syncMarker >= 0 {
				lastSyncTime = strings.TrimSpace(value[:syncMarker])
			} else {
				lastSyncTime = value
			}
		}

		if marker := strings.LastIndex(lastSync, "[sync:"); marker >= 0 {
			end := strings.Index(lastSync[marker:], "]")
			if end >= 0 {
				syncID = strings.TrimSpace(
					lastSync[marker+len("[sync:") : marker+end],
				)
			}
		}

		break
	}

	return web.JSON(map[string]any{
		"ok":             true,
		"figcraft":       "online",
		"dashboard_id":   dashboardID,
		"last_sync":      lastSync,
		"last_sync_time": lastSyncTime,
		"sync_id":        syncID,
	})
}

func figcraftCommands(r *web.Request) *web.Response {
	result, err := services.From(r).FigCraft.Commands(r)
	if err != nil {
		return web.Fail(err)
	}

	return web.JSON(map[string]any{
		"ok":     true,
		"result": result,
	})
}

func figcraftExecute(r *web.Request) *web.Response {
	input, err := r.Bind[ExecuteRequest]()
	if err != nil {
		return web.Fail(err)
	}

	result, err := services.From(r).FigCraft.Execute(
		r,
		input.Command,
		input.Params,
	)
	if err != nil {
		return web.Fail(err)
	}

	return web.JSON(map[string]any{
		"ok":     true,
		"result": result,
	})
}

func figcraftNode(r *web.Request) *web.Response {
	input, err := r.Bind[NodeRequest]()
	if err != nil {
		return web.Fail(err)
	}

	params := map[string]any{
		"type": input.Type,
		"x":    input.X,
		"y":    input.Y,
	}

	if input.Width > 0 {
		params["width"] = input.Width
	}

	if input.Height > 0 {
		params["height"] = input.Height
	}

	if input.Parent > 0 {
		params["parent"] = input.Parent
	}

	if input.Name != "" {
		params["name"] = input.Name
	}

	if input.Characters != "" {
		params["characters"] = input.Characters
	}

	if len(input.Props) > 0 {
		params["props"] = input.Props
	}

	result, err := services.From(r).FigCraft.CreateNode(r, params)
	if err != nil {
		return web.Fail(err)
	}

	return web.JSON(map[string]any{
		"ok":     true,
		"result": result,
	})
}

func figcraftFrame(r *web.Request) *web.Response {
	input, err := r.Bind[FrameRequest]()
	if err != nil {
		return web.Fail(err)
	}

	params := map[string]any{
		"x":      input.X,
		"y":      input.Y,
		"width":  input.Width,
		"height": input.Height,
	}

	if input.Parent > 0 {
		params["parent"] = input.Parent
	}

	if input.Name != "" {
		params["name"] = input.Name
	}

	if len(input.Props) > 0 {
		params["props"] = input.Props
	}

	result, err := services.From(r).FigCraft.CreateFrame(r, params)
	if err != nil {
		return web.Fail(err)
	}

	return web.JSON(map[string]any{
		"ok":     true,
		"result": result,
	})
}

func figcraftText(r *web.Request) *web.Response {
	input, err := r.Bind[TextRequest]()
	if err != nil {
		return web.Fail(err)
	}

	result, err := services.From(r).FigCraft.CreateText(
		r,
		services.FigCraftTextParams{
			X:          input.X,
			Y:          input.Y,
			Parent:     input.Parent,
			Characters: input.Characters,
			Name:       input.Name,
			FontSize:   input.FontSize,
			FontWeight: input.FontWeight,
		},
	)
	if err != nil {
		return web.Fail(err)
	}

	return web.JSON(map[string]any{
		"ok":     true,
		"result": result,
	})
}

func figcraftImage(r *web.Request) *web.Response {
	input, err := r.Bind[ImageRequest]()
	if err != nil {
		return web.Fail(err)
	}

	result, err := services.From(r).FigCraft.CreateImage(
		r,
		services.FigCraftImageParams{
			Path:   input.Path,
			X:      input.X,
			Y:      input.Y,
			Width:  input.Width,
			Height: input.Height,
			Parent: input.Parent,
			Name:   input.Name,
			Mode:   input.Mode,
		},
	)
	if err != nil {
		return web.Fail(err)
	}

	return web.JSON(map[string]any{
		"ok":     true,
		"result": result,
	})
}

func figcraftCard(r *web.Request) *web.Response {
	input, err := r.Bind[CardRequest]()
	if err != nil {
		return web.Fail(err)
	}

	params := map[string]any{
		"x":      input.X,
		"y":      input.Y,
		"width":  input.Width,
		"height": input.Height,
		"title":  input.Title,
		"value":  input.Value,
	}

	if input.Parent > 0 {
		params["parent"] = input.Parent
	}

	if input.Percent > 0 {
		params["percent"] = input.Percent
	}

	if input.Color != "" {
		params["color"] = input.Color
	}

	if input.Name != "" {
		params["name"] = input.Name
	}

	result, err := services.From(r).FigCraft.Execute(
		r,
		"card.create",
		params,
	)
	if err != nil {
		return web.Fail(err)
	}

	return web.JSON(map[string]any{
		"ok":     true,
		"result": result,
	})
}

func figcraftDashboard(r *web.Request) *web.Response {
	input, err := r.Bind[DashboardRequest]()
	if err != nil {
		return web.Fail(err)
	}

	items, err := services.From(r).Assets.All(r)
	if err != nil {
		return web.Fail(err)
	}

	params := services.FigCraftDashboardParams{
		X:      input.X,
		Y:      input.Y,
		Width:  input.Width,
		Height: input.Height,
		Name:   input.Name,
	}

	builder := services.NewFigCraftDashboardBuilder(
		services.From(r).FigCraft,
	)

	result, err := builder.Create(r, params, items)
	if err != nil {
		return web.Fail(err)
	}

	return web.JSON(map[string]any{
		"ok":     true,
		"result": result,
	})
}

func figcraftDashboardRefresh(r *web.Request) *web.Response {
	items, err := services.From(r).Assets.All(r)
	if err != nil {
		return web.Fail(err)
	}

	params := services.FigCraftDashboardParams{
		X:      0,
		Y:      0,
		Width:  1200,
		Height: 900,
		Name:   "Inventory Dashboard",
	}

	builder := services.NewFigCraftDashboardBuilder(
		services.From(r).FigCraft,
	)

	dashboardID := services.LoadFigCraftDashboardID()

	if dashboardID > 0 {
		if err := builder.Update(r, dashboardID, items); err == nil {
			return web.JSON(map[string]any{
				"ok":      true,
				"message": "dashboard refreshed",
				"status":  "updated",
				"count":   len(items),
				"dashboard": map[string]any{
					"id": dashboardID,
				},
			})
		}
	}

	result, err := builder.Create(r, params, items)
	if err != nil {
		return web.Fail(err)
	}

	var created struct {
		ID int64 `json:"id"`
	}

	if err := json.Unmarshal(result, &created); err != nil {
		return web.Fail(err)
	}

	if created.ID <= 0 {
		return web.Fail(fmt.Errorf("FigCraft dashboard created but ID tidak ditemukan"))
	}

	if err := services.SaveFigCraftDashboardID(created.ID); err != nil {
		return web.Fail(err)
	}

	return web.JSON(map[string]any{
		"ok":      true,
		"message": "dashboard recreated",
		"status":  "recreated",
		"count":   len(items),
		"dashboard": map[string]any{
			"id": created.ID,
		},
		"result": result,
	})
}

func figcraftDashboardSync(r *web.Request) *web.Response {
	items, err := services.From(r).Assets.All(r)
	if err != nil {
		return web.Fail(err)
	}

	params := services.FigCraftDashboardParams{
		X:      0,
		Y:      0,
		Width:  1200,
		Height: 900,
		Name:   "Inventory Dashboard",
	}

	builder := services.NewFigCraftDashboardBuilder(
		services.From(r).FigCraft,
	)

	dashboardID := services.LoadFigCraftDashboardID()

	if dashboardID > 0 {
		if err := builder.Update(r, dashboardID, items); err == nil {
			return web.JSON(map[string]any{
				"ok":        true,
				"message":   "dashboard updated",
				"inventory": len(items),
				"dashboard": map[string]any{
					"id": dashboardID,
				},
			})
		}
	}

	result, err := builder.Create(r, params, items)
	if err != nil {
		return web.Fail(err)
	}

	var created struct {
		ID int64 `json:"id"`
	}

	if err := json.Unmarshal(result, &created); err != nil {
		return web.Fail(err)
	}

	if created.ID == 0 {
		return web.Fail(fmt.Errorf("dashboard id tidak ditemukan"))
	}

	if err := services.SaveFigCraftDashboardID(created.ID); err != nil {
		return web.Fail(err)
	}

	return web.JSON(map[string]any{
		"ok":        true,
		"message":   "dashboard created",
		"inventory": len(items),
		"dashboard": map[string]any{
			"id": created.ID,
		},
	})
}

func dispatchFigCraftDashboardSync(r *web.Request) bool {
	_, err := queue.OnQueue("figcraft").Dispatch(
		r,
		jobs.SyncFigCraftDashboard{},
	)

	return err == nil
}

func figcraftDashboardHeader(r *web.Request) *web.Response {
	input, err := r.Bind[DashboardRequest]()
	if err != nil {
		return web.Fail(err)
	}

	result, err := services.From(r).FigCraft.Execute(
		r,
		"frame.create",
		map[string]any{
			"x":      input.X,
			"y":      input.Y,
			"width":  input.Width,
			"height": input.Height,
			"name":   input.Name,
		},
	)
	if err != nil {
		return web.Fail(err)
	}

	return web.JSON(map[string]any{
		"ok":     true,
		"result": result,
	})
}

func figcraftDashboardTitle(r *web.Request) *web.Response {
	input, err := r.Bind[TextRequest]()
	if err != nil {
		return web.Fail(err)
	}

	result, err := services.From(r).FigCraft.CreateText(
		r,
		services.FigCraftTextParams{
			X:          input.X,
			Y:          input.Y,
			Parent:     input.Parent,
			Characters: input.Characters,
			Name:       input.Name,
			FontSize:   input.FontSize,
			FontWeight: input.FontWeight,
		},
	)
	if err != nil {
		return web.Fail(err)
	}

	return web.JSON(map[string]any{
		"ok":     true,
		"result": result,
	})
}

func inventoryIndex(r *web.Request) *web.Response {
	items, err := services.From(r).Assets.All(r)
	if err != nil {
		return web.Fail(err)
	}

	return web.JSON(map[string]any{
		"ok":    true,
		"count": len(items),
		"items": items,
	})
}

func syncQueued() bool {
	return true
}

func inventoryStore(r *web.Request) *web.Response {
	input, err := r.Bind[InventoryRequest]()
	if err != nil {
		return web.Fail(err)
	}

	item, err := services.From(r).Inventory.Create(
		r,
		services.Inventory{
			Name:         input.Name,
			Category:     input.Category,
			Stock:        input.Stock,
			MinimumStock: input.MinimumStock,
			Unit:         input.Unit,
			Status:       input.Status,
		},
	)
	if err != nil {
		return web.Fail(err)
	}

	syncQueued := dispatchFigCraftDashboardSync(r)

	return web.JSON(map[string]any{
		"ok":                   true,
		"item":                 item,
		"figcraft_sync_queued": syncQueued,
	})
}

func inventoryUpdate(r *web.Request) *web.Response {
	id, err := r.PathInt("id")
	if err != nil {
		return web.Fail(err)
	}

	input, err := r.Bind[InventoryRequest]()
	if err != nil {
		return web.Fail(err)
	}

	item, err := services.From(r).Inventory.Update(
		r,
		id,
		services.Inventory{
			Name:         input.Name,
			Category:     input.Category,
			Stock:        input.Stock,
			MinimumStock: input.MinimumStock,
			Unit:         input.Unit,
		},
	)
	if err != nil {
		return web.Fail(err)
	}

	syncQueued := dispatchFigCraftDashboardSync(r)

	return web.JSON(map[string]any{
		"ok":                   true,
		"item":                 item,
		"figcraft_sync_queued": syncQueued,
	})
}

func inventoryStockIn(r *web.Request) *web.Response {
	id, err := r.PathInt("id")
	if err != nil {
		return web.Fail(err)
	}

	input, err := r.Bind[StockInRequest]()
	if err != nil {
		return web.Fail(err)
	}

	item, err := services.From(r).Inventory.StockIn(
		r,
		id,
		input.Quantity,
	)
	if err != nil {
		return web.Fail(err)
	}

	syncQueued := dispatchFigCraftDashboardSync(r)

	return web.JSON(map[string]any{
		"ok":                   true,
		"item":                 item,
		"figcraft_sync_queued": syncQueued,
	})
}

func inventoryDestroy(r *web.Request) *web.Response {
	id, err := r.PathInt("id")
	if err != nil {
		return web.Fail(err)
	}

	item, err := services.From(r).Inventory.Delete(r, id)
	if err != nil {
		return web.Fail(err)
	}

	syncQueued := dispatchFigCraftDashboardSync(r)

	return web.JSON(map[string]any{
		"ok":                   true,
		"item":                 item,
		"figcraft_sync_queued": syncQueued,
	})
}

type AssetRequest struct {
	NomorAset      string `json:"nomor_aset"`
	JenisBarang    string `json:"jenis_barang"`
	Tempat         string `json:"tempat"`
	Pengguna       string `json:"pengguna"`
	Kondisi        string `json:"kondisi"`
	CategoryID     *int64 `json:"category_id"`
	LocationID     *int64 `json:"location_id"`
	AssignedUserID *int64 `json:"assigned_user_id"`
}
type MaintenanceRequest struct {
	AssetID   int64  `json:"asset_id"`
	Tanggal   string `json:"tanggal"`
	Jenis     string `json:"jenis"`
	Deskripsi string `json:"deskripsi"`
	Status    string `json:"status"`
	Biaya     string `json:"biaya"`
}

type CategoryRequest struct {
	Nama      string `json:"nama"`
	Deskripsi string `json:"deskripsi"`
}

type LocationRequest struct {
	Nama       string `json:"nama"`
	Kode       string `json:"kode"`
	Keterangan string `json:"keterangan"`
}
type UserRequest struct {
	Name       string `json:"name"`
	Email      string `json:"email"`
	Jabatan    string `json:"jabatan"`
	Departemen string `json:"departemen"`
	Status     string `json:"status"`
	Role       string `json:"role"`
	Password   string `json:"password"`
}

func assetsIndex(r *web.Request) *web.Response {
	items, err := services.From(r).Assets.All(r)
	if err != nil {
		return web.Fail(err)
	}

	return web.JSON(map[string]any{
		"ok":    true,
		"count": len(items),
		"items": items,
	})
}

func assetsStore(r *web.Request) *web.Response {
	input, err := r.Bind[AssetRequest]()
	if err != nil {
		return web.Fail(err)
	}

	item, err := services.From(r).Assets.Create(
		r,
		services.Asset{
			NomorAset:      input.NomorAset,
			JenisBarang:    input.JenisBarang,
			Tempat:         input.Tempat,
			Pengguna:       input.Pengguna,
			Kondisi:        input.Kondisi,
			CategoryID:     input.CategoryID,
			LocationID:     input.LocationID,
			AssignedUserID: input.AssignedUserID,
		},
	)
	if err != nil {
		return web.Fail(err)
	}

	syncQueued := dispatchFigCraftDashboardSync(r)

	return web.JSON(map[string]any{
		"ok":                   true,
		"item":                 item,
		"figcraft_sync_queued": syncQueued,
	})
}

func assetsUpdate(r *web.Request) *web.Response {
	id, err := r.PathInt("id")
	if err != nil {
		return web.Fail(err)
	}

	input, err := r.Bind[AssetRequest]()
	if err != nil {
		return web.Fail(err)
	}

	item, err := services.From(r).Assets.Update(
		r,
		id,
		services.Asset{
			NomorAset:      input.NomorAset,
			JenisBarang:    input.JenisBarang,
			Tempat:         input.Tempat,
			Pengguna:       input.Pengguna,
			Kondisi:        input.Kondisi,
			CategoryID:     input.CategoryID,
			LocationID:     input.LocationID,
			AssignedUserID: input.AssignedUserID,
		},
	)
	if err != nil {
		return web.Fail(err)
	}

	syncQueued := dispatchFigCraftDashboardSync(r)

	return web.JSON(map[string]any{
		"ok":                   true,
		"item":                 item,
		"figcraft_sync_queued": syncQueued,
	})
}

func assetsDestroy(r *web.Request) *web.Response {
	id, err := r.PathInt("id")
	if err != nil {
		return web.Fail(err)
	}

	item, err := services.From(r).Assets.Delete(r, id)
	if err != nil {
		return web.Fail(err)
	}

	syncQueued := dispatchFigCraftDashboardSync(r)

	return web.JSON(map[string]any{
		"ok":                   true,
		"item":                 item,
		"figcraft_sync_queued": syncQueued,
	})
}

func maintenancesIndex(r *web.Request) *web.Response {
	items, err := services.From(r).Maintenance.All(r)
	if err != nil {
		return web.Fail(err)
	}
	return web.JSON(map[string]any{"ok": true, "count": len(items), "items": items})
}

func maintenancesStore(r *web.Request) *web.Response {
	input, err := r.Bind[MaintenanceRequest]()
	if err != nil {
		return web.Fail(err)
	}

	item, err := services.From(r).Maintenance.Create(r, services.Maintenance{
		AssetID:   input.AssetID,
		Tanggal:   input.Tanggal,
		Jenis:     input.Jenis,
		Deskripsi: input.Deskripsi,
		Status:    input.Status,
		Biaya:     input.Biaya,
	})
	if err != nil {
		return web.Fail(err)
	}

	return web.JSON(map[string]any{"ok": true, "item": item})
}

func maintenancesUpdate(r *web.Request) *web.Response {
	id, err := r.PathInt("id")
	if err != nil {
		return web.Fail(err)
	}

	input, err := r.Bind[MaintenanceRequest]()
	if err != nil {
		return web.Fail(err)
	}

	item, err := services.From(r).Maintenance.Update(r, id, services.Maintenance{
		AssetID:   input.AssetID,
		Tanggal:   input.Tanggal,
		Jenis:     input.Jenis,
		Deskripsi: input.Deskripsi,
		Status:    input.Status,
		Biaya:     input.Biaya,
	})
	if err != nil {
		return web.Fail(err)
	}

	return web.JSON(map[string]any{"ok": true, "item": item})
}

func maintenancesDestroy(r *web.Request) *web.Response {
	id, err := r.PathInt("id")
	if err != nil {
		return web.Fail(err)
	}

	item, err := services.From(r).Maintenance.Delete(r, id)
	if err != nil {
		return web.Fail(err)
	}

	return web.JSON(map[string]any{"ok": true, "item": item})
}
func categoriesIndex(r *web.Request) *web.Response {
	items, err := services.From(r).Categories.All(r)
	if err != nil {
		return web.Fail(err)
	}
	return web.JSON(map[string]any{"ok": true, "count": len(items), "items": items})
}

func categoriesStore(r *web.Request) *web.Response {
	input, err := r.Bind[CategoryRequest]()
	if err != nil {
		return web.Fail(err)
	}
	item, err := services.From(r).Categories.Create(r, services.Category{
		Nama: input.Nama, Deskripsi: input.Deskripsi,
	})
	if err != nil {
		return web.Fail(err)
	}
	return web.JSON(map[string]any{"ok": true, "item": item})
}

func categoriesUpdate(r *web.Request) *web.Response {
	id, err := r.PathInt("id")
	if err != nil {
		return web.Fail(err)
	}
	input, err := r.Bind[CategoryRequest]()
	if err != nil {
		return web.Fail(err)
	}
	item, err := services.From(r).Categories.Update(r, id, services.Category{
		Nama: input.Nama, Deskripsi: input.Deskripsi,
	})
	if err != nil {
		return web.Fail(err)
	}
	return web.JSON(map[string]any{"ok": true, "item": item})
}

func categoriesDestroy(r *web.Request) *web.Response {
	id, err := r.PathInt("id")
	if err != nil {
		return web.Fail(err)
	}
	item, err := services.From(r).Categories.Delete(r, id)
	if err != nil {
		return web.Fail(err)
	}
	return web.JSON(map[string]any{"ok": true, "item": item})
}

func usersIndex(r *web.Request) *web.Response {
	items, err := services.From(r).Users.All(r)
	if err != nil {
		return web.Fail(err)
	}
	return web.JSON(map[string]any{"ok": true, "count": len(items), "items": items})
}

func usersStore(r *web.Request) *web.Response {
	input, err := r.Bind[UserRequest]()
	if err != nil {
		return web.Fail(err)
	}
	item, err := services.From(r).Users.Create(r, services.User{
		Name:       input.Name,
		Email:      input.Email,
		Jabatan:    services.StringPtr(input.Jabatan),
		Departemen: services.StringPtr(input.Departemen),
		Status:     services.StringPtr(input.Status),
		Role:       services.StringPtr(input.Role),
		Password:   input.Password,
	})
	if err != nil {
		return web.Fail(err)
	}
	return web.JSON(map[string]any{"ok": true, "item": item})
}

func usersUpdate(r *web.Request) *web.Response {
	id, err := r.PathInt("id")
	if err != nil {
		return web.Fail(err)
	}
	input, err := r.Bind[UserRequest]()
	if err != nil {
		return web.Fail(err)
	}
	item, err := services.From(r).Users.Update(r, id, services.User{
		Name:       input.Name,
		Email:      input.Email,
		Jabatan:    services.StringPtr(input.Jabatan),
		Departemen: services.StringPtr(input.Departemen),
		Status:     services.StringPtr(input.Status),
		Role:       services.StringPtr(input.Role),
		Password:   input.Password,
	})
	if err != nil {
		return web.Fail(err)
	}
	return web.JSON(map[string]any{"ok": true, "item": item})
}

func usersDestroy(r *web.Request) *web.Response {
	id, err := r.PathInt("id")
	if err != nil {
		return web.Fail(err)
	}
	item, err := services.From(r).Users.Delete(r, id)
	if err != nil {
		return web.Fail(err)
	}
	return web.JSON(map[string]any{"ok": true, "item": item})
}
func locationsIndex(r *web.Request) *web.Response {
	items, err := services.From(r).Locations.All(r)
	if err != nil {
		return web.Fail(err)
	}
	return web.JSON(map[string]any{"ok": true, "count": len(items), "items": items})
}

func locationsStore(r *web.Request) *web.Response {
	input, err := r.Bind[LocationRequest]()
	if err != nil {
		return web.Fail(err)
	}
	item, err := services.From(r).Locations.Create(r, services.Location{
		Nama: input.Nama, Kode: input.Kode, Keterangan: input.Keterangan,
	})
	if err != nil {
		return web.Fail(err)
	}
	return web.JSON(map[string]any{"ok": true, "item": item})
}

func locationsUpdate(r *web.Request) *web.Response {
	id, err := r.PathInt("id")
	if err != nil {
		return web.Fail(err)
	}
	input, err := r.Bind[LocationRequest]()
	if err != nil {
		return web.Fail(err)
	}
	item, err := services.From(r).Locations.Update(r, id, services.Location{
		Nama: input.Nama, Kode: input.Kode, Keterangan: input.Keterangan,
	})
	if err != nil {
		return web.Fail(err)
	}
	return web.JSON(map[string]any{"ok": true, "item": item})
}

func locationsDestroy(r *web.Request) *web.Response {
	id, err := r.PathInt("id")
	if err != nil {
		return web.Fail(err)
	}
	item, err := services.From(r).Locations.Delete(r, id)
	if err != nil {
		return web.Fail(err)
	}
	return web.JSON(map[string]any{"ok": true, "item": item})
}
