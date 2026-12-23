package models

import (
	"context"
	"strconv"
	"strings"
	"time"

	"go.laravel.com/auth"
)

type User struct {
	ID              int64      `json:"id"`
	Name            string     `json:"name"`
	Email           string     `json:"email"`
	Role            string     `json:"role"`
	Status          string     `json:"status"`
	EmailVerifiedAt *time.Time `json:"email_verified_at"`
	Password        string     `json:"-"`
	RememberToken   *string    `json:"-"`
	CreatedAt       time.Time  `json:"created_at"`
	UpdatedAt       time.Time  `json:"updated_at"`
}

func (u User) AuthIdentifier() string {
	return strconv.FormatInt(u.ID, 10)
}

func (u User) AuthPassword() string {
	return u.Password
}

func (u User) AuthRememberToken() string {
	if u.RememberToken == nil {
		return ""
	}

	return *u.RememberToken
}

func (u User) IsAdmin() bool {
	return strings.EqualFold(u.Role, "admin")
}

func (u User) IsUser() bool {
	return strings.EqualFold(u.Role, "user")
}

func CurrentUser(ctx context.Context) *User {
	return auth.User[User](ctx)
}
