package services

import (
	"context"
	"fmt"
	"go.laravel.com/db"
)

type Asset struct {
	ID             int64  `json:"id"`
	NomorAset      string `json:"nomor_aset"`
	JenisBarang    string `json:"jenis_barang"`
	Tempat         string `json:"tempat"`
	Pengguna       string `json:"pengguna"`
	Kondisi        string `json:"kondisi"`
	CategoryID     *int64 `json:"category_id"`
	LocationID     *int64 `json:"location_id"`
	AssignedUserID *int64 `json:"assigned_user_id"`
}

type AssetsService struct{}

func NewAssetsService() *AssetsService {
	return &AssetsService{}
}

func (s *AssetsService) All(ctx context.Context) ([]Asset, error) {
	return db.Table("assets").OrderBy("id").Get[Asset](ctx)
}

func (s *AssetsService) Find(ctx context.Context, id int64) (Asset, error) {
	return db.Table("assets").Find[Asset](ctx, id)
}

func (s *AssetsService) Create(ctx context.Context, asset Asset) (Asset, error) {
	if asset.JenisBarang == "" {
		return Asset{}, fmt.Errorf("jenis_barang is required")
	}
	return db.Table("assets").InsertReturning[Asset](
		ctx,
		db.Values{
			"nomor_aset":       asset.NomorAset,
			"jenis_barang":     asset.JenisBarang,
			"tempat":           asset.Tempat,
			"pengguna":         asset.Pengguna,
			"kondisi":          asset.Kondisi,
			"category_id":      asset.CategoryID,
			"location_id":      asset.LocationID,
			"assigned_user_id": asset.AssignedUserID,
		},
	)
}

func (s *AssetsService) Update(ctx context.Context, id int64, asset Asset) (Asset, error) {
	if asset.JenisBarang == "" {
		return Asset{}, fmt.Errorf("jenis_barang is required")
	}
	return db.Table("assets").WhereEq("id", id).UpdateReturning[Asset](
		ctx,
		db.Values{
			"nomor_aset":       asset.NomorAset,
			"jenis_barang":     asset.JenisBarang,
			"tempat":           asset.Tempat,
			"pengguna":         asset.Pengguna,
			"kondisi":          asset.Kondisi,
			"category_id":      asset.CategoryID,
			"location_id":      asset.LocationID,
			"assigned_user_id": asset.AssignedUserID,
		},
	)
}

func (s *AssetsService) Delete(ctx context.Context, id int64) (Asset, error) {
	return db.Table("assets").WhereEq("id", id).DeleteReturning[Asset](ctx)
}
