action=$1


case $action in
"dev"){
image=registry.cn-shanghai.aliyuncs.com/gctest/gcloud-web:dev
}
;;
"release"){
image=registry.cn-shanghai.aliyuncs.com/gctest/gcloud-web:release
}
;;
*){
echo "wrong cmd"
exit 1
}
;;
esac

docker rm -f develop-nginx
docker pull $docker_url
docker run -d -p 9090:80 --name develop-nginx $docker_url

docker image prune -f
