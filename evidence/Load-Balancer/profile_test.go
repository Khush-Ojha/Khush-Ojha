package main

import (
	"net/http"
	"net/http/httptest"
	"sync"
	"testing"
)

func pool() *ServerPool {
	return &ServerPool{backends: []*Backend{{Alive: true}, {Alive: true}, {Alive: true}}}
}

func TestDistribution(t *testing.T) {
	p := pool()
	p.backends[1].SetAlive(false)
	hits := make(map[*Backend]int)
	for i := 0; i < 3000; i++ {
		hits[p.GetNextPeer()]++
	}
	if hits[p.backends[0]] != 1500 || hits[p.backends[2]] != 1500 || hits[p.backends[1]] != 0 {
		t.Fatal(hits)
	}
	p.backends[1].SetAlive(true)
	hits = make(map[*Backend]int)
	for i := 0; i < 3000; i++ {
		hits[p.GetNextPeer()]++
	}
	for _, b := range p.backends {
		if hits[b] != 1000 {
			t.Fatal(hits)
		}
	}
}
func TestUnavailable(t *testing.T) {
	serverPool.backends = []*Backend{{Alive: false}}
	defer func() { serverPool.backends = nil }()
	w := httptest.NewRecorder()
	loadBalancer(w, httptest.NewRequest(http.MethodGet, "/", nil))
	if w.Code != http.StatusServiceUnavailable {
		t.Fatal(w.Code)
	}
}
func TestConcurrentSelection(t *testing.T) {
	p := pool()
	var wg sync.WaitGroup
	start := make(chan struct{})
	for worker := 0; worker < 8; worker++ {
		wg.Add(1)
		go func() {
			defer wg.Done()
			<-start
			for i := 0; i < 1000; i++ {
				if p.GetNextPeer() == nil {
					t.Error("no peer")
					return
				}
			}
		}()
	}
	close(start)
	for i := 0; i < 1000; i++ {
		p.backends[1].SetAlive(i%2 == 0)
	}
	wg.Wait()
}
func BenchmarkSelectPeer(b *testing.B) {
	p := pool()
	b.ReportAllocs()
	b.ResetTimer()
	for i := 0; i < b.N; i++ {
		if p.GetNextPeer() == nil {
			b.Fatal("no peer")
		}
	}
}
