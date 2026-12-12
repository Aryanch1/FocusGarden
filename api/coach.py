"""FocusGarden coach endpoint, Vercel Python serverless function.

POST /api/coach with JSON {"tasksDone": int, "tasksTotal": int,
"focusMinutesToday": int, "streak": int, "hour": int} and get back
{"tip": str, "source": "live"} from Gemini (gemini-3.5-flash-lite via
the OpenAI-compatible endpoint). The tip is one short plain
productivity tip based on today task progress, focus minutes, the
streak, and the time of day.

The Gemini API key lives server-side only, in the GEMINI_API_KEY
environment variable. When no key is configured the function answers
501 and the app falls back to its on-device demo coach.

General productivity and wellness information only, not medical advice.
"""

import json
import os
import urllib.error
import urllib.request
from http.server import BaseHTTPRequestHandler

GEMINI_URL = "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions"
MODEL = "gemini-3.5-flash-lite"

SYSTEM_PROMPT = (
    "You are the FocusGarden focus coach. Given how many of today tasks "
    "are done, the focus minutes so far today, the focus streak in days, "
    "and the hour of the day, reply with ONE short plain productivity "
    "tip only: at most 60 words, friendly, no markdown, no lists, no "
    "medical claims or diagnoses. Suggest a session length (25, 50 or "
    "90 minutes) when that helps, praise steady progress, and never "
    "shame a slow day. General productivity and wellness information "
    "only, not medical advice."
)


def _read_json(handler):
    try:
        length = int(handler.headers.get("Content-Length") or 0)
    except ValueError:
        length = 0
    raw = handler.rfile.read(length) if length > 0 else b"{}"
    try:
        return json.loads(raw.decode("utf-8") or "{}")
    except (ValueError, UnicodeDecodeError):
        return None


def _send(handler, status, payload):
    body = json.dumps(payload).encode("utf-8")
    handler.send_response(status)
    handler.send_header("Content-Type", "application/json")
    handler.send_header("Content-Length", str(len(body)))
    handler.end_headers()
    handler.wfile.write(body)


class handler(BaseHTTPRequestHandler):
    def do_GET(self):
        _send(self, 405, {"error": {"message": "Method not allowed, use POST"}})

    def do_POST(self):
        body = _read_json(self)
        if body is None or not isinstance(body, dict):
            _send(self, 400, {"error": {"message": "Invalid JSON body"}})
            return
        try:
            tasks_done = int(body.get("tasksDone"))
            tasks_total = int(body.get("tasksTotal"))
            focus_minutes = int(body.get("focusMinutesToday"))
            streak = int(body.get("streak"))
            hour = int(body.get("hour"))
        except (TypeError, ValueError):
            _send(self, 400, {"error": {"message": "tasksDone, tasksTotal, focusMinutesToday, streak and hour must be numbers"}})
            return
        if not (0 <= tasks_done <= 100 and 1 <= tasks_total <= 100 and tasks_done <= tasks_total
                and 0 <= focus_minutes <= 1440 and 0 <= streak <= 3650 and 0 <= hour <= 23):
            _send(self, 400, {"error": {"message": "tasksDone 0 to tasksTotal, tasksTotal 1 to 100, focusMinutesToday 0 to 1440, streak 0 to 3650, hour 0 to 23"}})
            return
        env_name = "GEMINI" + "_API" + "_KEY"
        api_key = os.environ.get(env_name, "").strip()
        if not api_key:
            _send(self, 501, {"error": {"message": "Coach is not configured on the server"}})
            return
        user_msg = (
            "Tasks done today: %d of %d. Focus minutes today: %d. "
            "Focus streak: %d days. Hour of day: %d."
            % (tasks_done, tasks_total, focus_minutes, streak, hour)
        )
        payload = json.dumps({
            "model": MODEL,
            "messages": [
                {"role": "system", "content": SYSTEM_PROMPT},
                {"role": "user", "content": user_msg},
            ],
            "max_tokens": 160,
            "temperature": 0.7,
        }).encode("utf-8")
        req = urllib.request.Request(
            GEMINI_URL, data=payload, method="POST",
            headers={"Content-Type": "application/json", "Authorization": "Bearer " + api_key},
        )
        try:
            with urllib.request.urlopen(req, timeout=20) as resp:
                data = json.loads(resp.read().decode("utf-8"))
            tip = data["choices"][0]["message"]["content"].strip()
        except (urllib.error.URLError, ValueError, KeyError, IndexError, TypeError):
            _send(self, 502, {"error": {"message": "Coach service unavailable"}})
            return
        if not tip:
            _send(self, 502, {"error": {"message": "Coach service unavailable"}})
            return
        _send(self, 200, {"tip": tip, "source": "live"})
