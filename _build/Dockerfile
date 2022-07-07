FROM registry.cn-shanghai.aliyuncs.com/gctest/gcloud-web:nginx


COPY build/ /usr/share/nginx/html/
COPY _build/xadmin/ /usr/share/nginx/html/static/xadmin/
COPY _build/gcloud/ /usr/share/nginx/html/static/gcloud/
COPY _build/conf.d/ /etc/nginx/conf.d/
COPY _build/nginx.conf /etc/nginx/nginx.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]