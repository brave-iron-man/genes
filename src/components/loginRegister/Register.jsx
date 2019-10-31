import React, { Component } from "react";
import { Input, Checkbox, Icon } from "antd";
import {
  storageDel,
  reReplace,
  uuid,
  reD,
  telRe,
  isElevenNum,
  verifyRe,
  isSixVerify,
  userLenRe,
  userRe,
  passwordRe,
  passwordLenRe,
  excludeOther
} from "../../utils/utils";
import $ from "jquery";
import { GETSERIALIZE, handleFetchPostJson } from "../../request/request";
import api from "../../fetch/fetch";
import "../../style/registerRetrieve";

class Register extends Component {
  constructor(props) {
    super(props);
    this.state = {
      tel: "",
      verify: "",
      vCount: 60,
      username: "",
      password: "",
      affirmpass: "",
      checkVal: false,
      tState: 0,
      tBlur: false,
      vState: 0,
      vBlur: false,
      uState: 0,
      uStateOne: 0,
      uStateTwo: 0,
      uStateThree: 0,
      uBlur: false,
      pState: 0,
      pStateOne: 0,
      pStateTwo: 0,
      pStateThree: 0,
      pBlur: false,
      aState: 0,
      aBlur: false,
      checkState: 0,
      sState: 0,
      timeState: 0,
      vTimer: null,
      failVal: "",
      rStart: false
    };
  }

  componentDidMount() {
    storageDel("token");
    $("body").append(
      "<script src=https://pv.sohu.com/cityjson?ie=utf-8></script>"
    );
  }

  componentWillUnmount() {
    clearInterval(this.state.vTimer);
  }

  //手机号聚焦
  telFocus = e => {
    if (telRe.test(e.target.value)) {
      this.setState({
        tState: 0
      });
    } else if (isElevenNum.test(e.target.value)) {
      this.setState({
        tState: 2,
        tBlur: false
      });
    } else {
      this.setState({
        tState: 1,
        tBlur: false
      });
    }
  };

  // 手机号失焦
  telBlur = e => {
    this.setState({
      tState: 0,
      tBlur:
        !telRe.test(e.target.value) && isElevenNum.test(e.target.value)
          ? true
          : false
    });
  };

  // 判断手机的正确性
  telFn = e => {
    if (isElevenNum.test(e.target.value)) {
      if (telRe.test(e.target.value)) {
        this.setState({
          tState: 0,
          tel: e.target.value
        });
      } else {
        this.setState({
          tState: 2,
          tel: e.target.value
        });
      }
    } else {
      if (!e.target.value.length) {
        this.setState({
          tState: 1,
          tel: e.target.value
        });
      }
    }
  };

  // 发送验证码
  verifyBtn = () => {
    if (this.state.vCount === 60) {
      this.setState({
        timeState: 1
      });
      this.state.vTimer = setInterval(() => {
        if (this.state.vCount === 1) {
          clearInterval(this.state.vTimer);
          this.setState({
            vCount: 60,
            timeState: 2,
            rStart: false
          });
        } else {
          this.setState({
            vCount: --this.state.vCount
          });
        }
      }, 1000);
    }
  };

  //验证手机唯一性
  teluniqueFn = () => {
    if (!telRe.test(this.state.tel)) {
      this.setState({
        tBlur: true,
        tState: 2
      });
      return;
    }
    if (this.state.rStart || this.state.vCount !== 60) return;

    this.setState({
      rStart: true
    });
    GETSERIALIZE(api.telunique, this.state.tel)
      .then(res => {
        if (res.data.code === 2000) {
          if (res.data.tel_count !== 0) {
            this.setState({
              tState: 3,
              rStart: false
            });
          } else {
            this.verifyBtn();
            this.messCodeFn();
          }
        } else {
          this.setState({
            rStart: false
          });
        }
      })
      .catch(err => {});
  };

  // 发送验证码接口
  messCodeFn = () => {
    GETSERIALIZE(api.messCode, this.state.tel)
      .then(res => {})
      .catch(err => {});
  };

  // 判断用户名的唯一性
  useruniqueFn = () => {
    GETSERIALIZE(api.userunique, this.state.username)
      .then(res => {
        if (res.data.user_count !== 0) {
          this.setState({
            uState: 4
          });
        }
      })
      .catch(err => {});
  };

