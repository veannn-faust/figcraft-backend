package middleware

import (
	"net/http"

	"app/models"
	"go.laravel.com/web"
)

type Admin struct{}

func (Admin) Handle(r *web.Request, next web.Next) *web.Response {
	user := models.CurrentUser(r.Context())

	if user == nil || !user.IsAdmin() {
		return web.Abort(http.StatusForbidden)
	}

	return next(r)
}
