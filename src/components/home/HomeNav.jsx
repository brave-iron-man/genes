import React from "react";
import { Link } from "react-router-dom";
import { storageFn } from "../../utils/utils";
import { Icon } from "antd";
import LoginInfo from "../common/LoginInfo";
import { history } from "../../App";
import { IconFont, IconFontSymbol } from "../common/IconFontComponent";
import store from "../../redux/config/Store";
import $ from "jquery";
import "../../style/homeNav";

class HomeNav extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      login: false, //登录
      img: ""
    };
  }

  componentDidMount() {
    // 这个是防止登录成功后刷新页面出现注册登录按钮
    this.setState({
      login: true
    });

    if (storageFn("token")) {
      this.setState({
        login: true
      });
    } else {
      this.setState({
        login: false
      });
    }

    // 个人信息展示
    $(".h-login-header, .h-login-info-wrap")
      .mouseenter(() => {
        $(".h-icon").css("transform", "rotate(180deg)");
        $(".h-login-info-wrap").css({ visibility: "visible", opacity: "1" });
      })
      .mouseleave(() => {
        $(".h-icon").css("transform", "rotate(0deg)");
        $(".h-login-info-wrap").css({ visibility: "hidden", opacity: 0 });
      });
  }

  // 重新加载
  reloadFn = () => {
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
    this.props.getImg && this.props.getImg(img, name);
  };

  goBack = value => {
    if (value === "chart") {
      history.push({
        pathname: "/chart"
      });
    } else if (value === "analysis") {
      history.push({
        pathname: "/analysis/diversityAnalysis"
      });
    } else {
      history.push({
        pathname: "/cloudClassroom"
      });
    }
  };

  goMail = () => {
    history.push({
      pathname: "/backend/mailWrap/mail"
    });
  };

  render() {
    const { isColor } = this.props;
    const { messageCount } = store.getState().messageCount;
    return (
      <div className={`home-nav${isColor ? " home-nav-color" : ""}`}>
        <div className={`h-nav ${this.props.class ? this.props.class : ""}`}>
          {/* logo */}
          <Link to="/" style={{ marginLeft: "0" }}>
            <IconFont
              icon="icon-logo_white"
              style={{ color: isColor ? "#1D6AF2" : "#fff", fontSize: 31 }}
            />
            {/* <img
              src={require("../../logo_2.svg")}
              style={{ height: 32 }}
              src={require("../../image/logo.png")}
              alt=""
              onClick={this.reloadFn}
              className="h-logo"
            /> */}
          </Link>
          {!this.props.isClassroom ? (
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
              <div style={{ width: "685px" }}>
                <div className="home-marquee-top">
                  <p>
                    <span className="home-marquee-tips">
                      云图汇上新啦：相关系数图、动感和弦图、追踪桑基图、赛跑条形图...交互酷炫，欢迎体验！使用谷歌chrome浏览器，体验更佳！
                    </span>
                    <span className="home-marquee-tips">
                      云图汇上新啦：相关系数图、动感和弦图、追踪桑基图、赛跑条形图...交互酷炫，欢迎体验！使用谷歌chrome浏览器，体验更佳！
                    </span>
                  </p>
                </div>
              </div>
            </div>
          ) : null}
          {this.props.isClassroom ? (
            <div className="classroom-button-list">
              <Link
                to="/chart"
                className={`h-nav-link${isColor ? " h-nav-link-color" : ""}`}
              >
                云图汇
              </Link>
              <Link
                to="/analysis/diversityAnalysis"
                className={`h-nav-link${isColor ? " h-nav-link-color" : ""}`}
              >
                云分析
              </Link>
              <Link
                to="/cloudClassroom"
                className={`h-nav-link${isColor ? " h-nav-link-color" : ""}`}
              >
                云学院
              </Link>
              {/* <div onClick={() => this.goBack("chart")}>云图绘</div>
              <div onClick={() => this.goBack("analysis")}>云分析</div>
              <div onClick={() => this.goBack("classroom")}>云学院</div> */}
            </div>
          ) : null}

          {/* the tab of login and register  */}
          <div
            className={`h-register-box${this.state.login ? " hide" : " show"}`}
          >
            <div className="h-register">
              <div
                className="h-register-item1"
                onClick={() => this.goLR("/login")}
              >
                登录
              </div>
              <div
                className="h-register-item2"
                onClick={() => this.goLR("/register")}
              >
                注册
              </div>
            </div>
          </div>

          <div className={`h-login${this.state.login ? "" : " hide"}`}>
            {/* 个人信息头像 */}
            {/* <Popover placement="bottom" content={<div>项目中心</div>}> */}
            <a
              style={{
                position: "relative",
                zIndex: 9999,
                marginRight: 20,
                cursor: "pointer"
              }}
              href="/project/overview"
              target="_blank"
              className={`${isColor ? " h-login-project" : ""}`}
              // onClick={() => history.push("/project/overview")}
            >
              <IconFont
                icon="icon-project"
                iconClass={`${isColor ? "" : " hl-popover-icon"}`}
              />
              <span
                style={{
                  marginLeft: 5,
                  verticalAlign: "1px"
                }}
                className={`${isColor ? "" : " hl-Popover-txt"}`}
              >
                项目中心
              </span>
            </a>
            {this.props.isClassroom ? (
              <div
                style={{ marginRight: "15px", cursor: "pointer" }}
                onClick={this.goMail}
              >
                <IconFontSymbol
                  icon={
                    isColor
                      ? messageCount > 0
                        ? "icon-graypiont_notice"
                        : "icon-gary_unread"
                      : messageCount > 0
                      ? "icon-unread"
                      : "icon-wihte_unread"
                  }
                  style={{ fontSize: messageCount > 0 ? "18px" : "16px" }}
                />
              </div>
            ) : null}

            {/* </Popover> */}
            <div className={`h-login-header${this.state.img ? "" : " hide"}`}>
              <img src={this.state.img} alt="" className="h-login-portrait" />
              <Icon
                type="caret-down"
                className={`h-icon transition${isColor ? " h-icon-color" : ""}`}
              />
            </div>
            {/* 个人信息下拉 */}
            <div className="h-login-info-wrap" style={{ left: "-50px" }}>
              <LoginInfo setAvatar={this.setAvatar} />
            </div>
          </div>
        </div>
        {/* border-bottom */}
        <div className={`h-border${isColor ? " hide" : ""}`}></div>
      </div>
    );
  }
}

export default HomeNav;
