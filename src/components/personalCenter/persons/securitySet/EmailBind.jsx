/*
 * @Author: wangyao
 * @Date: 2019-08-02 15:49:15
 * @Last Modified by: wangyao
 * @Last Modified time: 2019-10-31 20:15:35
 */
import React, { Component } from "react";
import { history } from "../../../../App";
import { Input } from "antd";
import api from "../../../../fetch/fetch";
import { noNumRe, eRe, emailRe, reReplace, reD } from "../../../../utils/utils";
import {
  handleFetchPatch,
  handleFetchPostJson,
  GETSERIALIZE
} from "../../../../request/request";
import "../../../../style/emailBind";

export default class EmailBind extends Component {
  constructor(props) {
    super(props);
    this.state = {
      verify: "", //验证码
      email: "", //邮箱
      emailVerify: "", //邮箱验证码
      err: "", //错误提示,
      emailErr: "", //邮箱错误
      emailVerifyErr: "", //邮箱验证码错误
      resErr: "", //修改邮箱失败提示
      vState: 0, //正确验证码状态0、1：验证身份，2：绑定邮箱，3：完成
      tState: 0, //发送验证码文案状态0：发送验证，1：60s后重新发送，2：重新发送
      eState: 0, //邮箱状态码0：fail，1：success
      evState: 0, //邮箱验证码状态0：错误，1：正确
      count: 60, //短信时间
      timer: null, //定时器
      confirmCode: false //防止重复点击下一步校验码false：可以点击，true：阻止点击
    };
  }

  componentWillUnmount() {
    clearInterval(this.state.timer);
  }

  //回到安全设置
  goBack = e => {
    history.goBack();
  };

  // 手机验证码
  verifyFn = e => {
    if (e.target.value.length <= 6 && reD.test(e.target.value)) {
      this.setState({
        verify: e.target.value
      });
    }
    if (noNumRe.test(e.target.value)) {
      this.setState({
        vState: 0
      });
    } else {
      this.setState({
        vState: 1
      });
    }
  };

  //手机验证码聚焦
  verifyFocus = e => {
    this.setState({
      err: ""
    });
  };

  // 手机验证码失焦
  verifyBlur = e => {
    if (noNumRe.test(e.target.value)) {
      this.setState({
        err: "请输入正确的验证码"
      });
    } else {
      this.setState({
        err: ""
      });
    }
  };

  // 手机定时器
  verifyBtn = () => {
    this.setState({
      tState: 1
    });
    this.state.timer = setInterval(() => {
      if (this.state.count === 1) {
        if (this.state.vState === 3) {
          this.goBack();
        } else {
          this.setState({
            count: 60,
            tState: 2
          });
        }
        clearInterval(this.state.timer);
      } else {
        this.setState({
          count: --this.state.count
        });
      }
    }, 1000);
  };

  // 发送手机验证码
  msgVerify = () => {
    if (this.state.tState === 1) return;
    this.verifyBtn();
    GETSERIALIZE(api.sendConfirmMcode)
      .then(res => {})
      .catch(err => {});
  };

  // 下一步
  nextFn = () => {
    if (!this.state.vState) {
      this.setState({
        err: "请输入正确的验证码"
      });
    } else {
      this.confirmMessCodeFn();
    }
  };
  // 校验手机验证码
  confirmMessCodeFn = () => {
    if (this.state.confirmCode) return;
    this.setState({
      confirmCode: true
    });

    var params = {
      mess_code: this.state.verify
    };

    handleFetchPostJson(api.confirmMessCode, params)
      .then(res => {
        if (res.data.code !== 2000) {
          this.setState({
            err: res.data.message,
            verify: "",
            vState: 0,
            confirmCode: false
          });
        } else {
          this.setState({
            vState: 2,
            confirmCode: false,
            tState: 0,
            count: 60
          });
          clearInterval(this.state.timer);
        }
      })
      .catch(err => {
        // this.setState({
        //   confirmCode: false
        // });
      });
  };

  // 邮箱聚焦
  emailFocus = e => {
    this.setState({
      emailErr: "",
      resErr: ""
    });
  };

  // 邮箱失焦
  emailBlur = e => {
    if (emailRe.test(e.target.value)) {
      this.setState({
        emailErr: ""
      });
    } else {
      this.setState({
        emailErr: "请输入正确的邮箱"
      });
    }
  };

  // 邮箱
  emailFn = e => {
    this.setState({
      email: e.target.value
    });
    if (emailRe.test(e.target.value)) {
      this.setState({
        eState: 1
      });
    } else {
      this.setState({
        eState: 0
      });
    }
  };

  // 邮箱验证码聚焦
  emailVerifyFocus = e => {
    this.setState({
      emailVerifyErr: "",
      resErr: ""
    });
  };

  // 邮箱验证码失焦
  emailVerifyBlur = e => {
    if (noNumRe.test(e.target.value)) {
      this.setState({
        emailVerifyErr: "请输入正确的验证码"
      });
    } else {
      this.setState({
        emailVerifyErr: ""
      });
    }
  };

  // 邮箱验证码
  emailVerifyFn = e => {
    if (e.target.value.length <= 6 && !eRe.test(e.target.value)) {
      this.setState({
        emailVerify: e.target.value
      });
    }
    if (noNumRe.test(e.target.value)) {
      this.setState({
        evState: 0
      });
    } else {
      this.setState({
        evState: 1
      });
    }
  };

