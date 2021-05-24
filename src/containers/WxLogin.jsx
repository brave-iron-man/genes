import React, { Component } from "react";
import { message } from "antd";
import { GetQueryValue } from "./../utils/utils";
import api from "./../fetch/fetch";
import { handleFetchPostJson, handleFetchGet } from "./../request/request";

export default class WxLogin extends Component {
  componentDidMount() {
    handleFetchPostJson(api.wx_login, {
      code: GetQueryValue("code")
    })
      .then(({ data }) => {
        if (data.code === 2000) {
          if (data.token) {
            localStorage.setItem("wxLogin", 0);
            localStorage.setItem("token", data.token);
          } else {
            localStorage.setItem("wxLogin", 1);
          }
        } else {
          localStorage.setItem("wxLogin", 2);
          localStorage.setItem("wxError", data.message);
        }
      })
      .catch(err => {});
  }
  render() {
    return (
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          width: 202,
          height: 202,
          fontSize: 16,
          border: "1px solid #E2E2E2"
        }}
      >
        已扫码
      </div>
    );
  }
}
