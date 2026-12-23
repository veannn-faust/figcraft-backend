package routes

import (
	"net/http"

	"go.laravel.com/config"
	"go.laravel.com/routing"
	"go.laravel.com/web"

	"app/handlers/auth"
	"app/handlers/welcome"
	"app/middleware"
)

func Web(route *routing.Router, cfg *config.Config) {
	route.Get("/", welcome.Show)
	route.Get("/login", auth.ShowLogin)

	route.Post("/api/auth/login", authLogin)
	route.Get("/api/auth/me", authMe)
	route.Post("/api/auth/logout", authLogout)

	route.Get("/api/users", usersIndex).Middleware(middleware.Admin{})
	route.Post("/api/users", usersStore).Middleware(middleware.Admin{})
	route.Put("/api/users/{id}", usersUpdate).Middleware(middleware.Admin{})
	route.Delete("/api/users/{id}", usersDestroy).Middleware(middleware.Admin{})

	route.Fallback(func(*web.Request) *web.Response {
		return web.Abort(http.StatusNotFound)
	})
}
