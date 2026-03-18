import os
import importlib

m = importlib.import_module("google.genai")

print("key_set=", bool(os.getenv("GEMINI_API_KEY")))

client = m.Client(api_key=os.getenv("GEMINI_API_KEY"))
usable = []
for mdl in client.models.list():
    name = str(getattr(mdl, "name", "") or "")
    methods = list(getattr(mdl, "supported_generation_methods", []) or [])
    if "generateContent" in methods:
        usable.append(name)

print("usable_count=", len(usable))
for name in usable[:80]:
    print(name)
