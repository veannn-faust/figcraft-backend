package services

import (
	"context"
	"encoding/json"
)

type FigCraftCardBuilder struct {
	Client *FigCraftClient
}

func NewFigCraftCardBuilder(client *FigCraftClient) *FigCraftCardBuilder {
	return &FigCraftCardBuilder{
		Client: client,
	}
}

type FigCraftCardParams struct {
	X      float64
	Y      float64
	Width  float64
	Height float64
	Parent int
	Title  string
	Value  string
	Color  string
}

func (b *FigCraftCardBuilder) Create(
	ctx context.Context,
	input FigCraftCardParams,
) (json.RawMessage, error) {

	params := map[string]any{
		"type":   "frame",
		"x":      input.X,
		"y":      input.Y,
		"width":  input.Width,
		"height": input.Height,
		"name":   input.Title + " Card",
		"children": []map[string]any{
			{
				"type":       "text",
				"x":          20,
				"y":          20,
				"characters": input.Title,
				"name":       "Card Title",
				"props": map[string]any{
					"fontSize":   16,
					"fontWeight": 500,
				},
			},
			{
				"type":       "text",
				"x":          20,
				"y":          60,
				"characters": input.Value,
				"name":       "Card Value",
				"props": map[string]any{
					"fontSize":   32,
					"fontWeight": 700,
				},
			},
		},
	}

	if input.Parent > 0 {
		params["parent"] = input.Parent
	}

	if input.Color != "" {
		params["props"] = map[string]any{
			"fill":         input.Color,
			"cornerRadius": 24,
		}
	}

	return b.Client.CreateNode(ctx, params)
}