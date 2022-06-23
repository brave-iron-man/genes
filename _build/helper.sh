action=$1
image=registry.cn-shanghai.aliyuncs.com/gctest/gcloud-web:develop 


case $action in
"b"){
docker build --shm-size 1g -t $image -f _build/Dockerfile .
}
;;
"p"){
docker build --shm-size 1g -t $image -f _build/Dockerfile .
docker push $image
}
;;
esac
