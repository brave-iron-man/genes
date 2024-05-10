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
import { history } from "../App";
import "../style/backendContainer";

class BackendContainer extends Component {
  constructor(props) {
    super(props);
    this.state = {
      avatar: "",
      popup: false,
      notify: false,
      notification: {
        type: "",
        txt: "",
        close: false,
        position: "right"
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
      this.setState(
        {
          notify: false
        },
        () => {
          history.push("/backend/personWrap/securitySetWrap");
        }
      );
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
    const { avatar, notification, popup, notify } = this.state;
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
