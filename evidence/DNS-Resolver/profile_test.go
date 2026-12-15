package main

import (
	"testing"
	"time"
)

func TestCacheExpiry(t *testing.T) {
	const name = "example.test"
	cache = make(map[string]CacheEntry)
	if _, ok := getFromCache(name); ok {
		t.Fatal("unexpected hit")
	}
	saveToCache(name, "192.0.2.5", 60)
	if ip, ok := getFromCache(name); !ok || ip != "192.0.2.5" {
		t.Fatal("missing fresh answer")
	}
	entry := cache[name]
	entry.ExpiresAt = time.Now().Add(-time.Second)
	cache[name] = entry
	if _, ok := getFromCache(name); ok {
		t.Fatal("expired answer returned")
	}
}
