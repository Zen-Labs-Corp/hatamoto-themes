#!/usr/bin/env python3
"""Seed a FRESH local Hatamoto site from a site-type seed (site-types/<type>/seed.json).

Creates the owner, finishes the setup wizard ("start empty"), then adds what the
seed lists: generated or committed images in the media library, categories, extra schemas, forms (through the admin),
people (author profiles that are not users, at /author/<slug>), pages built from sections (the home page becomes the homepage), posts and
entities with spread-out publish dates, and menus (header, footer, sidebar,
nested items allowed). An entry's optional "byline" is a person slug. The owner may carry
an author profile (job_title, short_bio, bio, on_team, photo) and the site a header button.
The seed may also carry an optional business block (phone, hours, address, profile).
In string values, {{media:<name>}} becomes the uploaded file's URL and {{date:+N}} / {{date:-N}}
become today (UTC) plus or minus N days as YYYY-MM-DD.
Run by scripts/dev-site.sh; see site-types/README.md for
the seed format.

Env: DATABASE_URL (must point at this machine), BASE (the running server),
     HATAMOTO_BIN (default hatamoto), PSQL (default psql).
Usage: python3 scripts/seed-site.py site-types/<type>/seed.json
"""
import atexit, datetime, time, http.cookiejar, json, os, re, shutil, struct, subprocess, sys, tempfile, urllib.error, urllib.parse, urllib.request, uuid, zlib

DB = os.environ.get("DATABASE_URL", "")
BASE = os.environ.get("BASE", "").rstrip("/")
BIN = os.environ.get("HATAMOTO_BIN", "hatamoto")
PSQL = os.environ.get("PSQL", "psql")
if urllib.parse.urlparse(DB).hostname not in ("127.0.0.1", "localhost", "::1"):
    sys.exit("seed: refusing a non-local DATABASE_URL")
if not BASE.startswith("http://127.0.0.1:") and not BASE.startswith("http://localhost:"):
    sys.exit("seed: BASE must be a local server")
if len(sys.argv) != 2:
    sys.exit(__doc__)
S = json.load(open(sys.argv[1]))
SEED_DIR = os.path.dirname(os.path.abspath(sys.argv[1]))
MIMES = {".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png", ".webp": "image/webp",
         ".pdf": "application/pdf", ".mp3": "audio/mpeg"}
OWNER = S["owner"]


def sh(*a, stdin=None):
    return subprocess.run(a, input=stdin, capture_output=True, text=True)


def sql(q, *params):
    # Values travel as psql variables (:'v1'), never spliced into the SQL text.
    args = [PSQL, DB, "-v", "ON_ERROR_STOP=1", "-qtAX"]
    for i, p in enumerate(params, 1):
        args += ["-v", f"v{i}={p}"]
    r = subprocess.run(args, input=q, capture_output=True, text=True)
    if r.returncode:
        sys.exit("seed: sql failed: " + r.stderr.strip())
    return r.stdout.strip()


# ---- generated images (PNG, no dependencies) -------------------------------------------------

def hexrgb(h):
    h = h.lstrip("#")
    return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))


