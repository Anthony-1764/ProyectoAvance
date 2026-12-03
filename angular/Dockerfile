FROM node:20-alpine AS build
WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .

ARG MESON_API_URL=http://localhost:2424

RUN sed -i "s|http://localhost:2424|${MESON_API_URL}|g" src/app/service/api.service.ts \
    && npm run build -- --configuration production --base-href /

FROM nginx:alpine

COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist/eccomerce-angular/browser/ /usr/share/nginx/html/

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]