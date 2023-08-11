import React, { Component } from "react";
import HeaderNavBar from "@/components/common/HeaderNavBar";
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
      avatar:
        (val.user_avatar ? val.user_avatar : val.avatar) +
        "?random=" +
        new Date().toUTCString(),
      start: true
    });
  };

  //签到
  signFn = e => {
    if (this.state.sign) return;
    handleFetchGet(api.sign).then(res => {
      this.setState({
        sign: res.data.sign_tag,
        money: res.data.user_yb,
        day: res.data.sign_count,
        level: res.data.user_level
      });
    });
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
    const {
      avatar,
      sign,
      username,
      day,
      money,
      level,
      start,
      notification,
      popup,
      notify
    } = this.state;
    return (
      <div className="backend-container">
        {/* 头部导航栏 */}
        <div className="backend-nav-wrap">
          <HeaderNavBar width="100%" background="black" avatar={avatar} />
        </div>
        {/* 左侧导航栏 */}
        <div className="left-nav-box">
          {localStorage.getItem("admin") == "true" ? (
            <LeftNavBack
              props={this.props}
              backendRoutes={backendRoutesAdminSource}
              navType="backend"
            />
          ) : (
            <LeftNavBack
              props={this.props}
              backendRoutes={
                localStorage.getItem("role") === "support"
                  ? backendRoutesAdmin
                  : localStorage.getItem("role") !== "general_user"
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
                sign: sign,
                username: username,
                day: day,
                money: money,
                level: level,
                avatar: avatar,
                start: start,
                signFn: this.signFn,
                update: this.updateAvatar,
                notifyFn: this.notifyFn,
                setAvatar: this.setAvatar
              }
            }}
          >
            <BackendRouter />
          </backendContext.Provider>
        </div>
        {popup ? (
          <UploadAvator setAvatar={this.setAvatar} update={this.updateAvatar} />
        ) : (
          ""
        )}
        {notify ? (
          <OwnNotification
            notify={{ ...notification, notifyFn: this.notifyFn }}
          />
        ) : (
          ""
        )}
      </div>
    );
  }
}

export default BackendContainer;
