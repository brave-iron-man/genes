import React, { Component } from "react";
import { Icon } from "antd";
import { history } from "../../../../App";
import BindWx from "./../../../common/BindWx";
import UnbindWx from "./../../../common/UnbindWx";
import { IconFontSymbol } from "./../../../common/IconFontComponent";
import api from "../../../../fetch/fetch";
import { GETSERIALIZE } from "../../../../request/request";
import { reReplace } from "../../../../utils/utils";
import "../../../../style/securitySet";

export default class SecuritySet extends Component {
  constructor(props) {
    super(props);
    this.state = {
      tel: "", //电话
      email_state: false, //邮箱是否绑定
      bind_wx: false,
      unbind: false,
      bind: false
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
            bind_wx: res.data.bind_wx,
            tel: res.data.telephone,
            email_state: res.data.email_state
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

  wxBind = () => {
    let { bind_wx } = this.state;
    if (bind_wx) {
      this.setState({
        unbind: true
      });
    } else {
      this.setState({
        bind: true
      });
    }
  };

  closeModal = type => {
    if (type === "reload") {
      location.reload();
    }
    this.setState({
      bind: false,
      unbind: false
    });
  };

  render() {
    const { tel, bind_wx, email_state, unbind, bind } = this.state;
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
                className={`${
                  email_state && bind_wx
                    ? " high"
                    : email_state || bind_wx
                    ? " medium-high"
                    : "medium-low"
                }`}
              ></div>
            </div>
            <div className="safe-item3">
              安全级别 ：
              <span className="color">
                {email_state && bind_wx
                  ? "高"
                  : email_state || bind_wx
                  ? "中"
                  : ""}
              </span>
            </div>
          </div>
          {/* 设置内容 */}
          <ul className="safe-content">
            <li>
              <div className="left">
                <div className="left-item1">
                  <IconFontSymbol icon="icon-mima" style={{ fontSize: 17 }} />
                  <div className="account-txt">账号密码</div>
                </div>
                <div className="left-item2">
                  建议您定期更换密码，设置密码为6-12位,包含字母符号特殊字符.
                </div>
              </div>
              <div className="right">
                <IconFontSymbol icon="icon-not_set" style={{ fontSize: 17 }} />
                <div className="unset-txt set-color">已设置</div>
                <div
                  onClick={() =>
                    this.goSet(
                      "/backend/personWrap/securitySetWrap/accountPassword"
                    )
                  }
                  className="btn"
                >
                  <IconFontSymbol
                    icon="icon-modify"
                    style={{ fontSize: 16, marginLeft: 19, marginRight: 5 }}
                  />
                  <div className="btn-item2">修改</div>
                </div>
              </div>
            </li>
            <li>
              <div className="left">
                <div className="left-item1">
                  <IconFontSymbol
                    icon="icon-shoujibangding"
                    style={{ fontSize: 17 }}
                  />
                  <div className="tel-txt">手机绑定</div>
                </div>
                <div className="left-item2">
                  已绑定手机<span>{reReplace(this.state.tel)}</span>
                  [您的手机号可以直接用于登录、找回密码等]
                </div>
              </div>
              <div className="right">
                <IconFontSymbol icon="icon-not_set" style={{ fontSize: 17 }} />
                <div className="unset-txt set-color">已绑定</div>
                <div
                  onClick={() =>
                    this.goSet("/backend/personWrap/securitySetWrap/telBind")
                  }
                  className="btn"
                >
                  <IconFontSymbol
                    icon="icon-modify"
                    style={{ fontSize: 16, marginLeft: 19, marginRight: 5 }}
                  />
                  <div className="btn-item2">修改</div>
                </div>
              </div>
            </li>
            <li>
              <div className="left">
                <div className="left-item1">
                  <IconFontSymbol
                    icon="icon-youxiang"
                    style={{ fontSize: 17 }}
                  />
                  <div className="email-txt">邮箱绑定</div>
                </div>
                <div className="left-item2">
                  {email_state ? "您已绑定邮箱" : "尚未绑定邮箱，请前去验证"}
                  ，便于用户登录、找回密码.
                </div>
              </div>
              <div className="right">
                {email_state ? (
                  <IconFontSymbol
                    icon="icon-not_set"
                    style={{ fontSize: 17 }}
                  />
                ) : (
                  <Icon type="exclamation-circle" className="right-icon" />
                )}
                <div
                  className={`right-item2 unset-txt${
                    email_state ? " set-color" : ""
                  }`}
                >
                  {email_state ? "已绑定" : "未绑定"}
                </div>
                <div className="right-item3">
                  <div
                    onClick={() =>
                      this.goSet(
                        "/backend/personWrap/securitySetWrap/emailBind"
                      )
                    }
                    className="btn"
                  >
                    <IconFontSymbol
                      icon="icon-set"
                      style={{ fontSize: 16, marginLeft: 19, marginRight: 5 }}
                    />
                    <div className="btn-item2">设置</div>
                  </div>
                </div>
              </div>
            </li>
            <li>
              <div className="left">
                <div className="left-item1">
                  <IconFontSymbol
                    icon="icon-wechat_white"
                    style={{ fontSize: 17 }}
                  />
                  <div className="email-txt">微信绑定</div>
                </div>
                <div className="left-item2">
                  {bind_wx
                    ? "您已绑定微信，可通过微信快速登入"
                    : "尚未绑定微信，请前去绑定，以便于下次登录"}
                </div>
              </div>
              <div className="right">
                {bind_wx ? (
                  <IconFontSymbol
                    icon="icon-not_set"
                    style={{ fontSize: 17 }}
                  />
                ) : (
                  <Icon type="exclamation-circle" className="right-icon" />
                )}

                <div
                  className={`right-item2 unset-txt${
                    bind_wx ? " set-color" : ""
                  }`}
                >
                  {bind_wx ? "已绑定" : "未绑定"}
                </div>
                <div className="right-item3" onClick={this.wxBind}>
                  <div className="btn">
                    {bind_wx ? (
                      <IconFontSymbol
                        icon="icon-jiebang"
                        style={{ fontSize: 16, marginLeft: 19, marginRight: 5 }}
                      />
                    ) : (
                      <IconFontSymbol
                        icon="icon-bang"
                        style={{ fontSize: 16, marginLeft: 19, marginRight: 5 }}
                      />
                    )}
                    <div className="btn-item2">
                      {" "}
                      {bind_wx ? "解绑" : "绑定"}
                    </div>
                  </div>
                </div>
              </div>
            </li>
          </ul>
        </div>
        {bind ? <BindWx closeModal={this.closeModal} /> : ""}
        {unbind ? <UnbindWx tel={tel} closeModal={this.closeModal} /> : ""}
      </div>
    );
  }
}
