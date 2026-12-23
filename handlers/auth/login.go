package auth

import (
    "app/models"
    "go.laravel.com/inertia"
    "go.laravel.com/web"
)

func ShowLogin(r *web.Request) *web.Response {
    if models.CurrentUser(r.Context()) != nil {
        return web.Redirect("/")
    }

    return inertia.Render("Login", inertia.Props{})
}