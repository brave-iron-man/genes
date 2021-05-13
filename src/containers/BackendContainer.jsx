import React, { Component } from "react";
import BackendNav from "../components/common/BackendNav";
import LeftNavBack from "../components/common/LeftNavBack";
import UploadAvator from "../components/common/UploadAvator";
import OwnNotification from "../components/common/OwnNotification";
import BackendRouter from "../routers/BackendRouter";
import {
  backendRoutes,
  backendRoutesAdmin,
  backendRoutesManage,
  backendRoutesAdminSource
} from "../utils/routes-config.js";
import { backendContext } from "./methodsContext";
import api from "../fetch/fetch";
import { handleFetchGet } from "../request/request";
import { history } from "../App";
import "../style/backendContainer";

class BackendContainer extends Component {
  constructor(props) {
    super(props);
    this.state = {
      username: "", //名称
      sign: false, //是否签到过0：未签到，1：签到
      day: 0, //签到天数
      money: 0, //云贝
      avatar: "", //头像
      level: "", //等级
      start: false, //信息总览中显示签到、天数、云贝
      popup: false, //头像弹出框
      notify: false, //通知false：隐藏，true：显示
      notification: {
        type: "", //icon类型
        txt: "", //内容
        close: false, //是否显示关闭按钮
        position: "right" //弹框的位置
      }
    };
  }

  componentDidMount() {}

  //显示隐藏通知弹框
  notifyFn = index => {
    if (index === 1) {
      this.setState({
        notify: true,
        notification: {
          type: "success",
          txt: "账号密码修改成功！",
          close: true,
          position: "right"
        }
      });
    } else {
      this.setState({
        notify: false
      });
      history.push("/backend/personWrap/securitySetWrap");
      // this.props.router.goBack();
    }
  };
  //设置用户信息
  setUser = val => {
    this.setState({
      sign: val.sign ? val.sign : val.sign_tag,
      username: val.username,
      day:
        val.user_sign_count !== undefined
          ? val.user_sign_count
          : val.sign_count,
      money: val.user_yunbei !== undefined ? val.user_yunbei : val.user_yb,
      level: val.user_level,
      avatar: val.user_avatar ? val.user_avatar : val.avatar,
      start: true
    });
  };

  //签到
  signFn = e => {
    if (this.state.sign) return;
    handleFetchGet(api.sign)
      .then(res => {
        this.setState({
          sign: res.data.sign_tag,
          money: res.data.user_yb,
          day: res.data.sign_count,
          level: res.data.user_level
        });
      })
      .catch(err => {});
  };

  // 头像弹出框
  updateAvatar = type => {
    if (type === 1) {
      this.setState({
        popup: false
      });
    } else {
      this.setState({
        popup: true
      });
    }
  };

  //设置用户头像
  setAvatar = val => {
    var d = new Date();
    this.setState({
      avatar: val + "?random=" + d.toUTCString()
    });
  };

  render() {
    return (
      <div className="backend-container">
        {/* 头部导航栏 */}
        <div className="backend-nav-wrap">
          <BackendNav
            userInfo={{ ...this.state, type: 1 }}
            setUser={this.setUser}
            isShow={true}
          />
        </div>
        {/* 左侧导航栏 */}

        <div className="left-nav-box">
          {sessionStorage.getItem("admin") == "true" &&
          sessionStorage.getItem("role") == "general_user" ? (
            <LeftNavBack
              props={this.props}
              backendRoutes={backendRoutesAdminSource}
              navType="backend"
            />
          ) : (
            <LeftNavBack
              props={this.props}
              backendRoutes={
                sessionStorage.getItem("admin") === "true" ||
                sessionStorage.getItem("role") === "support"
                  ? backendRoutesAdmin
                  : sessionStorage.getItem("role") !== "general_user"
                  ? backendRoutesManage
                  : backendRoutes
              }
              navType="backend"
            />
          )}
        </div>
        {/* 中间内容 */}
        <div className="backend-center">
          <backendContext.Provider
            value={{
              args: {
                sign: this.state.sign,
                username: this.state.username,
                day: this.state.day,
                money: this.state.money,
                level: this.state.level,
                avatar: this.state.avatar,
                start: this.state.start,
                signFn: this.signFn,
                update: this.updateAvatar,
                notifyFn: this.notifyFn
              }
            }}
          >
            <BackendRouter />
          </backendContext.Provider>
        </div>
        {this.state.popup ? (
          <UploadAvator setAvatar={this.setAvatar} update={this.updateAvatar} />
        ) : (
          ""
        )}
        {this.state.notify ? (
          <OwnNotification
            notify={{ ...this.state.notification, notifyFn: this.notifyFn }}
          />
        ) : (
          ""
        )}
      </div>
    );
  }
}

export default BackendContainer;
