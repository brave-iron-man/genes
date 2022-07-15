import React, { Component } from "react";
import { Link } from "react-router-dom";
import PubSub from "pubsub-js";
import { history } from "../../App";
import { Icon, message } from "antd";
import { connect } from "react-redux";
import { bindActionCreators } from "redux";
import api from "../../fetch/fetch";
import { IconFont } from "../common/IconFontComponent";
import { storageCount } from "../../redux/actions/storageCount";
import { storageDel, storageFn } from "../../utils/utils";
import { GETSERIALIZE, handleFetchPostJson } from "../../request/request";
import "../../style/loginInfo";
const style = {
  display: "block",
  width: "100%",
  marginLeft: 0,
  lineHeight: "60px"
};
class LoginInfo extends Component {
  constructor(props) {
    super(props);
    this.state = {
      sign: false, //是否签到
      money: 0, //云贝
      day: 0, //签到天数
      level: "", //等级
      username: "", //昵称
      avatar: "", //头像
      infoCount: 0
    };
  }

  componentDidMount() {
    if (storageFn("token")) {
      // this.sbuttonFn();
      this.userInfo();
    }

    this.infoCenterPubSub = PubSub.subscribe("infoCenter", (name, data) => {
      this.userInmail();
    });
  }

  componentWillUnmount() {
    PubSub.unsubscribe(this.infoCenterPubSub);
  }

  //用户信息
  userInfo = val => {
    GETSERIALIZE(api.userindex).then(res => {
      if (res.data.code === 2000) {
        localStorage.setItem("userName", res.data.username);
        localStorage.setItem("admin", res.data.is_admin);
        localStorage.setItem("role", res.data.role);
        this.setState({
          // sign: val,
          day: res.data.user_sign_count,
          username: res.data.username,
          money: res.data.user_yunbei,
          level: res.data.user_level,
          avatar: res.data.user_avatar
        });
        localStorage.setItem("user_info", JSON.stringify(res.data));
        if (this.props.userInfo) {
          this.props.setUser(Object.assign({ sign: val }, res.data));
        } else {
          this.props.setAvatar(res.data.user_avatar, res.data.username);
        }
        if (!res.data.is_admin) {
          this.userInmail();
        }
      }
    });
  };

  // 是否签到
  // sbuttonFn = e => {
  //   GETSERIALIZE(api.sbutton).then(res => {
  //     if (res.data.code === 2000) {
  //       this.userInfo(res.data.sign_tag);
  //     } else {
  //       this.userInfo(true);
  //     }
  //   });
  // };

  //签到接口
  signApi = e => {
    if (this.state.sign) {
      return;
    }
    GETSERIALIZE(api.sign).then(res => {
      this.setState({
        sign: res.data.sign_tag,
        day: res.data.sign_count,
        money: res.data.user_yb,
        level: res.data.user_level
      });
      if (this.props.userInfo) {
        this.props.setUser(
          Object.assign({ avatar: this.state.avatar }, res.data)
        );
      }
    });
  };

  // 消息通知
  userInmail = () => {
    handleFetchPostJson(api.user_inmail, {
      page: 1
    })
      .then(({ data }) => {
        if (data.code === 2000) {
          this.setState({
            infoCount: data.unread
          });
          this.props.storageMessageCountAction({
            messageCount: data.unread
          });
        } else {
          message.error(data.message);
        }
      })
      .catch(err => {});
  };

  //签到
  signFn = () => {
    this.signApi();
  };

  //退出
  goOut = () => {
    storageDel("token");
    storageDel("tab");
    storageDel("plot");
    history.push({
      pathname: "/login",
      query: {
        login: "login"
      }
    });
  };

  // 去个人中心
  goBackend = () => {
    history.replace({
      pathname: "/backend/overviewInfo"
    });
  };

  //去消息中心
  goMail = () => {
    history.replace({
      pathname: "/backend/mailWrap/mail"
    });
  };

  render() {
    let { infoCount } = this.state;
    return (
      <div className="h-login-info-box">
        <div className="h-login-info">
          <Icon
            type="caret-up"
            className={`h-login-icon ${
              this.props.caretUp ? " h-login-icon--margin" : ""
            }`}
          />
          <div className="h-login-content">
            <div className="clear h-name">
              <span className="fl h-name-item1">
                {this.props.userInfo
                  ? this.props.userInfo.username
                  : this.state.username}
              </span>
              <img
                src={require("../../image/grade.png")}
                alt=""
                className="fl h-name-item2"
              />
              <span className="fl h-name-item3">
                {this.props.userInfo
                  ? this.props.userInfo.level
                  : this.state.level}
              </span>
            </div>
            <div className="h-money">
              <div className="h-money-item1">
                <span className="h-money-title">云贝:</span>
                <span className="h-money-txt">
                  {this.props.userInfo
                    ? this.props.userInfo.money
                    : this.state.money}
                </span>
              </div>
              {/* <div
                onClick={this.signFn}
                className={`h-money-item2${
                  this.props.userInfo
                    ? this.props.userInfo.sign
                      ? " h-money-sign"
                      : " h-money-unsign"
                    : this.state.sign
                    ? " h-money-sign"
                    : " h-money-unsign"
                }`}
              >
                {this.props.userInfo
                  ? this.props.userInfo.sign
                    ? "已签到"
                    : "签到"
                  : this.state.sign
                  ? "已签到"
                  : "签到"}
              </div> */}
            </div>
            <div
              // onClick={this.goBackend}
              className="h-person h-common"
            >
              <Link to="/backend/overviewInfo" style={style}>
                <IconFont
                  icon="icon-personal_center h-common-icon"
                  style={{
                    fontSize: 14,
                    marginRight: 15,
                    marginBottom: -3
                  }}
                />
                {/* <div className="h-person-item1"></div> */}
                <span className="h-person-item2">个人中心</span>
              </Link>
            </div>
            <div
              // onClick={this.goMail}
              className="h-info h-common"
            >
              <Link to="/backend/mailWrap/mail" style={style}>
                <IconFont
                  icon="icon-message_linear1 h-common-icon"
                  style={{
                    fontSize: 14,
                    marginRight: 15,
                    marginBottom: -3
                  }}
                />
                {/* <div className="h-info-item1"></div> */}
                <span className="h-info-item2">消息中心</span>
              </Link>
              <div className={`h-info-title ${infoCount ? "" : " hide"}`}>
                {infoCount}
              </div>
            </div>
            <div className="h-info h-common">
              <Link
                to={`${
                  localStorage.getItem("role") === "support" ||
                  localStorage.getItem("admin") === "true"
                    ? "/video/manage"
                    : "/video/history"
                }`}
                style={style}
              >
                <IconFont
                  icon="icon-g_management h-common-icon"
                  style={{
                    fontSize: 12,
                    marginRight: 15,
                    marginBottom: -3
                  }}
                />
                <span className="h-info-item2">视频中心</span>
              </Link>
            </div>
            <div onClick={this.goOut} className="h-out h-common">
              <IconFont
                icon="icon-quit h-common-icon"
                style={{
                  fontSize: 14,
                  marginRight: 13,
                  marginBottom: -3
                }}
              />
              {/* <div className="h-out-item1"></div> */}
              <span className="h-out-item2">退出登录</span>
            </div>
          </div>
        </div>
      </div>
    );
  }
}

const mapStateToProps = state => {
  return {};
};

const mapDispatchToProps = dispatch => {
  return {
    storageMessageCountAction: bindActionCreators(storageCount, dispatch)
  };
};

export default connect(mapStateToProps, mapDispatchToProps)(LoginInfo);

// export default LoginInfo;
