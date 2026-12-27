// Dev only, never packaged. Renders section-members_gate (and kz-home-intro) of a
// theme from JSON cases with stub template funcs, so the gate can be tested
// without core. Stdlib only: no go.mod, run it as
//
//	go run themes/kazahana/dev/gate-render/main.go <themeDir> <cases.json> <outDir>
//
// Every case is written to <outDir>/<name>.html. A case that fails to execute is
// reported and the run goes on; the exit code is 1 when any case failed.
package main

import (
	"encoding/json"
	"fmt"
	"html/template"
	"os"
	"path/filepath"
	"strconv"
	"strings"
)

type tcase struct {
	Name     string         `json:"name"`
	Template string         `json:"template"` // default "section-members_gate"
	Data     map[string]any `json:"data"`
}

func atoiAny(v any) int {
	n, _ := strconv.Atoi(strings.TrimSpace(fmt.Sprint(v)))
	return n
}

// ctaStub mirrors core's cta: relative paths, http, https, mailto, tel and sms
// pass; "//host", javascript:, an empty value and everything else give "#".
func ctaStub(v any) template.URL {
	s := strings.TrimSpace(fmt.Sprint(v))
	switch {
	case strings.HasPrefix(s, "//"):
		return "#"
	case strings.HasPrefix(s, "/"), strings.HasPrefix(s, "http://"), strings.HasPrefix(s, "https://"),
		strings.HasPrefix(s, "mailto:"), strings.HasPrefix(s, "tel:"), strings.HasPrefix(s, "sms:"):
		return template.URL(s)
	}
	return "#"
}

// ints turns every whole float64 into int: core passes int/int64, never float64.
func ints(v any) any {
	switch x := v.(type) {
	case float64:
		if x == float64(int(x)) {
			return int(x)
		}
	case map[string]any:
		for k, e := range x {
			x[k] = ints(e)
		}
	case []any:
		for i, e := range x {
			x[i] = ints(e)
		}
	}
	return v
}

func main() {
	if len(os.Args) != 4 {
		fmt.Fprintln(os.Stderr, "usage: gate-render <themeDir> <cases.json> <outDir>")
		os.Exit(2)
	}
	theme, casesPath, out := os.Args[1], os.Args[2], os.Args[3]
	funcs := template.FuncMap{
		"dict": func(kv ...any) map[string]any {
			m := map[string]any{}
			for i := 0; i+1 < len(kv); i += 2 {
				m[fmt.Sprint(kv[i])] = kv[i+1]
			}
			return m
		},
		"list": func(v ...any) []any { return v },
		"default": func(d, v any) any {
			if v == nil || v == "" || v == false || v == 0 {
				return d
			}
			return v
		},
		"cta":       ctaStub,
		"atoi":      atoiAny,
		"hasPrefix": func(s, p any) bool { return strings.HasPrefix(fmt.Sprint(s), fmt.Sprint(p)) },
		"contains":  func(s, sub any) bool { return strings.Contains(fmt.Sprint(s), fmt.Sprint(sub)) },
		"add":       func(a, b any) int { return atoiAny(a) + atoiAny(b) },
		"sub":       func(a, b any) int { return atoiAny(a) - atoiAny(b) },
		"split":     func(s, sep any) []string { return strings.Split(fmt.Sprint(s), fmt.Sprint(sep)) },
		"hasSuffix": func(s, p any) bool { return strings.HasSuffix(fmt.Sprint(s), fmt.Sprint(p)) },
		"trimSuffix": func(s, suf any) string {
			return strings.TrimSuffix(fmt.Sprint(s), fmt.Sprint(suf))
		},
		"initial": func(s any) string {
			r := []rune(strings.TrimSpace(fmt.Sprint(s)))
			if len(r) == 0 {
				return ""
			}
			return strings.ToUpper(string(r[0]))
		},
		"t":     noop,
		"terms": noop,
		"year":  noop,
		"query": func(...any) map[string]any {
			return map[string]any{"Items": []any{}, "Total": 0, "Pages": 0, "Page": 1}
		},
		"formatDate": noop,
		"imgsrc":     noop,
		"srcset":     noop,
		"div": func(a, b any) int {
			if atoiAny(b) == 0 {
				return 0
			}
			return atoiAny(a) / atoiAny(b)
		},
		"mod": func(a, b any) int {
			if atoiAny(b) == 0 {
				return 0
			}
			return atoiAny(a) % atoiAny(b)
		},
		"refs":       func(any) []map[string]any { return nil },
		"ref":        func(any) any { return nil },
		"queryParam": func(...any) string { return "" },
		"pageNum":    func(...any) int { return 1 },
		"seq": func(n any) []int {
			m := min(max(atoiAny(n), 0), 200)
			s := make([]int, m)
			for i := range s {
				s[i] = i
			}
			return s
		},
		"trim":          func(s any) string { return strings.TrimSpace(fmt.Sprint(s)) },
		"trimPrefix":    func(s, p any) string { return strings.TrimPrefix(fmt.Sprint(s), fmt.Sprint(p)) },
		"lower":         func(s any) string { return strings.ToLower(fmt.Sprint(s)) },
		"join":          func(v any, sep any) string { return fmt.Sprint(v) },
		"hmf":           func(...any) template.HTMLAttr { return "" },
		"sanitisedHTML": func(s any) template.HTML { return template.HTML(fmt.Sprint(s)) },
		"docBody":       func(s any) map[string]any { return map[string]any{"HTML": template.HTML(fmt.Sprint(s))} },
		"upper":         func(s any) string { return strings.ToUpper(fmt.Sprint(s)) },
	}
	t := template.New("root").Funcs(funcs)
	for _, g := range []string{"partials/*.html", "sections/*.html"} {
		files, _ := filepath.Glob(filepath.Join(theme, g))
		if _, err := t.ParseFiles(files...); err != nil {
			// a func the stubs do not know: add it to funcs above
			fmt.Fprintln(os.Stderr, "parse:", err)
			os.Exit(1)
		}
	}
	raw, err := os.ReadFile(casesPath)
	if err != nil {
		fmt.Fprintln(os.Stderr, err)
		os.Exit(1)
	}
	var cases []tcase
	if err := json.Unmarshal(raw, &cases); err != nil {
		fmt.Fprintln(os.Stderr, "cases:", err)
		os.Exit(1)
	}
	if err := os.MkdirAll(out, 0o755); err != nil {
		fmt.Fprintln(os.Stderr, err)
		os.Exit(1)
	}
	failed := 0
	for _, c := range cases {
		name := c.Template
		if name == "" {
			name = "section-members_gate"
		}
		var sb strings.Builder
		err := t.ExecuteTemplate(&sb, name, ints(c.Data))
		if err != nil {
			failed++
			fmt.Fprintf(os.Stderr, "FAIL %s: %v\n", c.Name, err)
			continue
		}
		if err := os.WriteFile(filepath.Join(out, c.Name+".html"), []byte(sb.String()), 0o644); err != nil {
			fmt.Fprintln(os.Stderr, err)
			os.Exit(1)
		}
		fmt.Println("ok  ", c.Name)
	}
	if failed > 0 {
		os.Exit(1)
	}
}

// noop stands in for core funcs the gate never uses.
func noop(args ...any) string { return "" }
