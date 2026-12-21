import time
from collections import defaultdict, deque

from fastapi import Depends, HTTPException

from auth import get_current_user
from models import User

WINDOW_SECONDS = 60
MAX_RUNS_PER_WINDOW = 10

recent_runs = defaultdict(deque)


def limit_runs(user: User = Depends(get_current_user)):
    now = time.monotonic()
    runs = recent_runs[user.id]

    while runs and now - runs[0] > WINDOW_SECONDS:
        runs.popleft()

    if len(runs) >= MAX_RUNS_PER_WINDOW:
        wait = int(WINDOW_SECONDS - (now - runs[0])) + 1
        raise HTTPException(status_code=429, detail=f"Too many runs. Try again in {wait} seconds.")

    runs.append(now)
    return user