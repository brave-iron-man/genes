import React, { Component } from "react";
import { history } from "../../App";
import { Input, Checkbox, message, Icon } from "antd";
import api from "../../fetch/fetch";
import "./../../utils/wxLogin.js";
import QrcodeModal from "./../common/QrcodeModal";
import { IconFontSymbol } from "./../common/IconFontComponent";
import {
  GETSERIALIZE,
  handleFetchPostJson,
  handleFetchGet
} from "../../request/request";
import redirectUrl from "./../../request/axios";
import HeaderNavBar from "@/components/common/HeaderNavBar";
import {
  eRe,
  isElevenNum,
  telRe,
  storageFn,
  storageDel
} from "../../utils/utils";
import "../../style/login";
import $ from "jquery";

let timer = null;
class Login extends Component {
  constructor(props) {
    super(props);
    this.state = {
      lState: 0,
      lCount: 60,
      loginState: 0,
      userVal: "",
      password: "",
      pVal: "",
      tel: "",
      verify: "",
      tVal: "",
      pState: 0,
      tState: 0,
      passwordV: 0,
      telV: 0,
      checked: false,
      lTimer: null,
      lStart: false,
      qrcode: false,
      qrcodeErr: false,
      visible: false,
      flag: false
    };
  }

  componentDidMount() {
    if (storageFn("userVal")) {
      this.setState({
        checked: true,
        userVal: storageFn("userVal")
      });
    } else {
      this.setState({
        checked: false
      });
    }
    this.qrcodeCreate();
    document.addEventListener("keypress", this.loginEnterKey);
    this.getSliderCode();
  }

  getSliderCode = () => {
    let btn = document.querySelector(".btn-slider-left"),
      box = document.querySelector(".box-slider-container"),
      bg = document.querySelector(".bg-slider");
    btn.onmousedown = e => {
      let downX = e.clientX;
      document.onmousemove = e => {
        let moveX = e.clientX - downX,
          value = box.offsetWidth - btn.offsetWidth;
        if (moveX > -2) {
          btn.style.left = `${moveX}px`;
          bg.style.width = `${moveX}px`;
          btn.style.borderRadius = "0px 4px 4px 0px";
          if (moveX >= value) {
            document.onmousemove = null;
            btn.style.left = `${value}px`;
            bg.style.width = `${value}px`;
            if (this.state.tel !== "" && this.state.verify !== "") {
              this.setState({
                flag: true,
                tState: 0
              });
              btn.onmousedown = null;
            } else {
              this.setState(
                {
                  tState: 1,
                  tVal: "请先输入手机号与验证码"
                },
                () => {
                  if (this.state.flag) return;
                  $(".btn-slider-left").animate({ left: "0px" });
                  $(".bg-slider").animate({ width: "0px" });
                }
              );
            }
          }
        }
      };
      document.onmouseup = () => {
        document.onmousemove = null;
        if (this.state.flag) return;
        btn.style.borderRadius = "4px";
        $(".btn-slider-left").animate({ left: "0px" });
        $(".bg-slider").animate({ width: "0px" });
      };
    };
  };

  componentWillUnmount() {
    clearInterval(timer);
    clearInterval(this.state.lTimer);
    localStorage.removeItem("wxError");
    localStorage.removeItem("wxLogin");
    document.removeEventListener("keypress", this.loginEnterKey);
  }

  loginEnterKey = e => {
    if (e.keyCode === 13) {
      this.loginFn();
    }
  };

  // 登录切换
  loginTab(index) {
    this.setState({
      lState: index
    });
  }

  //发送验证码
  getVerifyBtn = () => {
    this.setState(
      {
        flag: false
      },
      () => {
        this.getSliderCode();
        $(".btn-slider-left")[0].style.borderRadius = "4px";
        $(".btn-slider-left").animate({ left: "0px" });
        $(".bg-slider").animate({ width: "0px" });
      }
    );
    if (this.state.lCount === 60) {
      this.setState({
        loginState: 1
      });
      this.getLoginCodeFn();
      this.state.lTimer = setInterval(() => {
        if (this.state.lCount === 1) {
          clearInterval(this.state.lTimer);
          this.setState({
            lCount: 60,
            loginState: 2,
            lStart: false
          });
        } else {
          this.setState({
            lCount: --this.state.lCount
          });
        }
      }, 1000);
    }
  };

