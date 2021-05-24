import React, { Component } from "react";
import { GetQueryValue } from "../utils/utils";
import api from "../fetch/fetch";
import { handleFetchPostJson } from "../request/request";

export default class WxBind extends Component {
  componentDidMount() {
    handleFetchPostJson(api.bind_wx, {
      code: GetQueryValue("code")
    })
      .then(({ data }) => {
        if (data.code === 2000) {
          localStorage.setItem("wxBind", 0);
        } else {
          localStorage.setItem("wxBind", 1);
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
          width: 242,
          height: 242,
          fontSize: 16,
          border: "1px solid #E2E2E2"
        }}
      >
        已扫码
      </div>
    );
  }
}
