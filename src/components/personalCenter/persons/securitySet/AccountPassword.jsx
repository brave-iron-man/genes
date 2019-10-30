import React, { Component } from "react";
import { history } from "../../../../App";
import { Input, Icon } from "antd";
import api from "../../../../fetch/fetch";
import {
  verifyRe,
  isSixVerify,
  passwordLenRe,
  passwordRe,
  excludeOther,
  reReplace
} from "../../../../utils/utils";
import { handleFetchPatch, GETSERIALIZE } from "../../../../request/request";
import "../../../../style/accountPassword";

export default class AccountPassword extends Component {
  constructor(props) {
    super(props);
    this.state = {
      err: "", //错误信息
      verify: "", //验证码
      password: "", //密码
      affirm: "", //确认密码
      username: "", //用户名
      vState: 0, //显示提示信息
      vBlur: false, //错误验证码失焦状态（显示警告border）
      timeState: 0, //发送验证码文案状态0：发送验证，1：60s后重新发送，2：重新发送
      count: 60, //开始60s
      timer: null, //定时器
      pState: 0, //密码提示信息
      pStateOne: 0, //密码length
      pStateTwo: 0, //密码至少两种组合
      pStateThree: 0, //密码不能与用户相同
      pBlur: false, //错误验证码失焦状态（显示警告border）
      aState: 0, //确认密码提示信息
      aBlur: false, //错误验证码失焦状态（显示警告border）
      success: true //允许调用接口
    };
  }

  componentWillUnmount() {
    // 清除定时器
    clearInterval(this.state.timer);
  }

  //回到安全设置
  goBack = e => {
    history.goBack();
  };

  // 验证码聚焦
  verifyFocus = e => {
    if (verifyRe.test(e.target.value)) {
      this.setState({
        vState: 0,
        err: ""
      });
    } else if (e.target.value.length !== 0) {
      this.setState({
        vState: 2,
        vBlur: false,
        err: ""
      });
    } else {
      this.setState({
        vState: 1,
        vBlur: false,
        err: ""
      });
    }
  };

  //验证码失焦
  verifyBlur = e => {
    this.setState({
      vState: 0,
      vBlur:
        !verifyRe.test(e.target.value) && e.target.value.length !== 0
          ? true
          : false
    });
  };

  //验证码
  verifyFn = e => {
    if (isSixVerify.test(e.target.value)) {
      if (verifyRe.test(e.target.value)) {
        this.setState({
          vState: 0,
          verify: e.target.value
        });
      } else {
        this.setState({
          vState: 2,
          verify: e.target.value
        });
      }
    } else {
      if (!e.target.value.length) {
        this.setState({
          vState: 1,
          verify: e.target.value
        });
      }
    }
  };

  // 定时器
  verifyBtn = () => {
    this.setState({
      timeState: 1
    });
    this.state.timer = setInterval(() => {
      if (this.state.count === 1) {
        clearInterval(this.state.timer);
        this.setState({
          count: 60,
          timeState: 2
        });
      } else {
        this.setState({
          count: --this.state.count
        });
      }
    }, 1000);
  };

  //发送验证码接口
  sendModifyPassFn = e => {
    if (this.state.timeState === 1) return;
    this.verifyBtn();
    GETSERIALIZE(api.sendModifyPass)
      .then(res => {})
      .catch(err => {});
  };

  // 密码聚焦
  passwordFocus = e => {
    if (
      passwordLenRe.test(e.target.value) &&
      !excludeOther.test(e.target.value)
    ) {
      this.setState({
        pState: 2,
        err: ""
      });
    } else if (e.target.value.length !== 0) {
      this.setState({
        pState: 2,
        pBlur: false,
        err: ""
      });
    } else {
      this.setState({
        pState: 1,
        pBlur: false,
        err: ""
      });
    }
  };

  // 密码失焦
  passwordBlur = e => {
    if (
      e.target.value === this.state.affirm &&
      this.state.affirm.length !== 0
    ) {
      this.setState({
        aBlur: false
      });
    }
    this.setState({
      pState: 0,
      pBlur:
        !passwordLenRe.test(e.target.value) && e.target.value.length !== 0
          ? true
          : false
    });
  };

  // 密码
  passwordFn = e => {
    if (e.target.value.length !== 0 && !excludeOther.test(e.target.value)) {
      if (e.target.value.length >= 6 && e.target.value.length <= 20) {
        this.setState({
          pStateOne: 1
        });
      } else {
        this.setState({
          pStateOne: 0
        });
      }

      if (passwordRe.test(e.target.value)) {
        this.setState({
          pStateTwo: 1
        });
      } else {
        this.setState({
          pStateTwo: 0
        });
      }

      if (e.target.value !== this.state.username) {
        this.setState({
          pStateThree: 1
        });
      } else {
        this.setState({
          pStateThree: 0
        });
      }

      this.setState({
        pState: 2,
        password: e.target.value
      });
    } else {
      if (!e.target.value.length && !excludeOther.test(e.target.value)) {
        this.setState({
          pState: 1,
          pStateOne: 0,
          pStateTwo: 0,
          pStateThree: 0,
          password: e.target.value
        });
      }
    }
  };

