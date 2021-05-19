import React, { Component } from "react";
import { Icon, message } from "antd";
import "./../../utils/wxLogin.js";
import "./../../style/bindWx.less";

let timer = null;
let reloadTimer = null;
export default class BindWx extends Component {
  componentDidMount() {
    let redirect_uri =
      process.env.NODE_ENV === "development"
        ? "https%3A%2F%2Fwww.genescloud.cn%3A9090%2Fdummy%2Fweb%2Fwxbind"
        : "https%3A%2F%2Fwww.genescloud.cn%2Fdummy%2Fweb%2Fwxbind";
    new WxLogin({
      self_redirect: true,
      id: "bwcc-area-qrcode",
      appid: "wxb109998a4da703ff",
      scope: "snsapi_login",
      redirect_uri: redirect_uri,
      style: "black",
      href: "https://www.genescloud.cn/doc/css/wxBind.css"
    });

    timer = setInterval(() => {
      if (localStorage.getItem("wxBind")) {
        if (localStorage.getItem("wxBind") === "1") {
          message.error("绑定失败，请重新扫码！");
          this.props.closeModal("close");
        } else {
          message.success("绑定成功！");
          reloadTimer = setTimeout(() => {
            clearTimeout(reloadTimer);
            this.props.closeModal("reload");
          }, 500);
        }
        clearInterval(timer);
        localStorage.removeItem("wxBind");
      }
    }, 10);
  }
  componentWillUnmount() {
    clearInterval(timer);
    clearTimeout(reloadTimer);
  }
  render() {
    return (
      <div className="bind-wx-component">
        <div className="bw-component-content">
          <div className="bwc-content-title">
            微信扫码绑定
            <Icon
              type="close"
              className="bwcc-title-close"
              onClick={() => this.props.closeModal("close")}
            />
          </div>
          <div className="bwc-content-area">
            <div id="bwcc-area-qrcode"></div>
          </div>
        </div>
      </div>
    );
  }
}
