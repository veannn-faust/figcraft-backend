package services

import (
    "context"
    "fmt"
    "go.laravel.com/db"
)

type Maintenance struct {
    ID          int64  `json:"id"`
    AssetID     int64  `json:"asset_id"`
    Tanggal     string `json:"tanggal"`
    Jenis       string `json:"jenis"`
    Deskripsi   string `json:"deskripsi"`
    Status      string `json:"status"`
    Biaya       string `json:"biaya"`
}

type MaintenanceService struct{}

func NewMaintenanceService() *MaintenanceService {
    return &MaintenanceService{}
}

func (s *MaintenanceService) All(ctx context.Context) ([]Maintenance, error) {
    return db.Table("maintenances").OrderByDesc("id").Get[Maintenance](ctx)
}

func (s *MaintenanceService) Create(ctx context.Context, item Maintenance) (Maintenance, error) {
    if item.AssetID == 0 {
        return Maintenance{}, fmt.Errorf("asset_id is required")
    }
    if item.Tanggal == "" {
        return Maintenance{}, fmt.Errorf("tanggal is required")
    }
    if item.Jenis == "" {
        return Maintenance{}, fmt.Errorf("jenis is required")
    }
    if item.Status == "" {
        item.Status = "OPEN"
    }
    return db.Table("maintenances").InsertReturning[Maintenance](ctx, db.Values{
        "asset_id": item.AssetID,
        "tanggal": item.Tanggal,
        "jenis": item.Jenis,
        "deskripsi": item.Deskripsi,
        "status": item.Status,
        "biaya": item.Biaya,
    })
}

func (s *MaintenanceService) Update(ctx context.Context, id int64, item Maintenance) (Maintenance, error) {
    if item.AssetID == 0 {
        return Maintenance{}, fmt.Errorf("asset_id is required")
    }
    if item.Tanggal == "" {
        return Maintenance{}, fmt.Errorf("tanggal is required")
    }
    if item.Jenis == "" {
        return Maintenance{}, fmt.Errorf("jenis is required")
    }
    return db.Table("maintenances").WhereEq("id", id).UpdateReturning[Maintenance](ctx, db.Values{
        "asset_id": item.AssetID,
        "tanggal": item.Tanggal,
        "jenis": item.Jenis,
        "deskripsi": item.Deskripsi,
        "status": item.Status,
        "biaya": item.Biaya,
    })
}

func (s *MaintenanceService) Delete(ctx context.Context, id int64) (Maintenance, error) {
    return db.Table("maintenances").WhereEq("id", id).DeleteReturning[Maintenance](ctx)
}