  // 登录账号不能为空字符串
  userFn = e => {
    if (!eRe.test(e.target.value)) {
      this.setState({
        userVal: e.target.value,
        passwordV: 1
      });
    }
  };

  // 账号聚焦
  userFocus = () => {
    this.setState({
      pState: 0,
      passwordV: 0
    });
  };

  //密码输入空字符串
  passwordFn = e => {
    if (!eRe.test(e.target.value)) {
      this.setState({
        password: e.target.value,
        passwordV: 1
      });
    }
  };

  //密码聚焦
  passwordrFocus = () => {
    this.setState({
      pState: 0,
      passwordV: 0
    });
  };

  // 手机
  telFn = e => {
    if (isElevenNum.test(e.target.value) || !e.target.value.length) {
      this.setState({
        tel: e.target.value
      });
    }
  };

  // 手机聚焦
  telFocus = e => {
    this.setState({
      tState: 0
    });
  };

  // 验证码
  verifyFn = e => {
    this.setState({
      verify: e.target.value
    });
  };

  // 验证码聚焦
  verifyFocus = () => {
    this.setState({
      tState: 0
    });
  };

  // 选中
  checkedFn = e => {
    this.setState({
      checked: e.target.checked
    });
  };

  // 找回密码
  goPassword = () => {
    history.push({
      pathname: "/retrievepassword",
      state: {
        login: "login"
      }
    });
  };

  //密码登录
  loginApi = () => {
    var params = {
      username: this.state.userVal,
      password: this.state.password
    };
    handleFetchPostJson(api.login, params).then(res => {
      if (res.data.code === 400) {
        this.setState({
          pState: 1,
          pVal: "用户名或密码错误"
        });
      } else {
        this.statisticsActive();
        this.spaceFn();
        if (this.state.checked) {
          storageFn("userVal", this.state.userVal);
        } else {
          storageDel("userVal");
        }
      }
    });
  };

  //验证手机唯一性
  teluniqueFn = () => {
    if (this.state.lStart || this.state.lCount !== 60) return;
    if (!telRe.test(this.state.tel)) {
      this.setState({
        tState: true,
        tVal: "请输入正确的手机号！"
      });
      return;
    }
    this.setState({
      lStart: true
    });
    GETSERIALIZE(api.telunique, this.state.tel).then(res => {
      if (res.data.code === 2000) {
        if (res.data.tel_count !== 0) {
          this.getVerifyBtn();
        } else {
          this.setState({
            tState: 1,
            lStart: false,
            tVal: "该手机未注册！"
          });
        }
      } else {
        this.setState({
          lStart: false
        });
      }
    });
  };

  // 发送验证码
  getLoginCodeFn = () => {
    GETSERIALIZE(api.getLoginCode, this.state.tel);
  };

  // 手机登录
  mcodeLoginFn = () => {
    var params = {
      telephone: this.state.tel,
      mess_code: this.state.verify
    };
    handleFetchPostJson(api.mcodeLogin, params).then(res => {
      if (res.data.code !== 2000) {
        this.setState({
          tState: 1,
          verify: "",
          tVal: "登陆失败"
        });
      } else {
        this.statisticsActive();
        this.spaceFn();
        localStorage.setItem("userName", res.data.username);
      }
    });
  };

  // 登录
  loginFn = () => {
    if (!this.state.lState) {
      // 密码登录
      if (this.state.userVal && this.state.password) {
        this.loginApi();
      } else if (!this.state.userVal && !this.state.password) {
        this.setState({
          pVal: "请输入正确的账号和密码",
          pState: 1
        });
      } else if (!this.state.userVal) {
        this.setState({
          pVal: "请输入正确的账号",
          pState: 1
        });
      } else {
        this.setState({
          pVal: "请输入正确的密码",
          pState: 1
        });
      }
    } else {
      // 短信登录
      if (!telRe.test(this.state.tel)) {
        if (this.state.tel) {
          this.setState({
            tVal: "请输入正确的手机号"
          });
        } else {
          this.setState({
            tVal: "请输入手机号"
          });
        }
        this.setState({
          tState: 1
        });
      } else if (!this.state.verify) {
        this.setState({
          tState: 1,
          tVal: "请输入验证码"
        });
      } else if (!this.state.flag) {
        this.setState({
          tVal: "请拖动滑块验证",
          tState: 1
        });
      } else {
        this.setState(
          {
            tState: 0
          },
          () => {
            this.mcodeLoginFn();
          }
        );
      }
    }
  };