  // 验证码聚焦
  verifyFocus = e => {
    if (verifyRe.test(e.target.value)) {
      this.setState({
        vState: 0
      });
    } else if (e.target.value.length !== 0) {
      this.setState({
        vState: 2,
        vBlur: false
      });
    } else {
      this.setState({
        vState: 1,
        vBlur: false
      });
    }
  };

  // 验证码失焦
  verifyBlur = e => {
    this.setState({
      vState: 0,
      vBlur:
        !verifyRe.test(e.target.value) && e.target.value.length !== 0
          ? true
          : false
    });
  };

  // 验证码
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

  //用户聚焦
  userFocus = e => {
    if (userLenRe.test(e.target.value) && !reD.test(e.target.value)) {
      this.setState({
        uState: this.state.uState !== 4 ? 2 : 4
      });
    } else if (e.target.value.length !== 0) {
      this.setState({
        uState: 2,
        uBlur: false
      });
    } else {
      this.setState({
        uState: 1,
        uBlur: false
      });
    }
  };

  // 用户失焦
  userBlur = e => {
    if (this.state.uState !== 4) {
      this.setState({
        uState: 0,
        uBlur:
          !(userLenRe.test(e.target.value) && !reD.test(e.target.value)) &&
          e.target.value.length !== 0
            ? true
            : false
      });
    }
  };

  // 用户
  userFn = e => {
    if (userRe.test(e.target.value) && e.target.value.length !== 0) {
      if (e.target.value.length >= 6 && e.target.value.length <= 32) {
        this.setState({
          uStateOne: 1
        });
      } else {
        this.setState({
          uStateOne: 0
        });
      }

      if (!reD.test(e.target.value)) {
        this.setState({
          uStateTwo: 1
        });
      } else {
        this.setState({
          uStateTwo: 0
        });
      }

      if (userRe.test(e.target.value)) {
        this.setState({
          uStateThree: 1
        });
      } else {
        this.setState({
          uStateThree: 0
        });
      }

      this.setState(
        {
          uState: 2,
          username: e.target.value
        },
        () => {
          if (
            userLenRe.test(this.state.username) &&
            !reD.test(this.state.username)
          ) {
            this.useruniqueFn();
          }
        }
      );
    } else {
      if (!e.target.value.length) {
        this.setState({
          uState: 1,
          uStateOne: 0,
          uStateTwo: 0,
          uStateThree: 0,
          username: e.target.value
        });
      }
    }
  };

  // 密码聚焦
  passwordFocus = e => {
    if (
      passwordLenRe.test(e.target.value) &&
      !excludeOther.test(e.target.value)
    ) {
      this.setState({
        pState: 2
      });
    } else if (e.target.value.length !== 0) {
      this.setState({
        pState: 2,
        pBlur: false
      });
    } else {
      this.setState({
        pState: 1,
        pBlur: false
      });
    }
  };

