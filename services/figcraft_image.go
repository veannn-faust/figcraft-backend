package services

import (
	"context"
	"encoding/json"
)

type FigCraftImageParams struct {
	Path   string
	X      float64
	Y      float64
	Width  float64
	Height float64
	Parent int
	Name   string
	Mode   string
}

func (c *FigCraftClient) CreateImage(
	ctx context.Context,
	input FigCraftImageParams,
) (json.RawMessage, error) {

	params := map[string]any{
		"path": input.Path,
		"x":    input.X,
		"y":    input.Y,
	}

	if input.Width > 0 {
		params["width"] = input.Width
	}

	if input.Height > 0 {
		params["height"] = input.Height
	}

	if input.Parent > 0 {
		params["parent"] = input.Parent
	}

	if input.Name != "" {
		params["name"] = input.Name
	}

	if input.Mode != "" {
		params["mode"] = input.Mode
	}

	return c.Execute(ctx, "image.place", params)
}