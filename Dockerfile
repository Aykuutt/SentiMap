# Tek imaj: frontend derlenir, Flask hem arayüzü hem /api'yi aynı porttan sunar.
# Derleme:  docker build -t sentimap .
# Çalıştır: docker run -p 8080:8080 -e GEMINI_API_KEY=... -e GOOGLE_PLACES_API_KEY=... sentimap

# 1) Frontend derlemesi
FROM node:20-slim AS web
WORKDIR /src/frontend
COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci
COPY frontend/ ./
RUN npm run build

# 2) Flask çalışma imajı
FROM python:3.11-slim
WORKDIR /app
COPY backend/requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY backend/ ./
COPY --from=web /src/backend/dist ./dist

ENV PORT=8080 FLASK_ENV=production
EXPOSE 8080
CMD exec gunicorn --bind 0.0.0.0:$PORT --workers 2 --threads 8 --timeout 0 run:app