  // 统计文件大小
  spaceFn = () => {
    handleFetchGet(api.used_space);
  };

  // 统计登录量
  statisticsActive = () => {
    handleFetchPostJson(api.statistics_active);
  };

  qrcodeCreate = () => {
    document.querySelector("#lwe-area-qrcode iframe") &&
      document.querySelector("#lwe-area-qrcode iframe").remove();
    new WxLogin({
      self_redirect: true,
      id: "lwe-area-qrcode",
      appid: "wxb109998a4da703ff",
      scope: "snsapi_login",
      redirect_uri: redirectUrl.loginRedirect,
      style: "black",
      href: "https://www.genescloud.cn/doc/css/wxLogin.css"
    });
  };
  qrcodeTab = () => {
    let { qrcode } = this.state;
    this.setState(
      {
        qrcode: !qrcode
      },
      () => {
        if (this.state.qrcode) {
          this.qrcodeCreate();
          this.intervalLogic();
        } else {
          clearInterval(timer);
        }
      }
    );
  };

  intervalLogic = () => {
    localStorage.removeItem("wxError");
    localStorage.removeItem("wxLogin");
    timer = setInterval(() => {
      if (localStorage.getItem("token")) {
        clearInterval(timer);
        // history.push("/");
        window.open("/home", "_self");
      } else if (localStorage.getItem("wxLogin") === "1") {
        clearInterval(timer);
        this.setState({
          visible: true
        });
      } else if (localStorage.getItem("wxLogin") === "2") {
        clearInterval(timer);
        this.setState({
          qrcodeErr: true
        });
        message.error(localStorage.getItem("wxError"));
      }
      localStorage.removeItem("wxError");
      localStorage.removeItem("wxLogin");
    }, 10);
  };

  closeModal = type => {
    localStorage.removeItem("wxError");
    localStorage.removeItem("wxLogin");
    if (type === "login") {
      this.setState({
        qrcode: false
      });
    } else if (type === "register") {
      history.push("/register");
    } else if (type === "cancel") {
      this.qrcodeCreate();
      this.intervalLogic();
    }
    this.setState({
      visible: false
    });
  };

