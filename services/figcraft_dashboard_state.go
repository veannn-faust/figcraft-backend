package services

import (
	"fmt"
	"os"
	"path/filepath"
	"strconv"
	"strings"
)

const figCraftDashboardIDPath = "storage/framework/cache/figcraft-dashboard.id"

func LoadFigCraftDashboardID() int64 {
	data, err := os.ReadFile(figCraftDashboardIDPath)
	if err != nil {
		return 0
	}

	id, err := strconv.ParseInt(strings.TrimSpace(string(data)), 10, 64)
	if err != nil {
		return 0
	}

	return id
}

func SaveFigCraftDashboardID(id int64) error {
	if id <= 0 {
		return fmt.Errorf("dashboard id harus lebih besar dari 0")
	}

	dir := filepath.Dir(figCraftDashboardIDPath)
	if err := os.MkdirAll(dir, 0755); err != nil {
		return fmt.Errorf("failed to create dashboard state directory: %w", err)
	}

	if err := os.WriteFile(figCraftDashboardIDPath, []byte(strconv.FormatInt(id, 10)), 0600); err != nil {
		return fmt.Errorf("failed to save dashboard id: %w", err)
	}

	return nil
}