  // 获取邮箱验证码
  emailVerifyBtn = e => {
    if (!this.state.eState || this.state.tState === 1) return;
    this.verifyBtn();
    GETSERIALIZE(api.sendConfirmEmail, this.state.email)
      .then(res => {})
      .catch(err => {});
  };

  //验证邮箱验证码并更新邮箱
  modifyEmailFn = e => {
    if (!this.state.eState) {
      this.setState({
        emailErr: "请输入正确的邮箱",
        resErr: ""
      });
    } else if (!this.state.evState) {
      this.setState({
        emailVerifyErr: "请输入正确的验证码",
        resErr: ""
      });
    } else {
      this.modifyEmailApi();
    }
  };

  //修改邮箱接口
  modifyEmailApi = () => {
    var params = {
      email: this.state.email,
      email_code: this.state.emailVerify
    };
    handleFetchPatch(api.modifyEmail, params)
      .then(res => {
        if (res.data && res.data.code !== 2000) {
          this.setState({
            resErr: res.data.message,
            emailVerify: "",
            evState: 0
          });
        } else {
          clearInterval(this.state.timer);
          this.setState(
            {
              vState: 3,
              count: 3
            },
            () => {
              this.verifyBtn();
            }
          );
        }
      })
      .catch(err => {});
  };

  render() {
    return (
      <div className="email-bind">
        <div className="title">
          <span onClick={this.goBack} className="title-item1">
            安全设置
          </span>
          <span className="title-item2">/</span>
          <span className="title-item3">邮箱绑定</span>
        </div>
        <div className="progress">
          <div className="progress-item1">
            <div className="first-box">
              <div
                className={`first${
                  this.state.vState <= 1 ? " progress-color" : ""
                }`}
              >
                1
              </div>
              <div className="first-txt">验证身份</div>
            </div>
          </div>
          <div className="progress-item2">
            <div className="second-box">
              <div
                className={`second${
                  this.state.vState === 2 ? " progress-color" : ""
                }`}
              >
                2
              </div>
              <div className="second-txt">绑定邮箱</div>
            </div>
          </div>
          <div className="progress-item3">
            <div className="third-box">
              <div
                className={`third${
                  this.state.vState === 3 ? " progress-color" : ""
                }`}
              >
                3
              </div>
              <div className="third-txt">完成</div>
            </div>
          </div>
        </div>
        <div className="content">
          <div
            className={`content-item1${
              this.state.vState <= 1 ? " show" : " hide"
            }`}
          >
            <div className="subtitle">为确认是您本人操作，请完成以下验证：</div>
            <div className="tel">
              <div className="tel-item1">已绑定的手机</div>
              <div className="tel-item2">
                {reReplace(this.props.location.state)}
              </div>
            </div>
            <div className="verify">
              <div className="verify-item1">短信验证码</div>
              <Input
                value={this.state.verify}
                onChange={this.verifyFn}
                onFocus={this.verifyFocus}
                onBlur={this.verifyBlur}
                placeholder="请输入验证码"
                className="verify-item2"
              />
              <div onClick={this.msgVerify} className="verify-item3">
                {this.state.tState
                  ? this.state.tState === 1
                    ? this.state.count + "s后重新发送"
                    : "重新发送"
                  : "获取验证码"}
              </div>
            </div>
            <div className="err">{this.state.err}</div>
            <div
              onClick={this.nextFn}
              className="btn linear-gradient-btn-hover"
            >
              下一步
            </div>
          </div>
          <div
            className={`content-item2${
              this.state.vState === 2 ? " show" : " hide"
            }`}
          >
            <div className="email">
              {/* 绑定过再修改文案改为“修改邮箱” */}
              <div className="email-item1">绑定邮箱</div>
              <Input
                value={this.state.email}
                onChange={this.emailFn}
                onFocus={this.emailFocus}
                onBlur={this.emailBlur}
                placeholder="请输入您的邮箱"
                className="email-item2"
              />
            </div>
            <div className="err">{this.state.emailErr}</div>
            <div className="verify">
              <div className="verify-item1">邮箱验证码</div>
              <Input
                value={this.state.emailVerify}
                onChange={this.emailVerifyFn}
                onFocus={this.emailVerifyFocus}
                onBlur={this.emailVerifyBlur}
                placeholder="请输入邮箱验证码"
                className="verify-item2"
              />
              <div onClick={this.emailVerifyBtn} className="verify-item3">
                {this.state.tState
                  ? this.state.tState === 1
                    ? this.state.count + "s后重新发送"
                    : "重新发送"
                  : "获取验证码"}
              </div>
            </div>
            <div className="err">{this.state.emailVerifyErr}</div>
            <div
              onClick={this.modifyEmailFn}
              className="btn linear-gradient-btn-hover"
            >
              完成
            </div>
            <div className="err">{this.state.resErr}</div>
          </div>
          <div
            className={`content-item3${
              this.state.vState === 3 ? " show" : " hide"
            }`}
          >
            <img
              src={require("../../../../image/change_password.png")}
              className="success-img"
              alt=""
            />
            <div className="success-txt1">恭喜邮箱绑定成功！</div>
            <div className="success-txt2">{this.state.count}秒跳转回原页面</div>
          </div>
        </div>
      </div>
    );
  }
}
