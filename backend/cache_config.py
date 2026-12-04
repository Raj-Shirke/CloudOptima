
from cachetools import TTLCache, cached
from threading import RLock

cost_cache = TTLCache(
    maxsize=100,
    ttl=3600
)

cache_lock = RLock()
