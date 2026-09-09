.PHONY: dev build test lint docker-build docker-up docker-down logs
dev: docker-up
build: docker-build
test:
	npm test --workspace backend && npm test --workspace frontend
lint:
	npm run lint --workspace backend && npm run lint --workspace frontend
docker-build:
	docker compose build
docker-up:
	docker compose up --build
docker-down:
	docker compose down
logs:
	docker compose logs -f
