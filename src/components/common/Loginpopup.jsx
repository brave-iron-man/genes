import React, { Component } from "react";
import { history } from "../../App";
import { Icon } from "antd";
import ".././../style/loginpopup";

class Loginpopup extends Component {
  //登录
  loginGo = () => {
    this.props.showPopup(0);
    history.push({
      pathname: "/login",
      state: {
        login: "login"
      }
    });
  };

  // 取消
  registerGo = () => {
    this.props.showPopup(0);
    history.push({
      pathname: "/register",
      state: {
        login: "register"
      }
    });
  };

  // 关闭
  close = () => {
    this.props.showPopup(0);
  };

  render() {
    return (
      <div className="login-popup">
        <div className="popup">
          <div className="title">
            <div className="title-item1">温馨提示</div>
            <Icon type="close" onClick={this.close} className="title-item2" />
          </div>
          <div className="content">
            <img
              src={require("../../image/logintitle.png")}
              className="content-item1"
            />
            <div className="content-item2">您好，登录之后才能提交绘图。</div>
          </div>
          <div className="footer clear">
            <div onClick={this.registerGo} className="footer-item1 fr">
              立即注册
            </div>
            <div onClick={this.loginGo} className="footer-item2 fr">
              立即登录
            </div>
          </div>
        </div>
      </div>
    );
  }
}

export default Loginpopup;