  // 密码失焦
  passwordBlur = e => {
    if (
      e.target.value === this.state.affirmpass &&
      this.state.affirmpass.length !== 0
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
    if (!excludeOther.test(e.target.value) && e.target.value.length !== 0) {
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
        aState: 0
      });
    } else if (e.target.value.length !== 0) {
      this.setState({
        aState: 2,
        aBlur: false
      });
    } else {
      this.setState({
        aState: 1,
        aBlur: false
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
          affirmpass: e.target.value
        });
      } else {
        this.setState({
          aState: 2,
          affirmpass: e.target.value
        });
      }
    } else {
      if (!e.target.value.length && !excludeOther.test(e.target.value)) {
        this.setState({
          aState: 1,
          affirmpass: e.target.value
        });
      }
    }
  };

  // check框
  checkFn = e => {
    if (e.target.checked) {
      this.setState({
        checkState: 0
      });
    } else {
      this.setState({
        checkState: 1
      });
    }
    this.setState({
      checkVal: e.target.checked
    });
  };

  // 注册接口
  registerApi = () => {
    var params = {
      telephone: this.state.tel,
      mess_code: this.state.verify,
      username: this.state.username,
      password: this.state.password,
      password2: this.state.affirmpass,
      agree_deal: this.state.checkVal,
      register_ip: returnCitySN.cip,
      user_uuid: uuid()
    };
    handleFetchPostJson(api.register, params)
      .then(res => {
        if (res.data.code !== 2000) {
          this.setState({
            verify: "",
            sState: 1,
            failVal: res.data.message
          });
        } else {
          this.props.data(this.state.username, reReplace(this.state.tel));
        }
      })
      .catch(err => {});
  };

  // 注册
  registerFn = () => {
    // 手机
    if (!telRe.test(this.state.tel)) {
      this.setState({
        tState: 2,
        tBlur: true
      });
    }
    // 验证码
    if (!verifyRe.test(this.state.verify)) {
      this.setState({
        vState: 2,
        vBlur: true
      });
    }

    // 用户名
    if (!userLenRe.test(this.state.username) || reD.test(this.state.username)) {
      this.setState({
        uState: 3,
        uBlur: true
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
      this.state.affirmpass !== this.state.password ||
      this.state.affirmpass.length === 0
    ) {
      this.setState({
        aState: 2,
        aBlur: true
      });
    }

    // check框
    if (!this.state.checkVal) {
      this.setState({
        checkState: 1
      });
    }
    if (
      telRe.test(this.state.tel) &&
      this.state.tState !== 3 &&
      verifyRe.test(this.state.verify) &&
      userLenRe.test(this.state.username) &&
      !reD.test(this.state.username) &&
      this.state.uState !== 4 &&
      passwordLenRe.test(this.state.password) &&
      !excludeOther.test(this.state.password) &&
      this.state.affirmpass === this.state.password &&
      this.state.affirmpass.length !== 0 &&
      this.state.checkVal
    ) {
      this.setState({
        sState: 0
      });

      this.registerApi();
    }
  };

  render() {
    return (
      <div className="register-box register-retrieve">
        <div className="form-wrap">
          <div className="form-box">
            <div className="title">欢迎注册基因云</div>
            <div className="tel-box">
              <Input
                value={this.state.tel}
                onChange={this.telFn}
                onFocus={this.telFocus}
                onBlur={this.telBlur}
                placeholder="请输入手机号码"
                className={`tel${this.state.tBlur ? " fail-border" : ""}`}
              />
              <div
                className={`r-error r-error-empty${
                  this.state.tState ? " show" : " hide"
                }`}
              >
                <Icon type="caret-left" className="r-error-row" />
                <div className="r-error-txt">
                  <div className="empty">
                    <span className="dot empty-item1"></span>
                    <span
                      className={`empty-item2${
                        this.state.tState === 2 || this.state.tState === 3
                          ? " fail-color"
                          : ""
                      }`}
                    >
                      {this.state.tState === 1
                        ? "请输入手机号"
                        : this.state.tState === 2
                        ? "请输入正确的手机号"
                        : "该手机号已被注册"}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="verify-box">
              <div className="verify-flex">
                <Input
                  value={this.state.verify}
                  placeholder="请输入验证码"
                  onChange={this.verifyFn}
                  onBlur={this.verifyBlur}
                  onFocus={this.verifyFocus}
                  className={`verify${this.state.vBlur ? " fail-border" : ""}`}
                />
                <div
                  className="verify-btn linear-gradient-btn-hover"
                  onClick={this.teluniqueFn}
                >
                  {this.state.timeState
                    ? this.state.timeState === 1
                      ? this.state.vCount + "s后重新发送"
                      : "重新发送"
                    : "获取验证码"}
                </div>
              </div>
              <div
                className={`r-error r-error-empty${
                  this.state.vState ? " show" : " hide"
                }`}
              >
                <Icon type="caret-left" className="r-error-row" />
                <div className="r-error-txt">
                  <div className="empty">
                    <span className="dot empty-item1"></span>
                    <span
                      className={`empty-item2${
                        this.state.vState === 2 || this.state.vState === 3
                          ? " fail-color"
                          : ""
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

            <div className="username-box">
              <Input
                placeholder="请设置您的用户名"
                value={this.state.username}
                onChange={this.userFn}
                onBlur={this.userBlur}
                onFocus={this.userFocus}
                className={`username ${this.state.uBlur ? " fail-border" : ""}`}
              />
              <div
                className={`r-error${
                  this.state.uState
                    ? this.state.uState === 3 || this.state.uState === 4
                      ? " r-error-empty show"
                      : " r-error-nonempty show"
                    : " hide"
                }`}
              >
                <Icon type="caret-left" className="r-error-row" />
                <div className="r-error-txt">
                  <div
                    className={
                      this.state.uState !== 3 && this.state.uState !== 4
                        ? "show"
                        : "hide"
                    }
                  >
                    <span
                      className={`dot${
                        this.state.uState === 1 ? " inline-show" : " hide"
                      }`}
                    ></span>
                    <span
                      className={`${
                        this.state.uState === 2 ? " inline-show" : " hide"
                      }`}
                    >
                      <Icon
                        type={`${
                          this.state.uStateOne && this.state.uState === 2
                            ? "check-circle"
                            : "close-circle"
                        }`}
                        className={`title-icon${
                          this.state.uStateOne && this.state.uState === 2
                            ? " success-color"
                            : " fail-color"
                        }`}
                      />
                    </span>
                    <span>长度为6-32个字符</span>
                  </div>
                  <div
                    className={
                      this.state.uState !== 3 && this.state.uState !== 4
                        ? "show"
                        : "hide"
                    }
                  >
                    <span
                      className={`dot${
                        this.state.uState === 1 ? " inline-show" : " hide"
                      }`}
                    ></span>
                    <span
                      className={`${
                        this.state.uState === 2 ? " inline-show" : " hide"
                      }`}
                    >
                      <Icon
                        type={`${
                          this.state.uStateTwo && this.state.uState === 2
                            ? "check-circle"
                            : "close-circle"
                        }`}
                        className={`title-icon${
                          this.state.uStateTwo && this.state.uState === 2
                            ? " success-color"
                            : " fail-color"
                        }`}
                      />
                    </span>
                    <span>不能为纯数字</span>
                  </div>
                  <div className={this.state.uState === 1 ? "show" : "hide"}>
                    <span className="dot"></span>
                    <span>用户名不可更改</span>
                  </div>
                  <div
                    className={
                      this.state.uState !== 3 && this.state.uState !== 4
                        ? "show"
                        : "hide"
                    }
                  >
                    <span
                      className={`dot${
                        this.state.uState === 1 ? " inline-show" : " hide"
                      }`}
                    ></span>
                    <span
                      className={`${
                        this.state.uState === 2 ? " inline-show" : " hide"
                      }`}
                    >
                      <Icon
                        type={`${
                          this.state.uStateThree && this.state.uState === 2
                            ? "check-circle"
                            : "close-circle"
                        }`}
                        className={`title-icon${
                          this.state.uStateThree && this.state.uState === 2
                            ? " success-color"
                            : " fail-color"
                        }`}
                      />
                    </span>
                    <span>仅支持中英文、数字和下划线</span>
                  </div>
                  <div
                    className={`empty${
                      this.state.uState === 3 || this.state.uState === 4
                        ? " show "
                        : " hide"
                    }`}
                  >
                    <span className="dot empty-item1"></span>
                    <span
                      className={`empty-item2${
                        this.state.uState === 3 || this.state.uState === 4
                          ? " fail-color"
                          : ""
                      }`}
                    >
                      {this.state.uState === 4
                        ? "该用户名已被注册"
                        : this.state.username.length !== 0
                        ? "请输入正确的用户名"
                        : "请设置您的用户名"}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="password-box">
              <Input
                type="password"
                value={this.state.password}
                onChange={this.passwordFn}
                onBlur={this.passwordBlur}
                onFocus={this.passwordFocus}
                placeholder="请输入您的密码"
                className={`password${this.state.pBlur ? " fail-border" : ""}`}
              />
              <div
                className={`r-error ${
                  this.state.pState
                    ? this.state.pState === 3
                      ? " r-error-empty show"
                      : " r-error-nonempty show"
                    : " hide"
                }`}
              >
                <Icon type="caret-left" className="r-error-row" />
                <div className="r-error-txt">
                  <div className={this.state.pState !== 3 ? "show" : "hide"}>
                    <span
                      className={`dot${
                        this.state.pState === 1 ? " inline-show" : " hide"
                      }`}
                    ></span>
                    <span
                      className={`${
                        this.state.pState === 2 ? " inline-show" : " hide"
                      }`}
                    >
                      <Icon
                        type={`${
                          this.state.pStateOne && this.state.pState === 2
                            ? "check-circle"
                            : "close-circle"
                        }`}
                        className={`title-icon${
                          this.state.pStateOne && this.state.pState === 2
                            ? " success-color"
                            : " fail-color"
                        }`}
                      />
                    </span>
                    <span>长度为6-20个字符</span>
                  </div>
                  <div className={this.state.pState !== 3 ? "show" : "hide"}>
                    <span
                      className={`dot${
                        this.state.pState === 1 ? " inline-show" : " hide"
                      }`}
                    ></span>
                    <span
                      className={`${
                        this.state.pState === 2 ? " inline-show" : " hide"
                      }`}
                    >
                      <Icon
                        type={`${
                          this.state.pStateTwo && this.state.pState === 2
                            ? "check-circle"
                            : "close-circle"
                        }`}
                        className={`title-icon${
                          this.state.pStateTwo && this.state.pState === 2
                            ? " success-color"
                            : " fail-color"
                        }`}
                      />
                    </span>
                    <span>至少包含大小写字母、数字及特殊字符中的两种</span>
                  </div>
                  <div className={this.state.pState !== 3 ? "show" : "hide"}>
                    <span
                      className={`dot${
                        this.state.pState === 1 ? " inline-show" : " hide"
                      }`}
                    ></span>
                    <span
                      className={`${
                        this.state.pState === 2 ? " inline-show" : " hide"
                      }`}
                    >
                      <Icon
                        type={`${
                          this.state.pStateThree && this.state.pState === 2
                            ? "check-circle"
                            : "close-circle"
                        }`}
                        className={`title-icon${
                          this.state.pStateThree && this.state.pState === 2
                            ? " success-color"
                            : " fail-color"
                        }`}
                      />
                    </span>
                    <span>不能与用户名相同</span>
                  </div>
                  <div
                    className={`empty${
                      this.state.pState === 3 ? " show" : " hide"
                    }`}
                  >
                    <span className="dot empty-item1"></span>
                    <span
                      className={`empty-item2${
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

            <div className="password-box">
              <Input
                type="password"
                value={this.state.affirmpass}
                onChange={this.affirmFn}
                onFocus={this.affirmFocus}
                onBlur={this.affirmBlur}
                placeholder="请再次输入您的密码"
                className={`password${this.state.aBlur ? " fail-border" : ""}`}
              />
              <div
                className={`r-error r-error-empty${
                  this.state.aState ? " show" : " hide"
                }`}
              >
                <Icon type="caret-left" className="r-error-row" />
                <div className="r-error-txt">
                  <div className="empty">
                    <span className="dot empty-item1"></span>
                    <span
                      className={`empty-item2${
                        this.state.aState
                          ? this.state.aState !== 1
                            ? " fail-color"
                            : ""
                          : ""
                      }`}
                    >
                      {this.state.aState === 1
                        ? "请再次输入您的密码"
                        : this.state.affirmpass !== this.state.password &&
                          this.state.affirmpass.length !== 0
                        ? "两次密码输入的不一样"
                        : "请再次输入您的密码"}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* <div className="email-box">
                            <Input placeholder="请输入您的邮箱" className="email" />
                            <div className="r-error">
                                <Icon type="caret-left" className="r-error-row" />
                                <div className="r-error-txt">
                                    <div className="empty">
                                        <span className="dot empty-item1"></span>
                                        <span className="empty-item2">请输入您的邮箱</span>
                                    </div>
                                </div>
                            </div>
                        </div> */}

            <div className="protocol-box">
              <Checkbox onChange={this.checkFn} className="protocol">
                <span className="protocol-item1">《基因云用户协议》</span>|
                <span className="protocol-item2">《隐私政策声明》</span>
              </Checkbox>
              <div
                className={`r-error r-error-empty${
                  this.state.checkState ? " show" : " hide"
                }`}
              >
                <Icon type="caret-left" className="r-error-row" />
                <div className="r-error-txt">
                  <div className="empty">
                    <span className="dot empty-item1"></span>
                    <span className="empty-item2 fail-color">
                      请勾选同意协议
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="register-btn linear-gradient-btn-hover">
              <div className="register-btn-item" onClick={this.registerFn}>
                注册
              </div>
              <div
                className={`r-error r-error-empty${
                  this.state.sState ? " show" : " hide"
                }`}
              >
                <Icon type="caret-left" className="r-error-row" />
                <div className="r-error-txt">
                  <div className="empty">
                    <span className="dot empty-item1"></span>
                    <span className="empty-item2 fail-color">
                      {this.state.failVal}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }
}

export default Register;
