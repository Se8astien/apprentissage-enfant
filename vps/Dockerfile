FROM nginx:1-alpine
RUN rm -rf /usr/share/nginx/html/*
COPY vps/nginx.conf /etc/nginx/conf.d/default.conf
COPY *.html *.js *.css *.svg *.png robots.txt sitemap.xml /usr/share/nginx/html/
COPY polices /usr/share/nginx/html/polices