  qrcodeReload = () => {
    this.setState({
      qrcodeErr: false
    });
    this.qrcodeCreate();
    this.intervalLogic();
  };
  render() {
    const {
      qrcode,
      visible,
      qrcodeErr,
      lState,
      pState,
      pVal,
      password,
      userVal,
      checked,
      tState,
      tVal,
      tel,
      verify,
      loginState,
      lCount,
      flag
    } = this.state;
    return (
      <div className="login">
        {/* <HeaderNavBar
          type="home"
          width={1400}
          menuVisible={false}
          background="transparent"
        /> */}
        <div className="official-accounts">
          <div className="attention">扫码关注基因云</div>
          <img
            style={{ width: 186, height: 186, marginLeft: 38 }}
            src={require("../../image/派森诺基因云公众号.jpg")}
          />
          <div className="provide">提供专业绘图知识</div>
          <div className="line"></div>
        </div>
        <div>
          <QrcodeModal visible={visible} closeModal={this.closeModal} />
          <div className="login-wx-switch" onClick={this.qrcodeTab}>
            <IconFontSymbol
              icon={qrcode ? "icon-diannao" : "icon-code1"}
              style={{
                position: "absolute",
                top: 0,
                right: 0,
                fontSize: 52
              }}
            />
            <div className="triangle">
              <div className="b"></div>
            </div>
          </div>
          <div className={`login-wx-entry ${qrcode ? "" : " hide"}`}>
            <div className="lw-entry-title">请使用微信扫描二维码登录</div>
            <div className="lw-entry-area">
              <div
                id="lwe-area-qrcode"
                className={`${qrcodeErr ? " hide" : ""}`}
              ></div>
              <div
                className={`lwe-area-error ${qrcodeErr ? "" : " hide"}`}
                onClick={this.qrcodeReload}
              >
                <img
                  src={require("./../../image/qrcode.png")}
                  className="lwea-error-img"
                />
                <div className="lwea-error-mask">
                  <span className="lweae-mask-fail">登录失败</span>
                  <div className="lweae-mask-btn">刷新一下</div>
                </div>
              </div>
            </div>
            <div className="lw-entry-recommend">
              <div className="lwe-recommend-left"></div>
              <div className="lwe-recommend-center">
                <span className="lwer-center-snow">*</span>
                使用Google Chrome浏览器，体验更佳
              </div>
              <div className="lwe-recommend-right"></div>
            </div>
          </div>
          <div className={`login-wrap ${qrcode ? " hide" : ""}`}>
            <div className="title title-margin">
              <div
                onClick={() => this.loginTab(0)}
                className={`title-item1${!lState ? " active" : ""}`}
              >
                密码登录
              </div>
              <div
                className={`title-item2${lState ? " active" : ""}`}
                onClick={() => this.loginTab(1)}
              >
                短信登录
              </div>
            </div>
            {/* 密码登录 */}
            <div
              className={`passwrod-box${
                !lState ? " show" + (pState ? "" : " passwrod-margin") : " hide"
              }`}
            >
              <div className={`login-error${pState ? " show" : " hide"}`}>
                <img
                  src={require("../../image/caveat.png")}
                  alt=""
                  className="login-error-item1"
                />
                <span className="login-error-item2">{pVal}</span>
              </div>
              <Input
                value={userVal}
                placeholder="手机号/邮箱/用户名"
                onFocus={this.userFocus}
                onChange={this.userFn}
                className="user"
              />
              <Input.Password
                password="true"
                type="password"
                value={password}
                onFocus={this.passwordrFocus}
                onChange={this.passwordFn}
                className="password"
                placeholder="密码"
              />
              <div className="check">
                <Checkbox
                  onChange={this.checkedFn}
                  value={checked}
                  checked={checked}
                  className="check-item1"
                >
                  <span>记住登录名</span>
                </Checkbox>
                <span onClick={this.goPassword} className="check-item2">
                  忘记密码？
                </span>
              </div>
            </div>
            {/* 短信登录 */}
            <div
              className={`note-box${
                lState ? " show" + (tState ? "" : " note-margin") : " hide"
              }`}
            >
              <div className={`login-error${tState ? " show" : " hide"}`}>
                <img
                  src={require("../../image/caveat.png")}
                  alt=""
                  className="login-error-item1"
                />
                <span className="login-error-item2">{tVal}</span>
              </div>
              <Input
                value={tel}
                placeholder="手机号"
                onChange={this.telFn}
                onFocus={this.telFocus}
                className="tel"
              />
              <div className="l-tel-error error-font error-height"></div>
              <div className="verify">
                <Input
                  value={verify}
                  placeholder="验证码"
                  onChange={this.verifyFn}
                  onFocus={this.verifyFocus}
                  className="verify-in"
                />
                <div className="verify-btn " onClick={this.teluniqueFn}>
                  {loginState
                    ? loginState === 1
                      ? lCount + "秒后重新发送"
                      : "重新发送"
                    : "获取验证码"}
                </div>
              </div>

              <div className="box-slider-container">
                <div className="btn-slider-left">
                  {flag ? (
                    <span>
                      <Icon
                        type="check-circle"
                        theme="filled"
                        style={{ color: "#53a9ff", fontSize: "20px" }}
                      />
                    </span>
                  ) : (
                    <span>
                      <IconFontSymbol
                        icon="icon-drag"
                        style={{
                          fontSize: 25
                        }}
                      />
                    </span>
                  )}
                </div>
                {flag ? (
                  <p
                    className="text-other"
                    style={{ color: "#ffffff", userSelect: "none" }}
                  >
                    验证成功
                  </p>
                ) : (
                  <p className="text-slider">请按住滑块，滑动到最右侧</p>
                )}

                <div className="bg-slider"></div>
              </div>
            </div>
            <div
              onClick={this.loginFn}
              className="button linear-gradient-btn-hover"
            >
              登录
            </div>
            <div className="recommend">
              <div className="recommend-left"></div>
              <div className="recommend-center">
                <span className="recommend-center-snow">*</span>
                使用Google Chrome浏览器，体验更佳
              </div>
              <div className="recommend-right"></div>
            </div>
          </div>
        </div>
      </div>
    );
  }
}

export default Login;
