package services

import (
	"context"
	"encoding/json"
)

type FigCraftTextParams struct {
	X          float64
	Y          float64
	Parent     int
	Characters string
	Name       string
	FontSize   float64
	FontWeight int
}

func (c *FigCraftClient) CreateText(
	ctx context.Context,
	input FigCraftTextParams,
) (json.RawMessage, error) {

	params := map[string]any{
		"type":       "text",
		"x":          input.X,
		"y":          input.Y,
		"characters": input.Characters,
		"name":       input.Name,
	}

	if input.Parent > 0 {
		params["parent"] = input.Parent
	}

	props := map[string]any{}

	if input.FontSize > 0 {
		props["fontSize"] = input.FontSize
	}

	if input.FontWeight > 0 {
		props["fontWeight"] = input.FontWeight
	}

	if len(props) > 0 {
		params["props"] = props
	}

	return c.CreateNode(ctx, params)
}