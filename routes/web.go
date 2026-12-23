package routes

import (
    "net/http"

    "go.laravel.com/config"
    "go.laravel.com/routing"
    "go.laravel.com/web"

    "app/handlers/auth"
    "app/handlers/welcome"
)

func Web(route *routing.Router, cfg *config.Config) {
    route.Get("/", welcome.Show)
    route.Get("/login", auth.ShowLogin)

    route.Post("/api/auth/login", authLogin)
    route.Get("/api/auth/me", authMe)
    route.Post("/api/auth/logout", authLogout)

    route.Fallback(func(*web.Request) *web.Response {
        return web.Abort(http.StatusNotFound)
    })
}