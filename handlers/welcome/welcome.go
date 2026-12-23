package welcome

import (
    "app/models"
    "go.laravel.com/inertia"
    "go.laravel.com/web"
)

func Show(r *web.Request) *web.Response {
    user := models.CurrentUser(r.Context())
    if user == nil {
        return web.Redirect("/login")
    }

    return inertia.Render("Dashboard", inertia.Props{})
}