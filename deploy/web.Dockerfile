FROM nginx:1-alpine
RUN rm -rf /usr/share/nginx/html/*
COPY deploy/nginx.conf /etc/nginx/conf.d/default.conf
COPY *.html *.js *.css *.svg *.png robots.txt sitemap.xml /usr/share/nginx/html/
COPY polices /usr/share/nginx/html/polices
# Un git pull en umask 077 donne des fichiers en 600 : sans ceci, nginx répondrait 403.
RUN chmod -R a+rX /usr/share/nginx/html /etc/nginx/conf.d
EXPOSE 3000
