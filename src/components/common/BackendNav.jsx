import React, { Component } from "react";
import { Link } from "react-router-dom";
import { Icon } from "antd";
import { storageFn } from "../../utils/utils";
import { history } from "../../App";
import InviteRewardComponent from "./InviteRewardComponent";
import { IconFont, IconFontSymbol } from "../common/IconFontComponent";
import SigninModal from "../personalCenter/yunbei/SigninModal";
import store from "../../redux/config/Store";
import LoginInfo from "./LoginInfo";
import $ from "jquery";
import "../../style/backendNav";

const yao_img = require("../../image/invitation_gift.gif");

class BackendNav extends Component {
  constructor(props) {
    super(props);
    this.state = {
      login: false,
      ready: false,
      img: "",
      visible: false
    };
  }

  componentDidMount() {
    // 这个是防止登录成功后刷新页面出现注册登录按钮
    this.setState({
      login: true
    });

    if (storageFn("token")) {
      this.setState({
        login: true,
        ready: true
      });
    } else {
      this.setState({
        login: false
      });
    }

    // 个人信息展示
    $(".bn-login, .bn-login-info-wrap")
      .mouseenter(() => {
        $(".bn-icon").css("transform", "rotate(180deg)");
        $(".bn-login-info-wrap").css({ visibility: "visible", opacity: "1" });
      })
      .mouseleave(() => {
        $(".bn-icon").css("transform", "rotate(0deg)");
        $(".bn-login-info-wrap").css({ visibility: "hidden", opacity: 0 });
      });
  }

  // 去首页
  goHome = () => {
    history.push("/home");
  };

  //登录
  goLR = query => {
    history.push({
      pathname: query,
      state: {
        login: query
      }
    });
  };

  //设置头像
  setAvatar = (img, name) => {
    var d = new Date();
    this.setState({
      img: img + "?random=" + d.toUTCString()
    });
    this.props.userNameFn && this.props.userNameFn(name);
  };

  topNav = value => {
    if (value !== "") {
      history.push(value);
    }
  };

  goMail = () => {
    history.push({
      pathname: "/backend/mailWrap/mail"
    });
  };

  inviteClick = () => {
    history.push("/invite");
  };

  modalClick = value => {
    this.setState({ visible: value });
  };

  render() {
    console.log(this.props);
    const { messageCount } = store.getState().messageCount;
    return (
      <div className="backend-nav">
        <SigninModal
          visible={this.state.visible}
          handleCancel={() => this.modalClick(false)}
        />
        <div className="bn-flex">
          <div className="bn-flex-item1">
            <Link to="/">
              <IconFont
                icon="icon-logo_white"
                style={{ color: "#fff", fontSize: 31 }}
              />
            </Link>
          </div>
          {this.props.isShow && (
            <div className="bn-flex-item0">
              <div>
                <Link to="/chart/chartOverview">云图汇</Link>
              </div>
              <div>
                <Link to="/analysis/diversityAnalysis">云分析</Link>
              </div>
              <div>
                <Link to="/cloudClassroom">云学院</Link>
                {/* 云学院 */}
              </div>
            </div>
          )}
          <div className="bn-right">
            <InviteRewardComponent />
            <div
              className={`bn-flex-item2${this.state.login ? " hide" : " show"}`}
            >
              <div className="flex">
                <div className="flex-item1" onClick={() => this.goLR("/login")}>
                  <img src={require("../../image/log_in.png")} alt="" />
                  <span>登录</span>
                </div>
                <div
                  className="flex-item2"
                  onClick={() => this.goLR("/register")}
                >
                  注册
                </div>
              </div>
            </div>
            <div
              className={`bn-flex-item2 bn-flex-info${
                this.state.login ? "" : " hide"
              }`}
            >
              {/* <div
              style={{ marginRight: 15, cursor: "pointer", marginTop: -2 }}
              onClick={this.inviteClick}
            >
              <img src={yao_img} style={{ width: "32px", height: "32px" }} />
              <span
                style={{
                  color: "#ffffff",
                  opacity: 0.8,
                  position: "relative",
                  top: 5,
                  marginLeft: 4
                }}
              >
                邀请有礼
              </span>
            </div> */}
              <div
                onClick={() => this.modalClick(true)}
                style={{ cursor: "pointer" }}
              >
                <IconFontSymbol
                  icon={"icon-sign_in"}
                  style={{
                    fontSize: "20px",
                    marginTop: 4
                  }}
                />
                <span
                  style={{
                    color: "#ffffff",
                    opacity: 0.8,
                    marginLeft: 5,
                    position: "relative",
                    top: -3
                  }}
                >
                  签到
                </span>
              </div>
              <a
                style={{
                  position: "relative",
                  zIndex: 9999,
                  marginRight: 20,
                  cursor: "pointer",
                  marginLeft: 15
                }}
                href="/project/overview"
                target="_blank"
                className="bn-flex-project"
              >
                <IconFont icon="icon-project" />
                <span
                  style={{
                    verticalAlign: "1px",
                    marginLeft: 5
                  }}
                >
                  项目中心
                </span>
              </a>
              {/* </Popover> */}
              <div
                style={{ marginRight: "20px", cursor: "pointer" }}
                onClick={this.goMail}
              >
                <IconFontSymbol
                  icon={messageCount > 0 ? "icon-unread" : "icon-wihte_unread"}
                  style={{ fontSize: messageCount > 0 ? "18px" : "16px" }}
                />
              </div>

              <div
                className={`bn-login${
                  (this.props.userInfo && this.props.userInfo.avatar) ||
                  this.state.img
                    ? " show"
                    : " hide"
                }`}
              >
                {this.props.userInfo ? (
                  <img
                    src={this.props.userInfo.avatar}
                    className="bn-login-portrait"
                    alt=""
                  />
                ) : (
                  <img
                    src={this.state.img}
                    className="bn-login-portrait"
                    alt=""
                  />
                )}
                <Icon type="caret-down" className="bn-icon transition" />
                <div className="bn-login-info-wrap" style={{ left: "-150px" }}>
                  <LoginInfo
                    caretUp={true}
                    userInfo={this.props.userInfo}
                    setAvatar={this.setAvatar}
                    setUser={this.props.setUser}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }
}

export default BackendNav;
