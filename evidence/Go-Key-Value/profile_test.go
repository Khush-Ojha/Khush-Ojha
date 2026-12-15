package main

import (
	"fmt"
	"os"
	"strings"
	"testing"
)

func TestReplay(t *testing.T) {
	t.Chdir(t.TempDir())
	var log strings.Builder
	for i := 0; i < 1000; i++ {
		fmt.Fprintf(&log, "SET key%d value%d\n", i, i)
	}
	log.WriteString("SET key1 replacement\nSETEX transient 20 example\n")
	if err := os.WriteFile("database.aof", []byte(log.String()), 0600); err != nil {
		t.Fatal(err)
	}
	db.data = make(map[string]Item)
	loadAOF()
	for i := 0; i < 1000; i++ {
		want := fmt.Sprintf("value%d", i)
		if i == 1 {
			want = "replacement"
		}
		if db.data[fmt.Sprintf("key%d", i)].Value != want {
			t.Fatalf("bad value for key%d", i)
		}
	}
	if item, ok := db.data["transient"]; !ok || item.Value != "example" {
		t.Fatal("missing transient key")
	} else {
		t.Logf("replayed SETEX expiry = %d (zero means permanent)", item.Expiry)
	}
}
