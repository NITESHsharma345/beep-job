import json
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import parse_qs, urlparse

from jobfeed.feed import load, normalize_city, search


ROOT = Path(__file__).resolve().parent


class JobHandler(BaseHTTPRequestHandler):
    def do_GET(self):
        parsed = urlparse(self.path)
        if parsed.path == "/jobs":
            params = parse_qs(parsed.query)
            city = params.get("city", [None])[0]
            query = params.get("q", [None])[0]
            fresher = params.get("fresher_only", ["true"])[0].lower() not in {"0", "false", "no"}
            jobs = load(str(ROOT / "data" / "jobs.json"))
            payload = search(jobs, city=city, role_contains=query, fresher_only=fresher)
            body = json.dumps(payload, ensure_ascii=False).encode("utf-8")
            self.send_response(200)
            self.send_header("Content-Type", "application/json; charset=utf-8")
            self.send_header("Content-Length", str(len(body)))
            self.end_headers()
            self.wfile.write(body)
            return

        job_path = parsed.path
        if job_path.startswith("/jobs/"):
            job_id = job_path[len("/jobs/"):].strip("/")
            if job_id:
                params = parse_qs(parsed.query)
                jobs = load(str(ROOT / "data" / "jobs.json"))
                job = next((item for item in jobs if str(item.get("id")) == job_id), None)
                if job is not None:
                    if params.get("json") == ["1"]:
                        body = json.dumps(dict(job, city=normalize_city(job.get("city"))), ensure_ascii=False).encode("utf-8")
                        self.send_response(200)
                        self.send_header("Content-Type", "application/json; charset=utf-8")
                    else:
                        body = (ROOT / "job.html").read_bytes()
                        self.send_response(200)
                        self.send_header("Content-Type", "text/html; charset=utf-8")
                    self.send_header("Content-Length", str(len(body)))
                    self.end_headers()
                    self.wfile.write(body)
                    return
                self.send_error(404)
                return

        static = {
            "/": "index.html",
            "/index.html": "index.html",
            "/job": "job.html",
            "/job.html": "job.html",
            "/styles.css": "styles.css",
            "/app.js": "app.js",
            "/job.js": "job.js",
            "/data/jobs.json": "data/jobs.json",
        }
        if parsed.path in static:
            file = ROOT / static[parsed.path]
            if file.exists():
                content_type = {
                    ".html": "text/html",
                    ".css": "text/css",
                    ".json": "application/json",
                }.get(file.suffix, "text/javascript")
                body = file.read_bytes()
                self.send_response(200)
                self.send_header("Content-Type", content_type + "; charset=utf-8")
                self.send_header("Content-Length", str(len(body)))
                self.end_headers()
                self.wfile.write(body)
                return

        self.send_error(404)

    def log_message(self, format, *args):
        print("%s - %s" % (self.address_string(), format % args))


def run(host="127.0.0.1", port=8000):
    ThreadingHTTPServer((host, port), JobHandler).serve_forever()


def application(environ, start_response):
    """Small WSGI entry point for hosts that support Python applications."""
    parsed = urlparse(environ.get("PATH_INFO", "/"))
    if parsed.path == "/jobs":
        params = parse_qs(environ.get("QUERY_STRING", ""))
        city = params.get("city", [None])[0]
        query = params.get("q", [None])[0]
        fresher = params.get("fresher_only", ["true"])[0].lower() not in {"0", "false", "no"}
        payload = search(load(str(ROOT / "data" / "jobs.json")), city, query, fresher)
        body = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        start_response("200 OK", [
            ("Content-Type", "application/json; charset=utf-8"),
            ("Content-Length", str(len(body))),
        ])
        return [body]

    if parsed.path.startswith("/jobs/"):
        job_id = parsed.path[len("/jobs/"):].strip("/")
        jobs = load(str(ROOT / "data" / "jobs.json"))
        job = next((item for item in jobs if str(item.get("id")) == job_id), None)
        if job is not None:
            params = parse_qs(environ.get("QUERY_STRING", ""))
            if params.get("json") == ["1"]:
                body = json.dumps(dict(job, city=normalize_city(job.get("city"))), ensure_ascii=False).encode("utf-8")
                content_type = "application/json; charset=utf-8"
            else:
                body = (ROOT / "job.html").read_bytes()
                content_type = "text/html; charset=utf-8"
            start_response("200 OK", [
                ("Content-Type", content_type),
                ("Content-Length", str(len(body))),
            ])
            return [body]

    static = {
        "/": "index.html",
        "/index.html": "index.html",
        "/job.html": "job.html",
        "/styles.css": "styles.css",
        "/app.js": "app.js",
        "/job.js": "job.js",
        "/data/jobs.json": "data/jobs.json",
    }
    if parsed.path in static:
        file = ROOT / static[parsed.path]
        if file.exists():
            content_type = {
                ".html": "text/html",
                ".css": "text/css",
                ".json": "application/json",
            }.get(file.suffix, "text/javascript")
            body = file.read_bytes()
            start_response("200 OK", [
                ("Content-Type", content_type + "; charset=utf-8"),
                ("Content-Length", str(len(body))),
            ])
            return [body]

    start_response("404 Not Found", [("Content-Type", "text/plain")])
    return [b"Not Found"]


app = application


if __name__ == "__main__":
    run()
