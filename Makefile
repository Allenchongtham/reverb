# Shortcuts for running reverb. Type "make dev" in this folder.
#
# How a Makefile works: each "name:" below is a target, and the indented lines
# under it are the commands it runs. Those lines must start with a Tab, not spaces.

# These targets are just names for commands, not files that make should look for
.PHONY: dev backend frontend

# Start both servers together. -j2 = run 2 targets at the same time.
# Press Ctrl+C once to stop both.
dev:
	@$(MAKE) --no-print-directory -j2 backend frontend

# Only Flask: http://localhost:5000
# Calling the venv's own Python means there's no need to activate the venv first.
backend:
	cd backend && FLASK_DEBUG=1 venv/bin/python app.py

# Only Vite: http://localhost:5173 (open this one in the browser)
frontend:
	cd frontend && npm run dev
