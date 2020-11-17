import React from "react";
import { Link } from "react-router-dom";
import { history } from "../../App";
import { Icon } from "antd";
import { IconFont } from "../common/IconFontComponent";
import "../../style/logResNav";

class LogResNav extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      login: "login"
    };
  }

  componentDidMount() {
    // 判断当前是登录还是注册
    this.setState({
      login: this.props.login
    });
  }

  // 去首页
  goHome = () => {
    history.push("/home");
  };

  render() {
    return (
      <div className="lr-nav">
        <div className="nav">
          <Link to="/">
            <IconFont
              icon="icon-logo_white"
              style={{
                position: "relative",
                top: 4,
                color: "#fff",
                fontSize: 31
              }}
            />

            {/* <img
                src={require("../../logo_2.svg")}
                style={{ height: 32 }}
                src={require("../../image/logo.png")}
                alt=""
                onClick={this.goHome}
                className="bn-logo"
              /> */}
          </Link>
          <div
            style={{
              paddingLeft: "20px",
              flexGrow: 1,
              display: "flex",
              alignItems: "center"
            }}
          >
            <div
              style={{
                color: "#fff",
                marginRight: "10px",
                fontSize: "14px"
              }}
            >
              <Icon type="sound" />
            </div>
            <div style={{ width: "560px" }}>
              <div className="home-marquee-top">
                <p>
                  <span className="home-marquee-tips">
                    {/* 有参转录组分析系统开学盛启，欢迎前往体验！建议您使用谷歌chrome浏览器，体验更佳！ */}
                    云图汇
                    又双叒上新啦，RDA分析、交互火山图、小提琴图、PCA图...一键出图
                    交互酷炫，欢迎体验！使用谷歌chrome浏览器，体验更佳！
                  </span>
                  <span className="home-marquee-tips">
                    {/* 有参转录组分析系统开学盛启，欢迎前往体验！建议您使用谷歌chrome浏览器，体验更佳！ */}
                    云图汇
                    又双叒上新啦，RDA分析、交互火山图、小提琴图、PCA图...一键出图
                    交互酷炫，欢迎体验！使用谷歌chrome浏览器，体验更佳！
                  </span>
                </p>
              </div>
            </div>
          </div>
          {/* <img
            src={require("./../../logo_2.svg")}
            alt=""
            onClick={this.goHome}
            className="nav-item1"
            style={{ height: "32px" }}
          /> */}
          <div className="nav-item2">
            <div className={this.state.login === "login" ? "show" : "hide"}>
              已有帐号？
              <Link to={{ pathname: "/login", state: { login: "login" } }}>
                <span className="login-btn">立即登录</span>
              </Link>
            </div>
            <div className={this.state.login === "register" ? "show" : "hide"}>
              没有帐号？
              <Link
                to={{ pathname: "/register", state: { login: "register" } }}
              >
                <span className="register-btn">立即注册</span>
              </Link>
            </div>
          </div>
        </div>
        <div className="border"></div>
      </div>
    );
  }
}

export default LogResNav;
