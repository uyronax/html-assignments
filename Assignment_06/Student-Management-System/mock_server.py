"""Mock REST API for the Student Management System.

Serves the front-end files (index.html, style.css, script.js) and a small
JSON API backed by db.json:

    GET    /students        list all students
    GET    /students/<id>   one student
    POST   /students        add a student      (201 Created)
    PUT    /students/<id>   replace a student
    DELETE /students/<id>   delete a student

Run:  python3 mock_server.py   then open http://localhost:3000
Uses only the Python standard library.
"""

import json
import os
from http.server import HTTPServer, SimpleHTTPRequestHandler

PORT = 3000
HERE = os.path.dirname(os.path.abspath(__file__))
DB_FILE = os.path.join(HERE, "db.json")


def load_students():
    with open(DB_FILE, encoding="utf-8") as f:
        return json.load(f)["students"]


def save_students(students):
    with open(DB_FILE, "w", encoding="utf-8") as f:
        json.dump({"students": students}, f, indent=2)


class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=HERE, **kwargs)

    # ---------- helpers ----------
    def send_json(self, status, data):
        body = json.dumps(data, indent=2).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Access-Control-Allow-Origin", "*")
        self.end_headers()
        self.wfile.write(body)

    def read_body(self):
        length = int(self.headers.get("Content-Length", 0))
        if length == 0:
            return {}
        return json.loads(self.rfile.read(length).decode("utf-8"))

    def student_id(self):
        """Returns the id from /students/<id>, or None for /students."""
        parts = self.path.split("?")[0].strip("/").split("/")
        return parts[1] if len(parts) == 2 else None

    def is_api(self):
        return self.path.split("?")[0].rstrip("/").startswith("/students")

    # ---------- CORS preflight ----------
    def do_OPTIONS(self):
        self.send_response(204)
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")
        self.end_headers()

    # ---------- GET ----------
    def do_GET(self):
        if not self.is_api():
            return super().do_GET()  # static files

        students = load_students()
        sid = self.student_id()
        if sid is None:
            return self.send_json(200, students)

        match = next((s for s in students if s["id"] == sid), None)
        if match is None:
            return self.send_json(404, {"error": "Student not found"})
        self.send_json(200, match)

    # ---------- POST ----------
    def do_POST(self):
        if not self.is_api():
            return self.send_json(404, {"error": "Not found"})

        students = load_students()
        data = self.read_body()
        next_id = max((int(s["id"]) for s in students), default=0) + 1
        student = {
            "id": str(next_id),
            "name": data.get("name", ""),
            "email": data.get("email", ""),
            "course": data.get("course", ""),
            "age": data.get("age", 0),
        }
        students.append(student)
        save_students(students)
        self.send_json(201, student)

    # ---------- PUT ----------
    def do_PUT(self):
        sid = self.student_id()
        if not self.is_api() or sid is None:
            return self.send_json(404, {"error": "Not found"})

        students = load_students()
        for i, s in enumerate(students):
            if s["id"] == sid:
                data = self.read_body()
                students[i] = {**s, **data, "id": sid}
                save_students(students)
                return self.send_json(200, students[i])
        self.send_json(404, {"error": "Student not found"})

    # ---------- DELETE ----------
    def do_DELETE(self):
        sid = self.student_id()
        if not self.is_api() or sid is None:
            return self.send_json(404, {"error": "Not found"})

        students = load_students()
        remaining = [s for s in students if s["id"] != sid]
        if len(remaining) == len(students):
            return self.send_json(404, {"error": "Student not found"})
        save_students(remaining)
        self.send_json(200, {})


if __name__ == "__main__":
    server = HTTPServer(("localhost", PORT), Handler)
    print(f"Mock API running. Open http://localhost:{PORT}  (API: http://localhost:{PORT}/students)")
    print("Press Ctrl + C to stop.")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nServer stopped.")