def png(path, w, h, colours, style):
    """A flat, deterministic illustration: a diagonal gradient plus a pattern."""
    a, b = hexrgb(colours[0]), hexrgb(colours[1 % len(colours)])
    c = hexrgb(colours[2 % len(colours)])
    rows = []
    for y in range(h):
        row = bytearray(b"\x00")
        for x in range(w):
            t = (x / w + y / h) / 2
            px = [int(a[i] + (b[i] - a[i]) * t) for i in range(3)]
            on = False
            if style == "stripes":
                on = ((x + y) // max(8, w // 40)) % 2 == 0
            elif style == "dots":
                g = max(16, w // 24)
                on = (x % g - g / 2) ** 2 + (y % g - g / 2) ** 2 < (g / 6) ** 2
            elif style == "arcs":
                r = ((x - w * 0.7) ** 2 + (y - h * 1.1) ** 2) ** 0.5
                on = int(r / max(10, w // 30)) % 2 == 0
            elif style == "grid":
                g = max(20, w // 16)
                on = x % g < 2 or y % g < 2
            if on:
                px = [int(px[i] * 0.78 + c[i] * 0.22) for i in range(3)]
            row += bytes(px)
        rows.append(bytes(row))
    raw = zlib.compress(b"".join(rows), 9)

    def chunk(t, d):
        return struct.pack(">I", len(d)) + t + d + struct.pack(">I", zlib.crc32(t + d) & 0xFFFFFFFF)
    with open(path, "wb") as f:
        f.write(b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", struct.pack(">IIBBBBB", w, h, 8, 2, 0, 0, 0))
                + chunk(b"IDAT", raw) + chunk(b"IEND", b""))


# ---- admin session ---------------------------------------------------------------------------

jar = http.cookiejar.CookieJar()


class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *a, **k):
        return None


op = urllib.request.build_opener(urllib.request.HTTPCookieProcessor(jar), NoRedirect())
NAV = {"Sec-Fetch-Site": "same-origin", "Sec-Fetch-Mode": "navigate", "Sec-Fetch-Dest": "document"}
TOKEN = ""


def get(path):
    # Follows same-site redirects by hand (the wizard sends the owner through its steps).
    for _ in range(6):
        req = urllib.request.Request(BASE + path, headers=NAV)
        try:
            r = op.open(req)
            return r.status, r.read().decode("utf-8", "replace")
        except urllib.error.HTTPError as e:
            loc = e.headers.get("Location", "")
            if e.code in (301, 302, 303, 307, 308) and loc.startswith("/"):
                path = loc
                continue
            return e.code, e.read().decode("utf-8", "replace")
    return 0, ""


def token(path):
    global TOKEN
    _, body = get(path)
    m = re.search(r'<meta name="csrf-token" content="([^"]*)"', body)
    TOKEN = m.group(1) if m else next((c.value for c in jar if c.name == "hatamoto_csrf"), "")


def put_json(path, obj):
    req = urllib.request.Request(BASE + path, data=json.dumps(obj).encode(), method="PUT", headers={
        "Content-Type": "application/json", "Origin": BASE, "X-CSRF-Token": TOKEN,
        "Sec-Fetch-Site": "same-origin", "Sec-Fetch-Mode": "cors", "Sec-Fetch-Dest": "empty"})
    try:
        r = op.open(req)
        code, body = r.status, r.read()
    except urllib.error.HTTPError as e:
        code, body = e.code, e.read()
    try:
        return code, json.loads(body)
    except ValueError:
        return code, {"error": body.decode("utf-8", "replace")[:200]}


def form_reply(path, **kv):
    kv["_csrf"] = TOKEN
    req = urllib.request.Request(BASE + path, data=urllib.parse.urlencode(kv).encode(),
                                 headers={**NAV, "Origin": BASE, "X-CSRF-Token": TOKEN})
    try:
        r = op.open(req)
        return r.status, r.read().decode("utf-8", "replace")
    except urllib.error.HTTPError as e:
        return e.code, e.read().decode("utf-8", "replace")


def form(path, **kv):
    return form_reply(path, **kv)[0]


def upload(path, mime="image/png"):
    bnd = "----seed" + uuid.uuid4().hex
    name = os.path.basename(path)
    body = (f"--{bnd}\r\nContent-Disposition: form-data; name=\"_csrf\"\r\n\r\n{TOKEN}\r\n"
            f"--{bnd}\r\nContent-Disposition: form-data; name=\"file\"; filename=\"{name}\"\r\n"
            f"Content-Type: {mime}\r\n\r\n").encode() + open(path, "rb").read() + f"\r\n--{bnd}--\r\n".encode()
    req = urllib.request.Request(BASE + "/admin/media/upload", data=body, headers={
        **NAV, "Origin": BASE, "X-CSRF-Token": TOKEN, "Content-Type": "multipart/form-data; boundary=" + bnd})
    try:
        code = op.open(req).status
    except urllib.error.HTTPError as e:
        code = e.code
    if code >= 400:
        sys.exit(f"seed: upload {name} answered {code}")
    return sql("select public_url from hatamoto_media where original_filename = :'v1' order by created_at desc limit 1", name)


def ok(step, code):
    print(f"{step}: {code}")
    if code >= 400:
        sys.exit(f"seed: {step} failed ({code})")


# A site that finished its setup wizard (a kit-applied site) only gets what is missing.
SET_UP = sql("select coalesce((select setup_completed_at is not null from hatamoto_site_config limit 1), false)") == "t"
if SET_UP:
    print("seed: site already set up: adding what is missing")
r = sh(BIN, "user", "create", "--email", OWNER["email"], "--name", OWNER["name"], "--role", "owner",
       "--password-stdin", stdin=OWNER["password"])
print("owner:", "created" if r.returncode == 0 else "exists (" + r.stderr.strip()[:80] + ")")
COMMENTS_ON = 0
if not SET_UP and "\"comments\"" in json.dumps(S) and sql("select to_regclass('hatamoto_comment_settings') is not null") == "t":
    # Before the first request: the server caches the comment settings for 30 s.
    # A core without comments (an older HATAMOTO_BIN) has no such table: the seed skips them.
    sql("""update hatamoto_comment_settings set enabled = true,
           settings = settings || '{"auto_close_days": 0}'::jsonb, updated_at = now()""")
    sql("""update hatamoto_entity_schemas set settings = settings || '{"comments": {"mode": "hidden"}}'::jsonb
           where slug = 'page'""")
    COMMENTS_ON = time.monotonic()
    print("comments: on (hidden on pages)")
token("/admin/login")
ok("login", form("/admin/login", email=OWNER["email"], password=OWNER["password"]))
token("/admin")
site = S["site"]
# The admin hides every screen until the profile (name and photo) is complete;
# the upload is exempt from that gate.
tmp = tempfile.mkdtemp(prefix="hm-seed-")
atexit.register(shutil.rmtree, tmp, ignore_errors=True)
av = os.path.join(tmp, "owner-avatar.png")
png(av, 256, 256, [site.get("colour", "#c23b22"), "#ffffff", "#000000"], "dots")
photo = upload(av)
os.remove(av)
ok("profile", form("/admin/profile/complete", name=OWNER["name"], photo=photo, public="true" if OWNER.get("public", True) else "false"))
if not SET_UP:
    ok("setup site", form("/admin/setup/site", name=site["name"], url="", language=site.get("language", "en"), timezone="UTC"))
    ok("setup theme", form("/admin/setup/theme", colour=site.get("colour", "#c23b22")))
    ok("setup content", form("/admin/setup/content", content="empty"))
token("/admin")
if site.get("tagline") and not SET_UP:
    sql("update hatamoto_site_config set tagline = :'v1'", site["tagline"])
hb = None if SET_UP else site.get("header_button")
if hb:
    if not (hb.get("text") and hb.get("url")):
        sys.exit("seed: site.header_button needs text and url")
    sql("""update hatamoto_site_config set theme_extra = coalesce(theme_extra, '{}'::jsonb)
           || jsonb_build_object('headerCta', :'v1'::jsonb)""", json.dumps({"text": hb["text"], "url": hb["url"]}))

biz = None if SET_UP else S.get("business")
if biz:
    # Optional business details. phone, hours (free text) and address stay in their own
    # columns (core reads them as the single source); type -> business_type; every other
    # key is a business_profile key, copied as is. Not validated like the admin form.
    if sql("""select count(*) from information_schema.columns
              where table_name = 'hatamoto_site_config' and column_name = 'business_profile'""") != "1":
        sys.exit("seed: business needs a core with business details (business_profile column)")
    addr = biz.get("address") or {}
    bad = set(addr) - {"street", "city", "state", "postal_code", "country"}
    if bad:
        sys.exit("seed: business.address: unknown keys " + ", ".join(sorted(bad)))
    sql("""update hatamoto_site_config set phone = nullif(:'v1', ''), business_hours = nullif(:'v2', ''),
           postal_address = :'v3'::jsonb""", biz.get("phone", ""), biz.get("hours", ""), json.dumps(addr))
    prof = {k: v for k, v in biz.items() if k not in ("phone", "hours", "address", "type")}
    if biz.get("type"):
        prof["business_type"] = biz["type"]
    if addr.get("street") or addr.get("city"):
        prof["office"] = True  # the default business prints a local business only with this on
    sql("update hatamoto_site_config set business_profile = coalesce(business_profile, '{}'::jsonb) || :'v1'::jsonb",
        json.dumps(prof))
    print("business:", biz.get("name") or site["name"])

# ---- media: {{media:NAME}} anywhere in the seed becomes the uploaded URL ----------------------

MEDIA = {}
for m in S.get("media", []):
    if m.get("file"):
        # A committed file next to the seed (or, for a theme's dev seed, next to its site
        # type's seed: SEED_MEDIA_DIR): uploaded as is, never deleted.
        p = None
        for d in [SEED_DIR] + ([os.path.abspath(os.environ["SEED_MEDIA_DIR"])] if os.environ.get("SEED_MEDIA_DIR") else []):
            q = os.path.normpath(os.path.join(d, m["file"]))
            if q.startswith(d + os.sep) and os.path.isfile(q):
                p = q
                break
        if p is None:
            sys.exit(f"seed: media file {m['file']} not found next to the seed")
        MEDIA[m["name"]] = upload(p, MIMES.get(os.path.splitext(p)[1].lower(), "application/octet-stream"))
    else:
        p = os.path.join(tmp, m["name"])
        png(p, m.get("w", 1600), m.get("h", 1000), m["colours"], m.get("style", "arcs"))
        MEDIA[m["name"]] = upload(p)
        os.remove(p)
    print("media", m["name"], MEDIA[m["name"]])


TODAY = datetime.datetime.now(datetime.timezone.utc).date()
DATE_TOKEN = re.compile(r"\{\{date:([+-]\d+)\}\}")


def subst(v):
    if isinstance(v, str):
        v = re.sub(r"\{\{media:([^}]+)\}\}", lambda mm: MEDIA.get(mm.group(1), ""), v)
        return DATE_TOKEN.sub(lambda mm: (TODAY + datetime.timedelta(days=int(mm.group(1)))).isoformat(), v)
    if isinstance(v, list):
        return [subst(x) for x in v]
    if isinstance(v, dict):
        return {k: subst(x) for k, x in v.items()}
    return v


S = subst(S)

# ---- schemas, terms --------------------------------------------------------------------------

for sc in S.get("schemas", []):
    # A content type the built-in install lacks (docs: "doc"). Copies the field
    # schema of an existing one ("like", default page); "settings" holds the
    # routing (url_pattern, archive_path, sitemap_group). An optional "schema"
    # adds its properties to those of "like"; its other keys replace like's.
    if sql("select count(*) from hatamoto_entity_schemas where slug = :'v1'", sc["slug"]) == "0":
        sql("""insert into hatamoto_entity_schemas (name, slug, description, schema, ui_schema, settings)
               select :'v2', :'v1', :'v3',
                      jsonb_set(schema || (:'v6'::jsonb - 'properties'), '{properties}',
                                coalesce(schema->'properties', '{}'::jsonb) || coalesce(:'v6'::jsonb->'properties', '{}'::jsonb)),
                      ui_schema, settings || :'v4'::jsonb
               from hatamoto_entity_schemas where slug = :'v5'""",
            sc["slug"], sc["name"], sc.get("description", ""), json.dumps(sc.get("settings", {})), sc.get("like", "page"),
            json.dumps(sc.get("schema", {})))
        print("schema", sc["slug"])
    else:
        print("schema", sc["slug"] + ": kept")

for t in S.get("categories", []):
    sql("insert into hatamoto_terms(kind, slug, name) values ('category', :'v1', :'v2') on conflict do nothing", t["slug"], t["name"])


# ---- person_schema: fields and URL pattern added to the built-in person type ------------------
# Saved through Settings > Content types > Person (the admin's JSON save), as a site owner would.
# Existing fields are never changed; a set-up site gets only the missing fields, its settings stay.

PERSON_SETTING_KEYS = ("url_pattern", "archive_path", "sitemap_group", "archive_title", "archive_crumb_label",
                       "archive_description", "schema_org_type", "editor", "modified_from", "author_from",
                       "term_set_url", "emit_webpage", "emit_breadcrumb")
ps = S.get("person_schema")
if ps:
    row = json.loads(sql("""select json_build_object('id', id, 'name', name, 'description', coalesce(description, ''),
                            'schema', schema, 'settings', settings) from hatamoto_entity_schemas where slug = 'person'"""))
    cur, want_props = row["schema"], (ps.get("schema") or {}).get("properties", {})
    new = {k: v for k, v in want_props.items() if k not in cur.get("properties", {})}
    st = dict(row["settings"] or {})
    want = {} if SET_UP else ps.get("settings", {})
    if new or any(st.get(k) != v for k, v in want.items()):
        cur["properties"] = {**cur.get("properties", {}), **new}
        order = cur.get("x-hm-order") or []
        seed_order = (ps.get("schema") or {}).get("x-hm-order") or list(new)
        cur["x-hm-order"] = order + [k for k in seed_order if k in new and k not in order]
        st.update(want)
        # The admin deletes a setting posted empty: post every one the type has.
        kv = {k: st[k] for k in PERSON_SETTING_KEYS if isinstance(st.get(k), str) and st[k]}
        if st.get("aliases"):
            kv["aliases"] = ", ".join(st["aliases"])
        for b in ("section_pages", "locale_neutral", "feed"):
            if st.get(b) is True:
                kv[b] = "true"
        path = "/admin/settings/types/" + row["id"]
        token(path)
        code, body = form_reply(path, name=row["name"], description=row["description"], op="save_json",
                                schema_json=json.dumps(cur), **kv)
        if code not in (302, 303):
            text = re.sub(r"\s+", " ", re.sub(r"<[^>]+>", " ", body)).strip()
            sys.exit(f"seed: person_schema: the admin answered {code}: {text[:300]}")
        saved = json.loads(sql("select json_build_object('schema', schema, 'settings', settings) "
                               "from hatamoto_entity_schemas where slug = 'person'"))
        if any(k not in saved["schema"].get("properties", {}) for k in new) or \
                any(saved["settings"].get(k) != v for k, v in want.items()):
            sys.exit("seed: person_schema: the saved person type lacks the seeded fields or settings")
        if any(st.get(k) != saved["settings"].get(k) for k in st if k not in want):
            sys.exit("seed: person_schema: the save changed settings it should have kept")
        print("person_schema:", ", ".join(new) or "settings")
    else:
        print("person_schema: kept")


# ---- forms: made through the admin (blank form, then its definition), set active -------------
# An existing form (by slug) is kept as is, never updated.

for f in S.get("forms", []):
    if sql("select id from hatamoto_forms where slug = :'v1'", f["slug"]):
        print("form", f["slug"] + ": kept")
        continue
    token("/admin/forms/new")
    code = form("/admin/forms", name=f["name"], slug=f["slug"], template="blank")
    if code not in (302, 303):
        sys.exit(f"seed: form {f['slug']}: create answered {code}")
    fid = sql("select id from hatamoto_forms where slug = :'v1'", f["slug"])
    code, body = get("/admin/forms/design/" + fid)
    m = re.search(r'data-hm-fd-boot>.*?"version":\s*"([^"]+)"', body, re.S)
    if code != 200 or not m:
        sys.exit(f"seed: form {f['slug']}: design page answered {code} without a version")
    # The admin needs an id on every field; a given id is never changed (logic refers to it).
    fields = [fl if fl.get("id") else {**fl, "id": fl.get("name") or f"f{i + 1}"} for i, fl in enumerate(f.get("fields", []))]
    token("/admin/forms/design/" + fid)
    defn = {"version": m.group(1), "name": f["name"], "status": "active", "fields": fields,
            "settings": f.get("settings", {})}
    if f.get("description"):
        defn["description"] = f["description"]
    code, reply = put_json(f"/admin/forms/{fid}/definition", defn)
    if code != 200 or not reply.get("ok"):
        sys.exit(f"seed: form {f['slug']}: {code} {reply.get('error', '')} {reply.get('errors', '')}")
    print("form", f["slug"])


# ---- pages and entries -----------------------------------------------------------------------

def page_doc(sections):
    nodes = []
    for i, s in enumerate(sections):
        sid = s.get("id") or f"s{i + 1}"
        nodes.append({"id": "c-" + sid, "t": "container", "p": {"tag": "section", "v1": True},
                      "c": [{"id": sid, "t": "component", "p": {"type": s["type"], "content": s.get("content", {})}}]})
    return {"v": 2, "nodes": nodes}


IDS = {}
COMMENTS = []  # (entity id, comment list) in seed order
now = datetime.datetime.now(datetime.timezone.utc).replace(hour=9, minute=0, second=0, microsecond=0)


ENTITY_REF = re.compile(r"\{\{entity:([^}]+)\}\}")


def refs(v, where):
    # "{{entity:<slug>}}" in an entry's attributes becomes the id of an entry created
    # earlier in this seed (people, pages, posts, then entries in JSON order).
    if isinstance(v, str):
        def one(m):
            if m.group(1) not in IDS:
                sys.exit(f"seed: {where}: unknown entity {m.group(1)} (create it earlier in the seed)")
            return IDS[m.group(1)]
        return ENTITY_REF.sub(one, v)
    if isinstance(v, list):
        return [refs(x, where) for x in v]
    if isinstance(v, dict):
        return {k: refs(x, where) for k, x in v.items()}
    return v


def existing(schema, slug, name=""):
    # By slug; an entry without a slug (core makes one from the name) is matched by name.
    return sql("""select e.id from hatamoto_entities e join hatamoto_entity_schemas s on s.id = e.schema_id
                  where s.slug = :'v1' and e.variant_key is null
                  and (case when :'v2' <> '' then e.slug = :'v2' else e.name = :'v3' end) limit 1""", schema, slug, name)


def create(schema, e):
    # A fresh site's home page replaces the wizard's; on a set-up site it is a page like any other.
    home = e.get("home") and not SET_UP
    slug = e.get("slug") or ("home" if e.get("home") else "")
    if not home:
        eid = existing(schema, slug, e["name"])
        if eid:
            IDS[slug or e["name"]] = eid
            print(f"{schema} {slug or e['name']}: kept")
            return
    attrs = dict(e.get("attributes", {}))
    if "sections" in e:
        attrs["page_doc"] = page_doc(e["sections"])
    if e.get("content"):
        attrs["content"] = e["content"]
    for k in ("excerpt", "description", "featured_image", "category"):
        if e.get(k):
            attrs[k] = e[k]
    attrs = refs(attrs, f"{schema} {e['name']}")
    if home:
        # The wizard's "start empty" made the home page; replace its attributes.
        sql("""update hatamoto_entities set name = :'v2', attributes = attributes || :'v3'::jsonb, status = 'published',
               published_at = coalesce(published_at, now()) where slug = :'v1'""", "home", e["name"], json.dumps(attrs))
        eid = sql("select id from hatamoto_entities where slug = 'home'")
        sql("update hatamoto_site_config set homepage_entity_id = :'v1'", eid)
    else:
        args = [BIN, "entity", "create", "--schema", schema, "--name", e["name"], "--attributes", json.dumps(attrs),
                "--as", OWNER["email"]]
        if schema != "person":  # a person's visibility follows its "public" attribute, not its status
            args.append("--publish")
        if slug:
            args[5:5] = ["--slug", slug]
        r = sh(*args)
        if r.returncode:
            sys.exit(f"seed: {schema} {e['name']}: {(r.stderr.strip() or r.stdout.strip())[:300]}")
        eid = json.loads(r.stdout)["id"]
    if "days_ago" in e:
        when = (now - datetime.timedelta(days=e["days_ago"])).isoformat()
        sql("update hatamoto_entities set published_at = :'v2', created_at = :'v2' where id = :'v1'", eid, when)
    for cat in ([e["category_slug"]] if e.get("category_slug") else []):
        sql("""insert into hatamoto_entity_terms(entity_id, term_id) select :'v1', id from hatamoto_terms
               where kind = 'category' and slug = :'v2' on conflict do nothing""", eid, cat)
    if e.get("parent"):
        sql("update hatamoto_entities set parent_id = (select id from hatamoto_entities where slug = :'v2') where id = :'v1'",
            eid, e["parent"])
    if e.get("byline"):
        sql("""update hatamoto_entities set byline_person_id = (select p.id from hatamoto_entities p
               join hatamoto_entity_schemas s on s.id = p.schema_id where s.slug = 'person' and p.slug = :'v2')
               where id = :'v1'""", eid, e["byline"])
        if sql("select byline_person_id is not null from hatamoto_entities where id = :'v1'", eid) != "t":
            sys.exit(f"seed: byline {e['byline']} not found for {e['name']}")
    IDS[slug or e["name"]] = eid
    if e.get("comments"):
        COMMENTS.append((eid, e["comments"]))
    print(schema, e["name"])


def as_bool(v):
    # JSON booleans pass through; the strings "false", "0", "no" and "off" (any case) are false.
    if isinstance(v, str):
        return v.strip().lower() not in ("", "false", "0", "no", "off")
    return bool(v)


# Optional "people": author profiles that are not users (person entities, /author/<slug>, or the
# url_pattern of "person_schema"). Every key of an item other than name, slug, public and on_team is
# an attribute (a site type that adds person fields with "person_schema" lists them here); empty
# values are skipped.
PERSON_SKIP = ("name", "slug", "public", "on_team")
PERSON_CORE = ("job_title", "short_bio", "bio", "photo", "public", "on_team")
for p in S.get("people", []):
    attrs = {k: v for k, v in p.items() if k not in PERSON_SKIP and v not in ("", None, [], {})}
    attrs["public"] = p.get("public", True)
    if "on_team" in p:
        attrs["on_team"] = as_bool(p["on_team"])
    create("person", {"name": p["name"], "slug": p["slug"], "attributes": attrs})
    extra = sorted(set(attrs) - set(PERSON_CORE))
    if extra and p["slug"] in IDS:
        for k in extra:
            if sql("select attributes ? :'v2' from hatamoto_entities where id = :'v1'", IDS[p["slug"]], k) != "t":
                sys.exit(f"seed: person {p['slug']}: attribute {k} not stored")
        print(f"person {p['slug']}: attributes ok")

# The owner's own author profile: the person linked to the owner's user (made by the profile step).
OWNER_PERSON = "(select entity_id from hatamoto_user_people where user_id = (select id from hatamoto_users where email = :'v1'))"
o = S["owner"]
oattrs = {k: o[k] for k in ("job_title", "short_bio", "bio") if o.get(k)}
if "on_team" in o:
    oattrs["on_team"] = as_bool(o["on_team"])
if o.get("photo"):
    oattrs["photo"] = o["photo"]
if oattrs and sql(f"select count(*) from hatamoto_entities where id = {OWNER_PERSON}", o["email"]) != "1":
    print("seed: warning: the owner has no linked person; the owner profile and photo are not applied", file=sys.stderr)
if oattrs:
    sql(f"update hatamoto_entities set attributes = attributes || :'v2'::jsonb where id = {OWNER_PERSON}",
        o["email"], json.dumps(oattrs))

for p in S.get("pages", []):
    create("page", p)
for p in S.get("posts", []):
    create("post", p)
for schema, items in S.get("entries", {}).items():
    for e in items:
        create(schema, e)


# ---- comments ------------------------------------------------------------------------------
# An entry's "comments" list turns comments on for the site (open, never auto-closed,
# hidden on plain pages the way most sites run it) and adds approved comments with nested "replies". "site_author": true
# marks a reply as the owner's (the author badge).

def add_comment(eid, c, parent_id="", parent_path="", depth=1):
    when = (now - datetime.timedelta(days=c.get("days_ago", 1), hours=c.get("hours_ago", 0))).isoformat()
    owner = sql("select id from hatamoto_users where email = :'v1'", OWNER["email"]) if c.get("site_author") else ""
    row = sql("""with s as (select nextval('hatamoto_comments_seq') as v)
        insert into hatamoto_comments (seq, entity_id, parent_id, path, depth, status, body_raw, body_html,
            author_name, author_user_id, created_at, updated_at, confirmed_at, approved_at)
        select s.v, :'v1', nullif(:'v2','')::uuid,
            case when :'v3' = '' then '' else :'v3' || '.' end || lpad(to_hex(s.v), 12, '0'),
            :'v4'::smallint, 'approved', :'v5', :'v6', :'v7', nullif(:'v8','')::uuid,
            :'v9'::timestamptz, :'v9'::timestamptz, :'v9'::timestamptz, :'v9'::timestamptz
        from s returning id || ' ' || path""",
              eid, parent_id, parent_path, str(depth), re.sub(r"<[^>]+>", "", c["body"]), c["body"],
              OWNER["name"] if c.get("site_author") else c["author"], owner, when)
    cid, path = row.split(" ", 1)
    for r in c.get("replies", []):
        add_comment(eid, r, cid, path, depth + 1)


if COMMENTS and COMMENTS_ON:
    for eid, items in COMMENTS:
        for c in items:
            add_comment(eid, c)
        sql("""insert into hatamoto_comment_entities (entity_id, comment_count)
               select :'v1', count(*) from hatamoto_comments where entity_id = :'v1' and status = 'approved'
               on conflict (entity_id) do update set comment_count = excluded.comment_count, updated_at = now()""", eid)
    print("comments", sum(1 for _ in COMMENTS), "entries")
if COMMENTS_ON:
    # The server keeps the comment settings it read at start for 30 s; wait them out
    # so the first page renders already carry the thread.
    time.sleep(max(0, 31 - (time.monotonic() - COMMENTS_ON)))


# ---- theme settings ----------------------------------------------------------------------------

for theme, values in ({} if SET_UP else S.get("theme_settings", {})).items():
    sql("""insert into hatamoto_theme_settings (theme, settings) values (:'v1', :'v2'::jsonb)
           on conflict (theme) do update set settings = excluded.settings, updated_at = now()""",
        theme, json.dumps(values))
    print("theme settings", theme)


# ---- menus -----------------------------------------------------------------------------------

def item(menu_id, it, pos, parent=None):
    iid = str(uuid.uuid4())
    if "page" in it:
        kind, ent, url, sch = "entity", IDS.get(it["page"]) or sql("select id from hatamoto_entities where slug = :'v1'", it["page"]), "", ""
    elif "archive" in it:
        kind, ent, url, sch = "archive", "", "", it["archive"]
    elif "url" in it and it["url"].startswith(("http://", "https://")):
        kind, ent, url, sch = "external", "", it["url"], ""
    else:
        kind, ent, url, sch = "custom", "", it.get("url", ""), ""
    sql("""insert into hatamoto_menu_items (id, menu_id, parent_id, label, link_type, entity_id, url, schema_slug, position)
           values (:'v1', :'v2', nullif(:'v3','')::uuid, :'v4', :'v5', nullif(:'v6','')::uuid, nullif(:'v7',''), nullif(:'v8',''), :'v9'::int)""",
        iid, menu_id, parent or "", it["label"], kind, ent or "", url, sch, str(pos))
    for j, ch in enumerate(it.get("children", [])):
        item(menu_id, ch, j, iid)


for loc, items in S.get("menus", {}).items():
    mid = sql("select id from hatamoto_menus where location = :'v1'", loc)
    if mid and SET_UP and sql("select count(*) from hatamoto_menu_items where menu_id = :'v1'", mid) != "0":
        print("menu", loc + ": kept")
        continue
    if mid:
        sql("delete from hatamoto_menu_items where menu_id = :'v1'", mid)
    else:
        mid = sql("insert into hatamoto_menus (name, slug, location) values (:'v1', :'v2', :'v2') returning id",
                  loc.capitalize(), loc)
    for i, it in enumerate(items):
        item(mid, it, i)
    print("menu", loc, len(items))

if S["owner"].get("photo") == "":
    # A monogram for the owner: done last; the admin asks for a photo again at the next sign-in.
    sql(f"update hatamoto_entities set attributes = attributes - 'photo' where id = {OWNER_PERSON}", OWNER["email"])

print("seed: done")
