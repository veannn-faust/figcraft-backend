package services

import (
	"bufio"
	"context"
	"encoding/json"
	"fmt"
	"net"
	"os"
	"strings"
	"sync"
	"time"
)

type FigCraftClient struct {
	Addr  string
	Token string

	TokenPath string
	mu        sync.Mutex
	nextID    int
}

type FigCraftResponse struct {
	ID     int             `json:"id"`
	OK     bool            `json:"ok"`
	Result json.RawMessage `json:"result"`
	Error  json.RawMessage `json:"error"`
}

func NewFigCraftClient() (*FigCraftClient, error) {
	addr := os.Getenv("FIGCRAFT_HOST")
	if addr == "" {
		addr = "127.0.0.1:7979"
	}

	tokenPath := os.Getenv("FIGCRAFT_TOKEN_PATH")
	if tokenPath == "" {
		tokenPath = os.ExpandEnv(
			`$APPDATA\FigCraft\control\7979.token`,
		)
	}

	data, err := os.ReadFile(tokenPath)
	if err != nil {
		return nil, fmt.Errorf("failed to read FigCraft token: %w", err)
	}

	token := strings.TrimSpace(string(data))
	if token == "" {
		return nil, fmt.Errorf("FigCraft token is empty")
	}

	return &FigCraftClient{
		Addr:      addr,
		Token:     token,
		TokenPath: tokenPath,
		nextID:    1,
	}, nil
}

func (c *FigCraftClient) Call(
	ctx context.Context,
	method string,
	params map[string]any,
) (json.RawMessage, error) {
	c.mu.Lock()
	id := c.nextID
	c.nextID++
	c.mu.Unlock()

	conn, err := (&net.Dialer{}).DialContext(ctx, "tcp", c.Addr)
	if err != nil {
		return nil, fmt.Errorf("failed to connect to FigCraft: %w", err)
	}
	defer conn.Close()

	if deadline, ok := ctx.Deadline(); ok {
		_ = conn.SetDeadline(deadline)
	} else {
		_ = conn.SetDeadline(time.Now().Add(10 * time.Second))
	}
	tokenData, err := os.ReadFile(c.TokenPath)
	if err != nil {
		return nil, fmt.Errorf("failed to read FigCraft token: %w", err)
	}

	token := strings.TrimSpace(string(tokenData))
	if token == "" {
		return nil, fmt.Errorf("FigCraft token is empty")
	}

	request := map[string]any{
		"id":     id,
		"token":  token,
		"method": method,
		"params": params,
	}

	payload, err := json.Marshal(request)
	if err != nil {
		return nil, fmt.Errorf("failed to encode FigCraft request: %w", err)
	}

	if _, err := conn.Write(append(payload, '\n')); err != nil {
		return nil, fmt.Errorf("failed to send FigCraft request: %w", err)
	}

	reader := bufio.NewReader(conn)

	line, err := reader.ReadBytes('\n')
	if err != nil {
		return nil, fmt.Errorf("failed to read FigCraft response: %w", err)
	}

	var response FigCraftResponse
	if err := json.Unmarshal(line, &response); err != nil {
		return nil, fmt.Errorf("invalid FigCraft response: %w", err)
	}

	if !response.OK {
		return nil, fmt.Errorf(
			"FigCraft request failed: %s",
			string(response.Error),
		)
	}

	return response.Result, nil
}

func (c *FigCraftClient) Execute(
	ctx context.Context,
	command string,
	params map[string]any,
) (json.RawMessage, error) {
	return c.Call(ctx, "engine.execute", map[string]any{
		"command": command,
		"params":  params,
	})
}

func (c *FigCraftClient) CreateNode(
	ctx context.Context,
	params map[string]any,
) (json.RawMessage, error) {
	return c.Execute(ctx, "node.create", params)
}

func (c *FigCraftClient) SetNode(
	ctx context.Context,
	params map[string]any,
) (json.RawMessage, error) {
	return c.Execute(ctx, "node.set", params)
}

func (c *FigCraftClient) GetNode(
	ctx context.Context,
	id int64,
) (json.RawMessage, error) {
	return c.Execute(ctx, "node.get", map[string]any{
		"id": id,
	})
}

func (c *FigCraftClient) CreateFrame(
	ctx context.Context,
	params map[string]any,
) (json.RawMessage, error) {
	return c.Execute(ctx, "frame.create", params)
}

func (c *FigCraftClient) Commands(
	ctx context.Context,
) (json.RawMessage, error) {
	return c.Call(ctx, "engine.commands", map[string]any{})
}
