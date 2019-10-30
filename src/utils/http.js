import axios from 'axios'
//get序列化请求(/user/get_login_code/18895622361)
export const GETSERIALIZE = (url, param) => {
    return new Promise((resolve, reject) => {
        axios.get(url + (param ? param: '')).then(res => {
            resolve(res);
        })
        .catch(err => {
            reject(err);
        })
    })
};

//get参数请求(/user/get_login_code/?tel=18895622361)
export const GET = (url, params) => {
    return new Promise((resolve, reject) => {
        axios({
            method: 'get',
            url: url,
            params: params
        }).then(res => {
            resolve(res);
        })
        .catch(err => {
            reject(err);
        })
    })
};

//post、put、patch、delete等
export const POST = (post, url, params) => {
    return new Promise((resolve, reject) => {
        axios({
            method: post,
            url: url,
            data: params
        }).then(res => {
            resolve(res);
        })
        .catch(err => {
            reject(err);
        })
    })

};

