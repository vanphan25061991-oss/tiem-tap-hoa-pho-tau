#!/usr/bin/env python3
"""
Tiệm Tạp Hoá Phố Tàu (唐人街小卖部) — Full-Stack Server
Supports permanent Cloud PostgreSQL (when DATABASE_URL is set) and built-in SQLite locally,
Email OTP auth, cross-platform Chinese TTS (macOS Tingting / Linux edge-tts XiaoxiaoNeural),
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
import threading
import time
from email.message import EmailMessage
from pathlib import Path
from urllib.parse import parse_qs, urlparse

try:
    import psycopg
    from psycopg.rows import dict_row
except ImportError:
    psycopg = None
    dict_row = None

BASE_DIR = Path(__file__).resolve().parent
PUBLIC_DIR = BASE_DIR / "public"
DATA_DIR = Path(os.environ.get("DATA_DIR", str(BASE_DIR / "data")))
TTS_CACHE_DIR = DATA_DIR / "tts_cache"
DB_PATH = DATA_DIR / "game.db"
TTS_LOCKS_GUARD = threading.Lock()
TTS_KEY_LOCKS: dict[str, threading.Lock] = {}
TTS_CONCURRENCY = threading.Semaphore(3)


def get_tts_lock(key: str) -> threading.Lock:
    with TTS_LOCKS_GUARD:
        lock = TTS_KEY_LOCKS.get(key)
        if lock is None:
            lock = threading.Lock()
            TTS_KEY_LOCKS[key] = lock
        return lock

PORT = int(os.environ.get("PORT", "8765"))
HOST = os.environ.get("HOST", "0.0.0.0" if os.environ.get("PORT") else "127.0.0.1")

RAW_DATABASE_URL = os.environ.get("DATABASE_URL", "").strip()
if RAW_DATABASE_URL.startswith("postgres://"):
    DATABASE_URL = "postgresql://" + RAW_DATABASE_URL[len("postgres://"):]
else:
    DATABASE_URL = RAW_DATABASE_URL

USE_PG = bool(DATABASE_URL.startswith("postgresql://") and psycopg is not None)

OTP_TTL_SECONDS = 10 * 60         # 10 minutes
SESSION_TTL_SECONDS = 30 * 86400  # 30 days
EMAIL_RE = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")


class DB:
    """Unified thin wrapper supporting both PostgreSQL (cloud permanent) and SQLite (local)."""

    def __init__(self):
        self.is_pg = USE_PG
        if self.is_pg:
            self.conn = psycopg.connect(DATABASE_URL, row_factory=dict_row)
        else:
            DATA_DIR.mkdir(parents=True, exist_ok=True)
            self.conn = sqlite3.connect(str(DB_PATH))
            self.conn.row_factory = sqlite3.Row
            self.conn.execute("PRAGMA journal_mode=WAL;")
            self.conn.execute("PRAGMA foreign_keys=ON;")

    def _sql(self, query: str) -> str:
        return query.replace("?", "%s") if self.is_pg else query

    def execute(self, query: str, params=()):
        cur = self.conn.cursor()
        cur.execute(self._sql(query), params)
        return cur

    def fetchone(self, query: str, params=()):
        cur = self.execute(query, params)
        row = cur.fetchone()
        cur.close()
        return dict(row) if row is not None else None

    def fetchall(self, query: str, params=()):
        cur = self.execute(query, params)
        rows = cur.fetchall()
        cur.close()
        return [dict(r) for r in rows]

    def commit(self):
        self.conn.commit()

    def close(self):
        self.conn.close()


def init_db():
    db = DB()
    try:
        pk = "SERIAL PRIMARY KEY" if db.is_pg else "INTEGER PRIMARY KEY AUTOINCREMENT"
        statements = [
            f"""
            CREATE TABLE IF NOT EXISTS users (
                id {pk},
                email TEXT UNIQUE NOT NULL,
                created_at BIGINT NOT NULL,
                updated_at BIGINT NOT NULL
            )
            """,
            f"""
            CREATE TABLE IF NOT EXISTS otp_codes (
                id {pk},
                email TEXT NOT NULL,
                code_hash TEXT NOT NULL,
                expires_at BIGINT NOT NULL,
                used INTEGER NOT NULL DEFAULT 0,
                created_at BIGINT NOT NULL
            )
            """,
            "CREATE INDEX IF NOT EXISTS idx_otp_email ON otp_codes(email)",
            """
            CREATE TABLE IF NOT EXISTS sessions (
                token TEXT PRIMARY KEY,
                user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
                expires_at BIGINT NOT NULL,
                created_at BIGINT NOT NULL
            )
            """,
            """
            CREATE TABLE IF NOT EXISTS saves (
                user_id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
                save_version INTEGER NOT NULL DEFAULT 1,
                shop_name TEXT NOT NULL DEFAULT '',
                day INTEGER NOT NULL DEFAULT 1,
                money INTEGER NOT NULL DEFAULT 0,
                reputation INTEGER NOT NULL DEFAULT 0,
                stage INTEGER NOT NULL DEFAULT 1,
                words_learned INTEGER NOT NULL DEFAULT 0,
                state_json TEXT NOT NULL,
                updated_at BIGINT NOT NULL
            )
            """,
        ]
        for stmt in statements:
            cur = db.execute(stmt)
            cur.close()
        db.commit()
    finally:
        db.close()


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


def get_session_user(db: DB, token: str):
    if not token:
        return None
    now = int(time.time())
    return db.fetchone(
        """
        SELECT u.id, u.email, s.token, s.expires_at
        FROM sessions s
        JOIN users u ON u.id = s.user_id
        WHERE s.token = ? AND s.expires_at > ?
        """,
        (token, now),
    )


class GameHandler(http.server.BaseHTTPRequestHandler):
    server_version = "PhoTauServer/2.1"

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
            return self.send_json(
                200,
                {
                    "ok": True,
                    "storage": "postgresql" if USE_PG else "sqlite",
                    "time": int(time.time()),
                },
            )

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
        mode = str(body.get("mode", "save")).strip()
        if not EMAIL_RE.match(email):
            return self.send_json(400, {"error": "Vui lòng nhập email hợp lệ"})

        db = DB()
        try:
            if mode == "restore":
                existing = db.fetchone(
                    """
                    SELECT u.id, s.shop_name, s.day
                    FROM users u
                    LEFT JOIN saves s ON s.user_id = u.id
                    WHERE u.email = ?
                    """,
                    (email,),
                )
                if not existing or existing["shop_name"] is None:
                    return self.send_json(
                        404,
                        {"error": "Email này chưa có tiệm được lưu trên hệ thống."},
                    )

            code = f"{secrets.randbelow(1000000):06d}"
            now = int(time.time())
            expires = now + OTP_TTL_SECONDS
            code_hash = hash_otp(email, code)

            db.execute("UPDATE otp_codes SET used = 1 WHERE email = ? AND used = 0", (email,)).close()
            db.execute(
                "INSERT INTO otp_codes (email, code_hash, expires_at, used, created_at) VALUES (?, ?, ?, 0, ?)",
                (email, code_hash, expires, now),
            ).close()
            db.commit()

            emailed = send_otp_email(email, code)
            resp = {
                "ok": True,
                "email": email,
                "delivery": "smtp" if emailed else "dev",
                "message": "Đã gửi mã 6 số tới email của bạn." if emailed else "Mã xác nhận nhanh hiển thị trực tiếp bên dưới.",
            }
            if not emailed:
                resp["devCode"] = code
            return self.send_json(200, resp)
        except Exception as exc:
            return self.send_json(500, {"error": f"Không thể gửi mã xác nhận: {exc}"})
        finally:
            db.close()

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
        db = DB()
        try:
            otp_row = db.fetchone(
                """
                SELECT id FROM otp_codes
                WHERE email = ? AND code_hash = ? AND used = 0 AND expires_at > ?
                ORDER BY id DESC LIMIT 1
                """,
                (email, code_hash, now),
            )
            if not otp_row:
                return self.send_json(400, {"error": "Mã OTP không đúng hoặc đã hết hạn"})

            db.execute("UPDATE otp_codes SET used = 1 WHERE id = ?", (otp_row["id"],)).close()
            user_row = db.fetchone("SELECT id, email FROM users WHERE email = ?", (email,))
            if not user_row:
                if db.is_pg:
                    inserted = db.fetchone(
                        "INSERT INTO users (email, created_at, updated_at) VALUES (?, ?, ?) RETURNING id",
                        (email, now, now),
                    )
                    user_id = inserted["id"]
                else:
                    cur = db.execute(
                        "INSERT INTO users (email, created_at, updated_at) VALUES (?, ?, ?)",
                        (email, now, now),
                    )
                    user_id = cur.lastrowid
                    cur.close()
            else:
                user_id = user_row["id"]
                db.execute("UPDATE users SET updated_at = ? WHERE id = ?", (now, user_id)).close()

            token = secrets.token_urlsafe(32)
            db.execute(
                "INSERT INTO sessions (token, user_id, expires_at, created_at) VALUES (?, ?, ?, ?)",
                (token, user_id, now + SESSION_TTL_SECONDS, now),
            ).close()

            save_row = db.fetchone("SELECT state_json, updated_at FROM saves WHERE user_id = ?", (user_id,))
            saved_state = None
            if save_row and not body.get("overwrite"):
                saved_state = json.loads(save_row["state_json"])
            elif isinstance(initial_state, dict):
                self._upsert_save(db, user_id, initial_state, now)
                saved_state = initial_state

            db.commit()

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
            db.close()

    def handle_me(self):
        token = extract_token(self.headers)
        db = DB()
        try:
            user = get_session_user(db, token)
            if not user:
                return self.send_json(200, {"authenticated": False, "user": None})
            save_row = db.fetchone(
                "SELECT shop_name, day, money, reputation, stage, words_learned, updated_at FROM saves WHERE user_id = ?",
                (user["id"],),
            )
            return self.send_json(
                200,
                {
                    "authenticated": True,
                    "user": {"id": user["id"], "email": user["email"]},
                    "summary": save_row,
                },
            )
        finally:
            db.close()

    def handle_logout(self):
        token = extract_token(self.headers)
        if token:
            db = DB()
            try:
                db.execute("DELETE FROM sessions WHERE token = ?", (token,)).close()
                db.commit()
            finally:
                db.close()
        cookie = "pt_session=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0"
        return self.send_json(200, {"ok": True}, extra_headers={"Set-Cookie": cookie})

    def handle_get_save(self):
        token = extract_token(self.headers)
        db = DB()
        try:
            user = get_session_user(db, token)
            if not user:
                return self.send_json(401, {"error": "Chưa đăng nhập"})
            row = db.fetchone("SELECT state_json, updated_at FROM saves WHERE user_id = ?", (user["id"],))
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
            db.close()

    def handle_put_save(self):
        token = extract_token(self.headers)
        try:
            body = self.read_json_body()
        except Exception:
            return self.send_json(400, {"error": "JSON không hợp lệ"})

        state = body.get("state")
        if not isinstance(state, dict):
            return self.send_json(400, {"error": "Thiếu dữ liệu state"})

        db = DB()
        try:
            user = get_session_user(db, token)
            if not user:
                return self.send_json(401, {"error": "Chưa đăng nhập"})
            now = int(time.time())
            self._upsert_save(db, user["id"], state, now)
            db.commit()
            return self.send_json(200, {"ok": True, "updatedAt": now})
        finally:
            db.close()

    def handle_delete_save(self):
        token = extract_token(self.headers)
        db = DB()
        try:
            user = get_session_user(db, token)
            if not user:
                return self.send_json(401, {"error": "Chưa đăng nhập"})
            db.execute("DELETE FROM saves WHERE user_id = ?", (user["id"],)).close()
            db.commit()
            return self.send_json(200, {"ok": True})
        finally:
            db.close()

    def handle_leaderboard(self):
        db = DB()
        try:
            rows = db.fetchall(
                """
                SELECT shop_name, day, money, reputation, stage, words_learned, updated_at
                FROM saves
                WHERE shop_name != ''
                ORDER BY reputation DESC, words_learned DESC, money DESC
                LIMIT 12
                """
            )
            return self.send_json(200, {"ok": True, "entries": rows})
        finally:
            db.close()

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
            min_bytes = 2000
        else:
            key = hashlib.sha256(f"xiaoxiao:{rate_str}:{text}".encode("utf-8")).hexdigest()[:24]
            audio_path = TTS_CACHE_DIR / f"{key}.mp3"
            mime = "audio/mpeg"
            min_bytes = 256  # Single-character words (水/茶/笔/梨) can be ~800-1400 bytes in 48kbps MP3!

        # Serialize synthesis per unique key and write atomically via temp file so concurrent
        # prefetch() + speak() requests NEVER overwrite or read half-written audio files.
        key_lock = get_tts_lock(key)
        with key_lock:
            if not audio_path.is_file() or audio_path.stat().st_size < min_bytes:
                tmp_path = TTS_CACHE_DIR / f"{key}.{threading.get_ident()}.{secrets.token_hex(3)}.tmp"
                synth_ok = False
                max_attempts = 1 if has_mac_say else 2
                with TTS_CONCURRENCY:
                    for attempt in range(max_attempts):
                        try:
                            if has_mac_say:
                                subprocess.run(
                                    [
                                        "/usr/bin/say",
                                        "-v",
                                        "Tingting",
                                        "-r",
                                        str(rate_wpm),
                                        "-o",
                                        str(tmp_path),
                                        "--file-format=WAVE",
                                        "--data-format=LEI16@22050",
                                        text,
                                    ],
                                    check=True,
                                    timeout=8,
                                    stdout=subprocess.DEVNULL,
                                    stderr=subprocess.DEVNULL,
                                )
                            else:
                                subprocess.run(
                                    [
                                        "edge-tts",
                                        "--voice",
                                        "zh-CN-XiaoxiaoNeural",
                                        f"--rate={rate_str}",
                                        "--text",
                                        text,
                                        "--write-media",
                                        str(tmp_path),
                                    ],
                                    check=True,
                                    timeout=12,
                                    stdout=subprocess.DEVNULL,
                                    stderr=subprocess.DEVNULL,
                                )
                            if tmp_path.is_file() and tmp_path.stat().st_size >= min_bytes:
                                os.replace(tmp_path, audio_path)
                                synth_ok = True
                                break
                        except Exception:
                            pass
                        finally:
                            try:
                                if tmp_path.exists():
                                    tmp_path.unlink(missing_ok=True)
                            except Exception:
                                pass
                        if attempt + 1 < max_attempts:
                            time.sleep(0.25)

                if not synth_ok and (not audio_path.is_file() or audio_path.stat().st_size < min_bytes):
                    return self.send_json(503, {"error": "TTS backend temporarily unavailable"})

        if not audio_path.is_file() or audio_path.stat().st_size < min_bytes:
            return self.send_json(503, {"error": "TTS output empty"})

        data = audio_path.read_bytes()
        self.send_response(200)
        self.send_header("Content-Type", mime)
        self.send_header("Content-Length", str(len(data)))
        self.send_header("Cache-Control", "public, max-age=86400")
        self.end_headers()
        self.wfile.write(data)

    def _upsert_save(self, db: DB, user_id: int, state: dict, now: int):
        shop_name = str(state.get("shopName", ""))[:40]
        day = int(state.get("day", 1) or 1)
        money = int(state.get("money", 0) or 0)
        reputation = int(state.get("rep", 0) or 0)
        stage = int(state.get("stage", 1) or 1)
        vocab = state.get("vocab", {})
        words_learned = len(vocab) if isinstance(vocab, dict) else 0
        state_json = json.dumps(state, ensure_ascii=False)

        db.execute(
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
        ).close()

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
    storage = "PostgreSQL Cloud (vĩnh viễn)" if USE_PG else f"SQLite ({DB_PATH})"
    print(f"🏮 Tiệm Tạp Hoá Phố Tàu server đang chạy tại http://{HOST}:{PORT}")
    print(f"📦 Database: {storage}")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nĐang tắt server...")
        server.server_close()


if __name__ == "__main__":
    main()
