import axios from "./axios";

function handleFetchGet(url, dataParams) {
  return new Promise((resolve, reject) => {
    axios
      .get(url, dataParams)
      .then(response => {
        if (response) {
          if (response.status === 200) {
            resolve(response);
          } else {
            response.data.code = response.status;
            resolve(response);
          }
        }
      })
      .catch(error => {
        reject(error);
      });
  });
}

function handleFetchPut(url, dataParams) {
  return new Promise((resolve, reject) => {
    axios
      .put(url, dataParams)
      .then(response => {
        if (response) {
          if (response.status === 200) {
            resolve(response);
          } else {
            response.data.code = response.status;
            resolve(response);
          }
        }
      })
      .catch(error => {
        reject(error);
      });
  });
}

function handleFetchPatch(url, dataParams) {
  return new Promise((resolve, reject) => {
    axios
      .patch(url, dataParams)
      .then(response => {
        if (response) {
          if (response.status === 200) {
            resolve(response);
          } else {
            response.data.code = response.status;
            resolve(response);
          }
        }
      })
      .catch(error => {
        reject(error);
      });
  });
}

function handleFetchPost(url, dataParams) {
  return new Promise((resolve, reject) => {
    axios
      .post(url, dataParams, {
        headers: {
          "Content-Type": "application/x-www-form-urlencoded"
        }
      })
      .then(response => {
        if (response) {
          if (response.status === 200) {
            resolve(response);
          } else {
            response.data.code = response.status;
            resolve(response);
          }
        }
      })
      .catch(err => {
        reject(err);
      });
  });
}

function handleFetchPostJson(url, dataParams) {
  return new Promise((resolve, reject) => {
    axios
      .post(url, dataParams, {
        headers: {
          "Content-Type": "application/json; charset=UTF-8"
        }
      })
      .then(response => {
        if (response) {
          if (response.status === 200) {
            resolve(response);
          } else {
            response.data.code = response.status;
            resolve(response);
          }
        }
      })
      .catch(err => {
        reject(err);
      });
  });
}

function handleFetchDelete(url, dataParams) {
  return new Promise((resolve, reject) => {
    axios
      .delete(url, dataParams)
      .then(response => {
        if (response) {
          if (response.status === 200) {
            resolve(response);
          } else {
            response.data.code = response.status;
            resolve(response);
          }
        }
      })
      .catch(err => {
        reject(err);
      });
  });
}

function GETSERIALIZE(url, param) {
  return new Promise((resolve, reject) => {
    axios
      .get(url + (param ? param : ""))
      .then(response => {
        if (response) {
          if (response.status === 200) {
            resolve(response);
          } else {
            response.data.code = response.status;
            resolve(response);
          }
        }
      })
      .catch(err => {
        reject(err);
      });
  });
}

export {
  handleFetchGet,
  handleFetchPut,
  handleFetchPatch,
  handleFetchPost,
  handleFetchPostJson,
  handleFetchDelete,
  GETSERIALIZE
};
