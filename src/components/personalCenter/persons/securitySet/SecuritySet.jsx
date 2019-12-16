import React, { Component } from "react";
import { history } from "../../../../App";
import api from "../../../../fetch/fetch";
import { GETSERIALIZE } from "../../../../request/request";
import { reReplace } from "../../../../utils/utils";
import "../../../../style/securitySet";

export default class SecuritySet extends Component {
  constructor(props) {
    super(props);
    this.state = {
      tel: "", //电话
      email_state: -1, //邮箱是否绑定
      levelArr: [
        { name: "medium", txt: "中" },
        { name: "high", txt: "高" }
      ]
    };
  }

  componentDidMount() {
    this.safePageFn();
  }

  //安全设置
  safePageFn = e => {
    GETSERIALIZE(api.safePage)
      .then(res => {
        if (res.data.code === 2000) {
          this.setState({
            tel: res.data.telephone,
            email_state: res.data.email_state ? 1 : 0
          });
        }
      })
      .catch(err => {});
  };

  //去子页面
  goSet = path => {
    history.push({
      pathname: path,
      state: this.state.tel
    });
  };

  render() {
    return (
      <div className="security-set-box">
        <div className="security-set">
          <div className="title">
            <span className="title-item1">个人中心</span>
            <span className="title-item2">/</span>
            <span className="title-item3">安全设置</span>
          </div>
          {/* <div className="title">安全设置</div>   */}
          {/* 安全程度 */}
          <div className="safe">
            <div className="safe-item1">账号安全程度</div>
            <div className="safe-item2">
              <div
                className={`${this.state.levelArr[this.state.email_state] &&
                  this.state.levelArr[this.state.email_state].name}`}
              ></div>
            </div>
            <div className="safe-item3">
              安全级别 ：
              <span className="color">
                {this.state.levelArr[this.state.email_state] &&
                  this.state.levelArr[this.state.email_state].txt}
              </span>
            </div>
          </div>
          {/* 设置内容 */}
          <ul className="safe-content">
            <li>
              <div className="left">
                <div className="left-item1">
                  <img
                    alt=""
                    src={require("../../../../image/account.png")}
                    className="account-img"
                  />
                  <div className="account-txt">账号密码</div>
                </div>
                <div className="left-item2">
                  建议您定期更换密码，设置密码为6-12位,包含字母符号特殊字符.
                </div>
              </div>
              <div className="right">
                <div className="set"></div>
                <div className="unset-txt set-color">已设置</div>
                <div
                  onClick={() =>
                    this.goSet(
                      "/backend/personWrap/securitySetWrap/accountPassword"
                    )
                  }
                  className="btn"
                >
                  <img
                    src={require("../../../../image/modify.png")}
                    className="btn-item1"
                    alt=""
                  />
                  <div className="btn-item2">修改</div>
                </div>
              </div>
            </li>
            <li>
              <div className="left">
                <div className="left-item1">
                  <img
                    alt=""
                    src={require("../../../../image/mobile.png")}
                    className="tel"
                  />
                  <div className="tel-txt">手机绑定</div>
                </div>
                <div className="left-item2">
                  已绑定手机<span>{reReplace(this.state.tel)}</span>
                  [您的手机号可以直接用于登录、找回密码等]
                </div>
              </div>
              <div className="right">
                <div className="set"></div>
                <div className="unset-txt set-color">已绑定</div>
                <div
                  onClick={() =>
                    this.goSet("/backend/personWrap/securitySetWrap/telBind")
                  }
                  className="btn"
                >
                  <img
                    src={require("../../../../image/modify.png")}
                    className="btn-item1"
                    alt=""
                  />
                  <div className="btn-item2">修改</div>
                </div>
              </div>
            </li>
            <li>
              <div className="left">
                <div className="left-item1">
                  <img
                    src={require("../../../../image/mailbox.png")}
                    className="email"
                    alt=""
                  />
                  <div className="email-txt">邮箱绑定</div>
                </div>
                <div className="left-item2">
                  {this.state.email_state === 1
                    ? "您已绑定邮箱"
                    : "尚未绑定邮箱，请前去验证"}
                  ，便于用户登录、找回密码.
                </div>
              </div>
              <div className="right">
                <div
                  className={`right-item1${
                    this.state.email_state === 1
                      ? " set"
                      : !this.state.email_state
                      ? " unset"
                      : ""
                  }`}
                ></div>
                <div
                  className={`right-item2 unset-txt${
                    this.state.email_state === 1 ? " set-color" : ""
                  }`}
                >
                  {this.state.email_state === 1
                    ? "已绑定"
                    : !this.state.email_state
                    ? "未绑定"
                    : ""}
                </div>
                <div
                  className={`right-item3${
                    this.state.email_state === 1
                      ? " hide"
                      : !this.state.email_state
                      ? " show"
                      : ""
                  }`}
                >
                  <div
                    onClick={() =>
                      this.goSet(
                        "/backend/personWrap/securitySetWrap/emailBind"
                      )
                    }
                    className="btn"
                  >
                    <img
                      src={require("../../../../image/set.png")}
                      className="btn-item1"
                      alt=""
                    />
                    <div className="btn-item2">设置</div>
                  </div>
                </div>
                <div
                  className={`right-item3${
                    this.state.email_state === 1
                      ? " show"
                      : !this.state.email_state
                      ? " hide"
                      : ""
                  }`}
                >
                  <div
                    onClick={() =>
                      this.goSet(
                        "/backend/personWrap/securitySetWrap/emailBind"
                      )
                    }
                    className="btn"
                  >
                    <img
                      src={require("../../../../image/modify.png")}
                      className="btn-item1"
                      alt=""
                    />
                    <div className="btn-item2">修改</div>
                  </div>
                </div>
              </div>
            </li>
          </ul>
        </div>
      </div>
    );
  }
}