  // 确认密码聚焦
  affirmFocus = e => {
    if (e.target.value === this.state.password && e.target.value.length !== 0) {
      this.setState({
        aState: 0,
        err: ""
      });
    } else if (e.target.value.length !== 0) {
      this.setState({
        aState: 2,
        aBlur: false,
        err: ""
      });
    } else {
      this.setState({
        aState: 1,
        aBlur: false,
        err: ""
      });
    }
  };

  // 确认密码失焦
  affirmBlur = e => {
    this.setState({
      aState: 0,
      aBlur:
        e.target.value !== this.state.password && e.target.value.length !== 0
          ? true
          : false
    });
  };

  // 确认密码
  affirmFn = e => {
    if (e.target.value.length !== 0 && !excludeOther.test(e.target.value)) {
      if (e.target.value === this.state.password) {
        this.setState({
          aState: 0,
          affirm: e.target.value
        });
      } else {
        this.setState({
          aState: 2,
          affirm: e.target.value
        });
      }
    } else {
      if (!e.target.value.length && !excludeOther.test(e.target.value)) {
        this.setState({
          aState: 1,
          affirm: e.target.value
        });
      }
    }
  };

  // 修改账户密码
  modifyPassBtn = e => {
    // 验证码
    if (!verifyRe.test(this.state.verify)) {
      this.setState({
        vState: 2,
        vBlur: true
      });
    }

    // 密码
    if (
      !passwordLenRe.test(this.state.password) ||
      excludeOther.test(this.state.password)
    ) {
      if (this.state.uState !== 4) {
        this.setState({
          pState: 3,
          pBlur: true
        });
      }
    }

    // 确认密码
    if (
      this.state.affirm !== this.state.password ||
      this.state.affirm.length === 0
    ) {
      this.setState({
        aState: 2,
        aBlur: true
      });
    }

    if (
      this.state.success &&
      verifyRe.test(this.state.verify) &&
      passwordLenRe.test(this.state.password) &&
      this.state.password === this.state.affirm
    ) {
      this.modifyPassFn();
    }
  };

  //修改密码接口
  modifyPassFn = () => {
    this.setState({
      success: false
    });
    var params = {
      mess_code: this.state.verify,
      password: this.state.password,
      password2: this.state.affirm
    };
    handleFetchPatch(api.modifyPass, params)
      .then(res => {
        if (res.data.code !== 2000) {
          this.setState({
            err: res.data.message,
            success: true,
            verify: ""
          });
        } else {
          this.props.args.notifyFn(1);
        }
      })
      .catch(err => {
        this.setState({
          success: true
        });
      });
  };

