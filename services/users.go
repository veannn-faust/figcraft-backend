package services

import (
	"context"
	"fmt"

	"go.laravel.com/db"
	"golang.org/x/crypto/bcrypt"
)

type User struct {
	ID         int64  `json:"id"`
	Name       string `json:"name"`
	Email      string `json:"email"`
	Jabatan    *string `json:"jabatan"`
	Departemen *string `json:"departemen"`
	Status     *string `json:"status"`
	Role       *string `json:"role"`
	Password   string `json:"-"`
}

type UsersService struct{}

func NewUsersService() *UsersService {
	return &UsersService{}
}

func StringPtr(value string) *string {
    return &value
}

func (s *UsersService) All(ctx context.Context) ([]User, error) {
	return db.Table("users").OrderBy("id").Get[User](ctx)
}

func (s *UsersService) Create(ctx context.Context, user User) (User, error) {
	if user.Name == "" {
		return User{}, fmt.Errorf("name is required")
	}
	if user.Email == "" {
		return User{}, fmt.Errorf("email is required")
	}
	if user.Password == "" {
		return User{}, fmt.Errorf("password is required")
	}

	password, err := bcrypt.GenerateFromPassword([]byte(user.Password), bcrypt.DefaultCost)
	if err != nil {
		return User{}, err
	}

	return db.Table("users").InsertReturning[User](
		ctx,
		db.Values{
			"name":       user.Name,
			"email":      user.Email,
			"password":   string(password),
			"jabatan":    user.Jabatan,
			"departemen": user.Departemen,
			"status":     user.Status,
			"role":       user.Role,
		},
	)
}

func (s *UsersService) Update(ctx context.Context, id int64, user User) (User, error) {
	if user.Name == "" {
		return User{}, fmt.Errorf("name is required")
	}
	if user.Email == "" {
		return User{}, fmt.Errorf("email is required")
	}

	values := db.Values{
		"name":       user.Name,
		"email":      user.Email,
		"jabatan":    user.Jabatan,
		"departemen": user.Departemen,
		"status":     user.Status,
		"role":       user.Role,
	}

	if user.Password != "" {
		password, err := bcrypt.GenerateFromPassword([]byte(user.Password), bcrypt.DefaultCost)
		if err != nil {
			return User{}, err
		}
		values["password"] = string(password)
	}

	return db.Table("users").WhereEq("id", id).UpdateReturning[User](ctx, values)
}

func (s *UsersService) Delete(ctx context.Context, id int64) (User, error) {
	return db.Table("users").WhereEq("id", id).DeleteReturning[User](ctx)
}
