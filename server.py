#!/usr/bin/env python3
"""
Tiệm Tạp Hoá Phố Tàu (唐人街小卖部) — Full-Stack Server
Zero-dependency Python 3 backend with SQLite persistence, Email OTP auth,
and static frontend serving.
"""

import hashlib
import http.server
import json
import mimetypes
import os
import re
import secrets
import smtplib
import sqlite3
import subprocess
import time
from email.message import EmailMessage
from pathlib import Path
from urllib.parse import parse_qs, urlparse

BASE_DIR = Path(__file__).resolve().parent
PUBLIC_DIR = BASE_DIR / "public"
DATA_DIR = Path(os.environ.get("DATA_DIR", str(BASE_DIR / "data")))
TTS_CACHE_DIR = DATA_DIR / "tts_cache"
DB_PATH = DATA_DIR / "game.db"

PORT = int(os.environ.get("PORT", "8765"))
HOST = os.environ.get("HOST", "0.0.0.0" if os.environ.get("PORT") else "127.0.0.1")

OTP_TTL_SECONDS = 10 * 60       # 10 minutes
SESSION_TTL_SECONDS = 30 * 86400  # 30 days
EMAIL_RE = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")


def get_db():
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    conn = sqlite3.connect(str(DB_PATH))
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA journal_mode=WAL;")
    conn.execute("PRAGMA foreign_keys=ON;")
    return conn


def init_db():
    conn = get_db()
    with conn:
        conn.executescript(
            """
            CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                email TEXT UNIQUE NOT NULL,
                created_at INTEGER NOT NULL,
                updated_at INTEGER NOT NULL
            );

            CREATE TABLE IF NOT EXISTS otp_codes (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                email TEXT NOT NULL,
                code_hash TEXT NOT NULL,
                expires_at INTEGER NOT NULL,
                used INTEGER NOT NULL DEFAULT 0,
                created_at INTEGER NOT NULL
            );

            CREATE INDEX IF NOT EXISTS idx_otp_email ON otp_codes(email);

            CREATE TABLE IF NOT EXISTS sessions (
                token TEXT PRIMARY KEY,
                user_id INTEGER NOT NULL,
                expires_at INTEGER NOT NULL,
                created_at INTEGER NOT NULL,
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
            );

            CREATE TABLE IF NOT EXISTS saves (
                user_id INTEGER PRIMARY KEY,
                save_version INTEGER NOT NULL DEFAULT 1,
                shop_name TEXT NOT NULL DEFAULT '',
                day INTEGER NOT NULL DEFAULT 1,
                money INTEGER NOT NULL DEFAULT 0,
                reputation INTEGER NOT NULL DEFAULT 0,
                stage INTEGER NOT NULL DEFAULT 1,
                words_learned INTEGER NOT NULL DEFAULT 0,
                state_json TEXT NOT NULL,
                updated_at INTEGER NOT NULL,
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
            );
            """
        )
    conn.close()


def hash_otp(email: str, code: str) -> str:
    return hashlib.sha256(f"{email.lower()}:{code}".encode("utf-8")).hexdigest()


def send_otp_email(email: str, code: str) -> bool:
    """Send OTP via SMTP if configured; return True if emailed via SMTP, False for dev fallback."""
    smtp_host = os.environ.get("SMTP_HOST", "").strip()
    if not smtp_host:
        print(f"[DEV OTP] Email: {email} | Code: {code} (valid 10 min)")
        return False

    smtp_port = int(os.environ.get("SMTP_PORT", "587"))
    smtp_user = os.environ.get("SMTP_USER", "")
    smtp_pass = os.environ.get("SMTP_PASS", "")
    smtp_from = os.environ.get("SMTP_FROM", smtp_user or "noreply@photau.local")

    msg = EmailMessage()
    msg["Subject"] = f"[Tiệm Tạp Hoá Phố Tàu] Mã xác nhận lưu tiệm: {code}"
    msg["From"] = smtp_from
    msg["To"] = email
    msg.set_content(
        f"Xin chào chủ tiệm!\n\n"
        f"Mã xác nhận 6 số để lưu / khôi phục tiệm của bạn là: {code}\n"
        f"Mã có hiệu lực trong 10 phút.\n\n"
        f"— Tiệm Tạp Hoá Phố Tàu · 唐人街小卖部"
    )

    with smtplib.SMTP(smtp_host, smtp_port, timeout=10) as server:
        server.starttls()
        if smtp_user and smtp_pass:
            server.login(smtp_user, smtp_pass)
        server.send_message(msg)
    return True


