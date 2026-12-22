package services

import (
    "context"
    "fmt"

    "go.laravel.com/db"
)

type Category struct {
    ID          int64  `json:"id"`
    Nama        string `json:"nama"`
    Deskripsi   string `json:"deskripsi"`
}

type Location struct {
    ID          int64  `json:"id"`
    Nama        string `json:"nama"`
    Kode        string `json:"kode"`
    Keterangan  string `json:"keterangan"`
}

type CategoriesService struct{}

func NewCategoriesService() *CategoriesService {
    return &CategoriesService{}
}

func (s *CategoriesService) All(ctx context.Context) ([]Category, error) {
    return db.Table("categories").OrderBy("id").Get[Category](ctx)
}

func (s *CategoriesService) Create(ctx context.Context, item Category) (Category, error) {
    if item.Nama == "" {
        return Category{}, fmt.Errorf("nama is required")
    }

    return db.Table("categories").InsertReturning[Category](
        ctx,
        db.Values{
            "nama": item.Nama,
            "deskripsi": item.Deskripsi,
        },
    )
}

func (s *CategoriesService) Update(ctx context.Context, id int64, item Category) (Category, error) {
    if item.Nama == "" {
        return Category{}, fmt.Errorf("nama is required")
    }

    return db.Table("categories").WhereEq("id", id).UpdateReturning[Category](
        ctx,
        db.Values{
            "nama": item.Nama,
            "deskripsi": item.Deskripsi,
        },
    )
}

func (s *CategoriesService) Delete(ctx context.Context, id int64) (Category, error) {
    return db.Table("categories").WhereEq("id", id).DeleteReturning[Category](ctx)
}

type LocationsService struct{}

func NewLocationsService() *LocationsService {
    return &LocationsService{}
}

func (s *LocationsService) All(ctx context.Context) ([]Location, error) {
    return db.Table("locations").OrderBy("id").Get[Location](ctx)
}

func (s *LocationsService) Create(ctx context.Context, item Location) (Location, error) {
    if item.Nama == "" {
        return Location{}, fmt.Errorf("nama is required")
    }

    return db.Table("locations").InsertReturning[Location](
        ctx,
        db.Values{
            "nama": item.Nama,
            "kode": item.Kode,
            "keterangan": item.Keterangan,
        },
    )
}

func (s *LocationsService) Update(ctx context.Context, id int64, item Location) (Location, error) {
    if item.Nama == "" {
        return Location{}, fmt.Errorf("nama is required")
    }

    return db.Table("locations").WhereEq("id", id).UpdateReturning[Location](
        ctx,
        db.Values{
            "nama": item.Nama,
            "kode": item.Kode,
            "keterangan": item.Keterangan,
        },
    )
}

func (s *LocationsService) Delete(ctx context.Context, id int64) (Location, error) {
    return db.Table("locations").WhereEq("id", id).DeleteReturning[Location](ctx)
}
