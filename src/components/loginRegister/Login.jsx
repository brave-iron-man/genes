import React, { Component } from "react";
import { history } from "../../App";
import { Input, Checkbox } from "antd";
import api from "../../fetch/fetch";
import {
  GETSERIALIZE,
  handleFetchPostJson,
  handleFetchGet
} from "../../request/request";
import {
  eRe,
  isElevenNum,
  telRe,
  storageFn,
  storageDel
} from "../../utils/utils";
import "../../style/login";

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
      lStart: false
    };
  }

  componentDidMount() {
    //判断有木有记录登录名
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
    storageDel("token");
    // let that = this;
    // document.body.addEventListener("keyup", function(e) {
    //   if (e.keyCode == "13") {
    //     that.loginFn();
    //   }
    // });
  }

  componentWillUnmount() {
    clearInterval(this.state.lTimer);
  }

  // 登录切换
  loginTab(index) {
    this.setState({
      lState: index
    });
  }

  //发送验证码
  getVerifyBtn = () => {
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
  userFocus = e => {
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
  verifyFocus = e => {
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
    handleFetchPostJson(api.login, params)
      .then(res => {
        if (res.data.code === 400) {
          this.setState({
            pState: 1,
            pVal: "用户名或密码错误"
          });
        } else {
          this.statisticsActive();
          localStorage.setItem("userName", res.data.username);
          this.spaceFn();
          if (this.state.checked) {
            storageFn("userVal", this.state.userVal);
          } else {
            storageDel("userVal");
          }
        }
      })
      .catch(err => {});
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
    GETSERIALIZE(api.telunique, this.state.tel)
      .then(res => {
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
      })
      .catch(err => {});
  };

  // 发送验证码
  getLoginCodeFn = () => {
    GETSERIALIZE(api.getLoginCode, this.state.tel)
      .then(res => {})
      .catch(err => {});
  };

  // 手机登录
  mcodeLoginFn = () => {
    var params = {
      telephone: this.state.tel,
      mess_code: this.state.verify
    };
    handleFetchPostJson(api.mcodeLogin, params)
      .then(res => {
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
      })
      .catch(err => {});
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
    handleFetchGet("user/used_space/")
      .then(res => {})
      .catch(err => {});
  };

  // 统计登录量
  statisticsActive = () => {
    handleFetchPostJson(api.statistics_active)
      .then(res => {})
      .catch(err => {});
  };
  render() {
    return (
      <div className="login">
        <div className="login-wrap">
          <div className="title title-margin">
            <div
              onClick={() => this.loginTab(0)}
              className={`title-item1${!this.state.lState ? " active" : ""}`}
            >
              密码登录
            </div>
            <div
              onClick={() => this.loginTab(1)}
              className={`title-item2${this.state.lState ? " active" : ""}`}
            >
              短信登录
            </div>
          </div>
          {/* 密码登录 */}
          <div
            className={`passwrod-box${
              !this.state.lState
                ? " show" + (this.state.pState ? "" : " passwrod-margin")
                : " hide"
            }`}
          >
            <div
              className={`login-error${this.state.pState ? " show" : " hide"}`}
            >
              <img
                src={require("../../image/caveat.png")}
                alt=""
                className="login-error-item1"
              />
              <span className="login-error-item2">{this.state.pVal}</span>
            </div>
            <Input
              value={this.state.userVal}
              placeholder="手机号/邮箱/用户名"
              onFocus={this.userFocus}
              onChange={this.userFn}
              className="user"
            />
            <Input
              type="password"
              value={this.state.password}
              onFocus={this.passwordrFocus}
              onChange={this.passwordFn}
              className="password"
              placeholder="密码"
            />
            <div className="check">
              <Checkbox
                onChange={this.checkedFn}
                value={this.state.checked}
                checked={this.state.checked}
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
              this.state.lState
                ? " show" + (this.state.tState ? "" : " note-margin")
                : " hide"
            }`}
          >
            <div
              className={`login-error${this.state.tState ? " show" : " hide"}`}
            >
              <img
                src={require("../../image/caveat.png")}
                alt=""
                className="login-error-item1"
              />
              <span className="login-error-item2">{this.state.tVal}</span>
            </div>
            <Input
              value={this.state.tel}
              placeholder="手机号"
              onChange={this.telFn}
              onFocus={this.telFocus}
              className="tel"
            />
            <div className="l-tel-error error-font error-height"></div>
            <div className="verify">
              <Input
                value={this.state.verify}
                placeholder="验证码"
                onChange={this.verifyFn}
                onFocus={this.verifyFocus}
                className="verify-in"
              />
              <div
                className="verify-btn linear-gradient-btn-hover"
                onClick={this.teluniqueFn}
              >
                {this.state.loginState
                  ? this.state.loginState === 1
                    ? this.state.lCount + "秒后重新发送"
                    : "重新发送"
                  : "获取验证码"}
              </div>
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
    );
  }
}

export default Login;