def extract_token(headers) -> str:
    auth = headers.get("Authorization", "")
    if auth.startswith("Bearer "):
        return auth[7:].strip()
    cookie_header = headers.get("Cookie", "")
    for part in cookie_header.split(";"):
        part = part.strip()
        if part.startswith("pt_session="):
            return part[len("pt_session="):].strip()
    return ""


def get_session_user(conn, token: str):
    if not token:
        return None
    now = int(time.time())
    row = conn.execute(
        """
        SELECT u.id, u.email, s.token, s.expires_at
        FROM sessions s
        JOIN users u ON u.id = s.user_id
        WHERE s.token = ? AND s.expires_at > ?
        """,
        (token, now),
    ).fetchone()
    return dict(row) if row else None


class GameHandler(http.server.BaseHTTPRequestHandler):
    server_version = "PhoTauServer/1.0"

    def log_message(self, fmt, *args):
        print(f"[{time.strftime('%H:%M:%S')}] {self.address_string()} - {fmt % args}")

    def send_json(self, status: int, payload: dict, extra_headers=None):
        body = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        if extra_headers:
            for k, v in extra_headers.items():
                self.send_header(k, v)
        self.end_headers()
        self.wfile.write(body)

    def read_json_body(self):
        length = int(self.headers.get("Content-Length", "0") or "0")
        if length > 2 * 1024 * 1024:
            raise ValueError("Payload quá lớn")
        raw = self.rfile.read(length) if length > 0 else b"{}"
        return json.loads(raw.decode("utf-8"))

    def do_GET(self):
        parsed = urlparse(self.path)
        path = parsed.path

        if path == "/api/health":
            return self.send_json(200, {"ok": True, "time": int(time.time())})

        if path == "/api/auth/me":
            return self.handle_me()

        if path == "/api/save":
            return self.handle_get_save()

        if path == "/api/leaderboard":
            return self.handle_leaderboard()

        if path == "/api/tts":
            return self.handle_tts(parsed.query)

        return self.serve_static(path)

    def do_POST(self):
        parsed = urlparse(self.path)
        path = parsed.path

        if path == "/api/auth/request-otp":
            return self.handle_request_otp()

        if path == "/api/auth/verify-otp":
            return self.handle_verify_otp()

        if path == "/api/auth/logout":
            return self.handle_logout()

        if path == "/api/save":
            return self.handle_put_save()

        return self.send_json(404, {"error": "Endpoint không tồn tại"})

    def do_PUT(self):
        parsed = urlparse(self.path)
        if parsed.path == "/api/save":
            return self.handle_put_save()
        return self.send_json(404, {"error": "Endpoint không tồn tại"})

    def do_DELETE(self):
        parsed = urlparse(self.path)
        if parsed.path == "/api/save":
            return self.handle_delete_save()
        return self.send_json(404, {"error": "Endpoint không tồn tại"})

    # ---------- API Handlers ----------

    def handle_request_otp(self):
        try:
            body = self.read_json_body()
        except Exception:
            return self.send_json(400, {"error": "Dữ liệu không hợp lệ"})

        email = str(body.get("email", "")).strip().lower()
        mode = str(body.get("mode", "save")).strip()  # 'save' or 'restore'
        if not EMAIL_RE.match(email):
            return self.send_json(400, {"error": "Vui lòng nhập email hợp lệ"})

        conn = get_db()
        try:
            if mode == "restore":
                existing = conn.execute(
                    """
                    SELECT u.id, s.shop_name, s.day
                    FROM users u
                    LEFT JOIN saves s ON s.user_id = u.id
                    WHERE u.email = ?
                    """,
                    (email,),
                ).fetchone()
                if not existing or existing["shop_name"] is None:
                    return self.send_json(
                        404,
                        {"error": "Email này chưa có tiệm được lưu trên hệ thống."},
                    )

            code = f"{secrets.randbelow(1000000):06d}"
            now = int(time.time())
            expires = now + OTP_TTL_SECONDS
            code_hash = hash_otp(email, code)

            with conn:
                conn.execute("UPDATE otp_codes SET used = 1 WHERE email = ? AND used = 0", (email,))
                conn.execute(
                    "INSERT INTO otp_codes (email, code_hash, expires_at, used, created_at) VALUES (?, ?, ?, 0, ?)",
                    (email, code_hash, expires, now),
                )

            emailed = send_otp_email(email, code)
            resp = {
                "ok": True,
                "email": email,
                "delivery": "smtp" if emailed else "dev",
                "message": "Đã gửi mã 6 số tới email của bạn." if emailed else "Chế độ local: mã OTP hiển thị trực tiếp bên dưới.",
            }
            if not emailed:
                resp["devCode"] = code
            return self.send_json(200, resp)
        except Exception as exc:
            return self.send_json(500, {"error": f"Không thể gửi mã xác nhận: {exc}"})
        finally:
            conn.close()

    def handle_verify_otp(self):
        try:
            body = self.read_json_body()
        except Exception:
            return self.send_json(400, {"error": "Dữ liệu không hợp lệ"})

        email = str(body.get("email", "")).strip().lower()
        code = str(body.get("code", "")).strip()
        initial_state = body.get("state")

        if not EMAIL_RE.match(email) or len(code) != 6 or not code.isdigit():
            return self.send_json(400, {"error": "Email hoặc mã 6 số chưa đúng định dạng"})

        now = int(time.time())
        code_hash = hash_otp(email, code)
        conn = get_db()
        try:
            otp_row = conn.execute(
                """
                SELECT id FROM otp_codes
                WHERE email = ? AND code_hash = ? AND used = 0 AND expires_at > ?
                ORDER BY id DESC LIMIT 1
                """,
                (email, code_hash, now),
            ).fetchone()

            if not otp_row:
                return self.send_json(400, {"error": "Mã OTP không đúng hoặc đã hết hạn"})

            with conn:
                conn.execute("UPDATE otp_codes SET used = 1 WHERE id = ?", (otp_row["id"],))
                user_row = conn.execute("SELECT id, email FROM users WHERE email = ?", (email,)).fetchone()
                if not user_row:
                    cur = conn.execute(
                        "INSERT INTO users (email, created_at, updated_at) VALUES (?, ?, ?)",
                        (email, now, now),
                    )
                    user_id = cur.lastrowid
                else:
                    user_id = user_row["id"]
                    conn.execute("UPDATE users SET updated_at = ? WHERE id = ?", (now, user_id))

                token = secrets.token_urlsafe(32)
                conn.execute(
                    "INSERT INTO sessions (token, user_id, expires_at, created_at) VALUES (?, ?, ?, ?)",
                    (token, user_id, now + SESSION_TTL_SECONDS, now),
                )

                save_row = conn.execute("SELECT state_json, updated_at FROM saves WHERE user_id = ?", (user_id,)).fetchone()

                # If caller passed current local state and no cloud save exists yet (or explicitly saving), upsert it
                saved_state = None
                if save_row and not body.get("overwrite"):
                    saved_state = json.loads(save_row["state_json"])
                elif isinstance(initial_state, dict):
                    self._upsert_save(conn, user_id, initial_state, now)
                    saved_state = initial_state

            cookie = f"pt_session={token}; Path=/; HttpOnly; SameSite=Lax; Max-Age={SESSION_TTL_SECONDS}"
            return self.send_json(
                200,
                {
                    "ok": True,
                    "token": token,
                    "user": {"id": user_id, "email": email},
                    "hasSave": saved_state is not None,
                    "state": saved_state,
                },
                extra_headers={"Set-Cookie": cookie},
            )
        finally:
            conn.close()

    def handle_me(self):
        token = extract_token(self.headers)
        conn = get_db()
        try:
            user = get_session_user(conn, token)
            if not user:
                return self.send_json(200, {"authenticated": False, "user": None})
            save_row = conn.execute(
                "SELECT shop_name, day, money, reputation, stage, words_learned, updated_at FROM saves WHERE user_id = ?",
                (user["id"],),
            ).fetchone()
            return self.send_json(
                200,
                {
                    "authenticated": True,
                    "user": {"id": user["id"], "email": user["email"]},
                    "summary": dict(save_row) if save_row else None,
                },
            )
        finally:
            conn.close()

    def handle_logout(self):
        token = extract_token(self.headers)
        if token:
            conn = get_db()
            try:
                with conn:
                    conn.execute("DELETE FROM sessions WHERE token = ?", (token,))
            finally:
                conn.close()
        cookie = "pt_session=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0"
        return self.send_json(200, {"ok": True}, extra_headers={"Set-Cookie": cookie})

    def handle_get_save(self):
        token = extract_token(self.headers)
        conn = get_db()
        try:
            user = get_session_user(conn, token)
            if not user:
                return self.send_json(401, {"error": "Chưa đăng nhập"})
            row = conn.execute("SELECT state_json, updated_at FROM saves WHERE user_id = ?", (user["id"],)).fetchone()
            if not row:
                return self.send_json(200, {"ok": True, "state": None})
            return self.send_json(
                200,
                {
                    "ok": True,
                    "state": json.loads(row["state_json"]),
                    "updatedAt": row["updated_at"],
                },
            )
        finally:
            conn.close()

    def handle_put_save(self):
        token = extract_token(self.headers)
        try:
            body = self.read_json_body()
        except Exception:
            return self.send_json(400, {"error": "JSON không hợp lệ"})

        state = body.get("state")
        if not isinstance(state, dict):
            return self.send_json(400, {"error": "Thiếu dữ liệu state"})

        conn = get_db()
        try:
            user = get_session_user(conn, token)
            if not user:
                return self.send_json(401, {"error": "Chưa đăng nhập"})
            now = int(time.time())
            with conn:
                self._upsert_save(conn, user["id"], state, now)
            return self.send_json(200, {"ok": True, "updatedAt": now})
        finally:
            conn.close()

    def handle_delete_save(self):
        token = extract_token(self.headers)
        conn = get_db()
        try:
            user = get_session_user(conn, token)
            if not user:
                return self.send_json(401, {"error": "Chưa đăng nhập"})
            with conn:
                conn.execute("DELETE FROM saves WHERE user_id = ?", (user["id"],))
            return self.send_json(200, {"ok": True})
        finally:
            conn.close()

    def handle_leaderboard(self):
        conn = get_db()
        try:
            rows = conn.execute(
                """
                SELECT shop_name, day, money, reputation, stage, words_learned, updated_at
                FROM saves
                WHERE shop_name != ''
                ORDER BY reputation DESC, words_learned DESC, money DESC
                LIMIT 12
                """
            ).fetchall()
            return self.send_json(200, {"ok": True, "entries": [dict(r) for r in rows]})
        finally:
            conn.close()

    def handle_tts(self, query_str: str):
        qs = parse_qs(query_str)
        text = (qs.get("text", [""])[0] or "").strip()
        if not text or len(text) > 80:
            return self.send_json(400, {"error": "Thiếu văn bản cần đọc"})
        try:
            rate_mul = float(qs.get("rate", ["0.95"])[0] or "0.95")
        except ValueError:
            rate_mul = 0.95
        rate_wpm = int(max(110, min(260, round(175 * rate_mul))))
        rate_pct = int(max(-40, min(40, round((rate_mul - 1.0) * 100))))
        rate_str = f"{rate_pct:+d}%"

        TTS_CACHE_DIR.mkdir(parents=True, exist_ok=True)
        has_mac_say = Path("/usr/bin/say").is_file()

        if has_mac_say:
            key = hashlib.sha256(f"tingting:{rate_wpm}:{text}".encode("utf-8")).hexdigest()[:24]
            audio_path = TTS_CACHE_DIR / f"{key}.wav"
            mime = "audio/wav"
            if not audio_path.is_file() or audio_path.stat().st_size < 5000:
                try:
                    subprocess.run(
                        [
                            "/usr/bin/say",
                            "-v",
                            "Tingting",
                            "-r",
                            str(rate_wpm),
                            "-o",
                            str(audio_path),
                            "--file-format=WAVE",
                            "--data-format=LEI16@22050",
                            text,
                        ],
                        check=True,
                        timeout=6,
                        stdout=subprocess.DEVNULL,
                        stderr=subprocess.DEVNULL,
                    )
                except Exception:
                    return self.send_json(503, {"error": "TTS backend unavailable"})
        else:
            # Linux cloud (Render / Railway / Docker): Microsoft Neural Chinese voice via edge-tts
            key = hashlib.sha256(f"xiaoxiao:{rate_str}:{text}".encode("utf-8")).hexdigest()[:24]
            audio_path = TTS_CACHE_DIR / f"{key}.mp3"
            mime = "audio/mpeg"
            if not audio_path.is_file() or audio_path.stat().st_size < 1500:
                try:
                    subprocess.run(
                        [
                            "edge-tts",
                            "--voice",
                            "zh-CN-XiaoxiaoNeural",
                            f"--rate={rate_str}",
                            "--text",
                            text,
                            "--write-media",
                            str(audio_path),
                        ],
                        check=True,
                        timeout=10,
                        stdout=subprocess.DEVNULL,
                        stderr=subprocess.DEVNULL,
                    )
                except Exception:
                    return self.send_json(503, {"error": "TTS backend unavailable"})

        if not audio_path.is_file() or audio_path.stat().st_size < 1500:
            try:
                audio_path.unlink(missing_ok=True)
            except Exception:
                pass
            return self.send_json(503, {"error": "TTS output empty"})

        data = audio_path.read_bytes()
        self.send_response(200)
        self.send_header("Content-Type", mime)
        self.send_header("Content-Length", str(len(data)))
        self.send_header("Cache-Control", "public, max-age=86400")
        self.end_headers()
        self.wfile.write(data)

    def _upsert_save(self, conn, user_id: int, state: dict, now: int):
        shop_name = str(state.get("shopName", ""))[:40]
        day = int(state.get("day", 1) or 1)
        money = int(state.get("money", 0) or 0)
        reputation = int(state.get("rep", 0) or 0)
        stage = int(state.get("stage", 1) or 1)
        vocab = state.get("vocab", {})
        words_learned = len(vocab) if isinstance(vocab, dict) else 0
        state_json = json.dumps(state, ensure_ascii=False)

        conn.execute(
            """
            INSERT INTO saves (user_id, save_version, shop_name, day, money, reputation, stage, words_learned, state_json, updated_at)
            VALUES (?, 1, ?, ?, ?, ?, ?, ?, ?, ?)
            ON CONFLICT(user_id) DO UPDATE SET
                shop_name = excluded.shop_name,
                day = excluded.day,
                money = excluded.money,
                reputation = excluded.reputation,
                stage = excluded.stage,
                words_learned = excluded.words_learned,
                state_json = excluded.state_json,
                updated_at = excluded.updated_at
            """,
            (user_id, shop_name, day, money, reputation, stage, words_learned, state_json, now),
        )

    # ---------- Static File Serving ----------

    def serve_static(self, req_path: str):
        if req_path == "/" or req_path == "":
            req_path = "/index.html"

        rel = req_path.lstrip("/")
        target = (PUBLIC_DIR / rel).resolve()
        if not str(target).startswith(str(PUBLIC_DIR.resolve())) or not target.is_file():
            return self.send_json(404, {"error": "Không tìm thấy tệp"})

        mime, _ = mimetypes.guess_type(str(target))
        if target.suffix == ".js":
            mime = "application/javascript; charset=utf-8"
        elif target.suffix == ".css":
            mime = "text/css; charset=utf-8"
        elif target.suffix == ".html":
            mime = "text/html; charset=utf-8"
        elif not mime:
            mime = "application/octet-stream"

        data = target.read_bytes()
        self.send_response(200)
        self.send_header("Content-Type", mime)
        self.send_header("Content-Length", str(len(data)))
        self.send_header("Cache-Control", "no-cache")
        self.end_headers()
        self.wfile.write(data)


def main():
    init_db()
    server = http.server.ThreadingHTTPServer((HOST, PORT), GameHandler)
    print(f"🏮 Tiệm Tạp Hoá Phố Tàu server đang chạy tại http://{HOST}:{PORT}")
    print(f"📦 SQLite database: {DB_PATH}")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nĐang tắt server...")
        server.server_close()


if __name__ == "__main__":
    main()