  render() {
    return (
      <div className="account-password-box">
        <div className="account-password">
          <div className="title">
            <span onClick={this.goBack} className="title-item1">
              安全设置
            </span>
            <span className="title-item2">/</span>
            <span className="title-item3">账号密码</span>
          </div>

          <div className="content">
            <div className="content-item">
              <div className="content-title">
                为确认是您本人操作，请完成以下验证：
              </div>
              <div className="tel">
                <div className="tel-item1">已绑定的手机</div>
                <div className="tel-item2">
                  {reReplace(this.props.location.state)}
                </div>
              </div>
              {/* 短信验证码 */}
              <div className="verify-box">
                <div className="verify">
                  <div className="verify-item1">短信验证码</div>
                  <Input
                    onChange={this.verifyFn}
                    onBlur={this.verifyBlur}
                    onFocus={this.verifyFocus}
                    value={this.state.verify}
                    placeholder="请输入验证码"
                    className={`verify-item2${
                      this.state.vBlur ? " fail-border" : ""
                    }`}
                  />
                  <div onClick={this.sendModifyPassFn} className="verify-item3">
                    {this.state.timeState
                      ? this.state.timeState === 1
                        ? this.state.count + "s后重新发送"
                        : "重新发送"
                      : "获取验证码"}
                  </div>
                </div>
                <div
                  className={`msg msg-true${
                    this.state.vState ? " show" : " hide"
                  }`}
                >
                  <Icon type="caret-left" className="msg-left" />
                  <div className="msg-right">
                    <div className="right">
                      <span className="right-item1"></span>
                      <span
                        className={`right-item2${
                          this.state.vState === 2 ? " fail-color" : ""
                        }`}
                      >
                        {this.state.vState === 1
                          ? "请输入验证码"
                          : this.state.vState === 2
                          ? "请输入6位验证码"
                          : "请输入有效的验证码"}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
              {/* 新的登录密码 */}
              <div className="password-box">
                <div className="password">
                  <div className="password-item1">新的登录密码</div>
                  <Input
                    type="password"
                    value={this.state.password}
                    onChange={this.passwordFn}
                    onBlur={this.passwordBlur}
                    onFocus={this.passwordFocus}
                    placeholder="请设置您的密码"
                    className={`password-item2${
                      this.state.pBlur ? " fail-border" : ""
                    }`}
                  />
                </div>
                <div
                  className={`msg${
                    this.state.pState
                      ? this.state.pState === 3
                        ? " msg-true show"
                        : " msg-err show"
                      : " hide"
                  }`}
                >
                  <Icon type="caret-left" className="msg-left" />
                  <div className="msg-right">
                    <div
                      className={`right${
                        this.state.pState !== 3 ? " show" : " hide"
                      }`}
                    >
                      <span
                        className={`right-item1${
                          this.state.pState === 1 ? " inline-show" : " hide"
                        }`}
                      ></span>
                      <span
                        className={`icon-box${
                          this.state.pState === 2 ? " inline-show" : " hide"
                        }`}
                      >
                        <Icon
                          className={`icon${
                            this.state.pStateOne && this.state.pState === 2
                              ? " success-color"
                              : " fail-color"
                          }`}
                          type={
                            this.state.pStateOne && this.state.pState === 2
                              ? "check-circle"
                              : "close-circle"
                          }
                        />
                      </span>
                      <span className="right-item2">长度为6-20个字符</span>
                    </div>
                    <div
                      className={`right${
                        this.state.pState !== 3 ? " show" : " hide"
                      }`}
                    >
                      <span
                        className={`right-item1${
                          this.state.pState === 1 ? " inline-show" : " hide"
                        }`}
                      ></span>
                      <span
                        className={`icon-box${
                          this.state.pState === 2 ? " inline-show" : " hide"
                        }`}
                      >
                        <Icon
                          className={`icon${
                            this.state.pStateTwo && this.state.pState === 2
                              ? " success-color"
                              : " fail-color"
                          }`}
                          type={
                            this.state.pStateTwo && this.state.pState === 2
                              ? "check-circle"
                              : "close-circle"
                          }
                        />
                      </span>
                      <span className="right-item2">
                        至少包含大小写字母、数字及特殊字符中的两种
                      </span>
                    </div>
                    <div
                      className={`right${
                        this.state.pState !== 3 ? " show" : " hide"
                      }`}
                    >
                      <span
                        className={`right-item1${
                          this.state.pState === 1 ? " inline-show" : " hide"
                        }`}
                      ></span>
                      <span
                        className={`icon-box${
                          this.state.pState === 2 ? " inline-show" : " hide"
                        }`}
                      >
                        <Icon
                          className={`icon${
                            this.state.pStateThree && this.state.pState === 2
                              ? "check-circle"
                              : "close-circle"
                          } title-icon${
                            this.state.pStateThree && this.state.pState === 2
                              ? " success-color"
                              : " fail-color"
                          }`}
                          type={
                            this.state.pStateThree && this.state.pState === 2
                              ? "check-circle"
                              : "close-circle"
                          }
                        />
                      </span>
                      <span className="right-item2">不能与用户名相同</span>
                    </div>
                    <div
                      className={`right${
                        this.state.pState === 3 ? " show" : " hide"
                      }`}
                    >
                      <span className="right-item1"></span>
                      <span
                        className={`right-item2${
                          this.state.pState === 3 ? " fail-color" : ""
                        }`}
                      >
                        {this.state.password.length !== 0
                          ? "请输入正确的密码"
                          : "请输入您的密码"}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
              {/* 确认新的登录密码 */}
              <div className="affirmpassword-box">
                <div className="affirmpassword">
                  <div className="affirmpassword-item1">确认新的登录密码</div>
                  <Input
                    type="password"
                    value={this.state.affirm}
                    onChange={this.affirmFn}
                    onBlur={this.affirmBlur}
                    onFocus={this.affirmFocus}
                    placeholder="请再次输入您的密码"
                    className={`affirmpassword-item2${
                      this.state.aBlur ? " fail-border" : ""
                    }`}
                  />
                </div>
                <div
                  className={`msg msg-true${
                    this.state.aState ? " show" : " hide"
                  }`}
                >
                  <Icon type="caret-left" className="msg-left" />
                  <div className="msg-right">
                    <div className="right">
                      <span className="right-item1"></span>
                      <span
                        className={`right-item2${
                          this.state.aState
                            ? this.state.aState !== 1
                              ? " fail-color"
                              : ""
                            : ""
                        }`}
                      >
                        {this.state.aState === 1
                          ? "请再次输入您的密码"
                          : this.state.affirm !== this.state.password &&
                            this.state.affirm.length !== 0
                          ? "两次密码输入的不一样"
                          : "请再次输入您的密码"}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
              <div className="err">{this.state.err}</div>
              <div
                onClick={this.modifyPassBtn}
                className="complete linear-gradient-btn-hover"
              >
                完成
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }
}
