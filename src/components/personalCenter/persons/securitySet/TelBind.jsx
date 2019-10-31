import React, { Component } from "react";
import { history } from "../../../../App";
import { Input } from "antd";
import api from "../../../../fetch/fetch";
import {
  noNumRe,
  eRe,
  isElevenNum,
  telRe,
  reReplace,
  reD
} from "../../../../utils/utils";
import {
  handleFetchPatch,
  GETSERIALIZE,
  handleFetchPostJson
} from "../../../../request/request";
import "../../../../style/emailBind";

export default class EmailBind extends Component {
  constructor(props) {
    super(props);
    this.state = {
      tel: "", //手机号码
      verify: "", //验证码
      telVerify: "", //新手机验证码
      err: "", //错误提示,
      telErr: "", //手机错误
      telVerifyErr: "", //更新手机号验证错误提示
      resErr: "", //修改手机失败提示
      vState: 0, //正确验证码状态0、1：验证身份，2：绑定邮箱，3：完成
      timeState: 0, //发送验证码文案状态0：发送验证，1：60s后重新发送，2：重新发送
      tState: 0, //手机状态码0：fail，1：success
      tvState: 0, //新手机验证码0：fail，1：success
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
      timeState: 1
    });
    this.state.timer = setInterval(() => {
      if (this.state.count === 1) {
        if (this.state.vState === 3) {
          this.goBack();
        } else {
          this.setState({
            count: 60,
            timeState: 2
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
    if (this.state.timeState === 1) return;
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
            timeState: 0,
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

  // 手机聚焦
  telFocus = e => {
    this.setState({
      telErr: "",
      resErr: ""
    });
  };

  // 手机失焦
  telBlur = e => {
    if (telRe.test(e.target.value)) {
      this.setState({
        telErr: ""
      });
    } else {
      this.setState({
        telErr: "请输入正确的手机号"
      });
    }
  };

  // 手机
  telFn = e => {
    if (e.target.value.length === 0 || isElevenNum.test(e.target.value)) {
      this.setState({
        tel: e.target.value
      });
    }
    if (telRe.test(e.target.value)) {
      this.setState({
        tState: 1
      });
    } else {
      this.setState({
        tState: 0
      });
    }
  };

  // 手机验证码聚焦
  telVerifyFocus = e => {
    this.setState({
      telVerifyErr: "",
      resErr: ""
    });
  };

  // 手机验证码失焦
  telVerifyBlur = e => {
    if (noNumRe.test(e.target.value)) {
      this.setState({
        telVerifyErr: "请输入正确的验证码"
      });
    } else {
      this.setState({
        telVerifyErr: ""
      });
    }
  };

  // 新手机验证码
  telVerifyFn = e => {
    if (e.target.value.length <= 6 && !eRe.test(e.target.value)) {
      this.setState({
        telVerify: e.target.value
      });
    }
    if (noNumRe.test(e.target.value)) {
      this.setState({
        tvState: 0
      });
    } else {
      this.setState({
        tvState: 1
      });
    }
  };

  // 获取手机验证码
  telVerifyBtn = e => {
    if (!this.state.tState || this.state.timeState === 1) return;
    this.verifyBtn();
    GETSERIALIZE(api.sendModifyMobile, this.state.tel)
      .then(res => {})
      .catch(err => {});
  };

  //修改手机号
  modifyMobileFn = e => {
    if (!this.state.tState) {
      this.setState({
        telErr: "请输入正确的手机号",
        resErr: ""
      });
    } else if (!this.state.tvState) {
      this.setState({
        telVerifyErr: "请输入正确的验证码",
        resErr: ""
      });
    } else {
      this.modifyMobileApi();
    }
  };

  //修改手机接口
  modifyMobileApi = () => {
    var params = {
      new_mobile: this.state.tel,
      mess_code: this.state.telVerify
    };
    handleFetchPatch(api.modifyMobile, params)
      .then(res => {
        if (res.data && res.data.code !== 2000) {
          this.setState({
            resErr: res.data.message,
            telVerify: "",
            tvState: 0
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
          <span className="title-item3">修改手机号</span>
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
          <div className="progress-item2 progress-tel">
            <div className="second-box">
              <div
                className={`second${
                  this.state.vState === 2 ? " progress-color" : ""
                }`}
              >
                2
              </div>
              <div className="second-txt">修改手机号</div>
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
            className={`content-item1 content-tel1${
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
                {this.state.timeState
                  ? this.state.timeState === 1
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
            className={`content-item2 content-tel2${
              this.state.vState === 2 ? " show" : " hide"
            }`}
          >
            <div className="old">
              <div className="old-item1">原手机号码</div>
              <div className="old-item2">
                {reReplace(this.props.location.state)}
              </div>
            </div>
            <div className="email">
              <div className="email-item1">新手机号号码</div>
              <Input
                value={this.state.tel}
                onChange={this.telFn}
                onFocus={this.telFocus}
                onBlur={this.telBlur}
                placeholder="请输入您的手机号"
                className="email-item2"
              />
            </div>
            <div className="err">{this.state.telErr}</div>
            <div className="verify">
              <div className="verify-item1">短信验证码</div>
              <Input
                value={this.state.telVerify}
                onChange={this.telVerifyFn}
                onFocus={this.telVerifyFocus}
                onBlur={this.telVerifyBlur}
                className="verify-item2"
              />
              <div onClick={this.telVerifyBtn} className="verify-item3">
                {this.state.timeState
                  ? this.state.timeState === 1
                    ? this.state.count + "s后重新发送"
                    : "重新发送"
                  : "获取验证码"}
              </div>
            </div>
            <div className="err">{this.state.telVerifyErr}</div>
            <div
              onClick={this.modifyMobileFn}
              className="btn linear-gradient-btn-hover"
            >
              确定
            </div>
            <div className="err">{this.state.resErr}</div>
          </div>
          <div
            className={`content-item3 content-tel3${
              this.state.vState === 3 ? " show" : " hide"
            }`}
          >
            <img
              alt=""
              src={require("../../../../image/change_password.png")}
              className="success-img"
            />
            <div className="success-txt1">恭喜手机号绑定成功！</div>
            <div className="success-txt2">{this.state.count}秒跳转回原页面</div>
          </div>
        </div>
      </div>
    );
  }
}
