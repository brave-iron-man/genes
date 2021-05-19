import React, { Component } from "react";
import { Modal, Input, message } from "antd";
import { reReplace, isSixVerify } from "./../../utils/utils";
import api from "./../../fetch/fetch";
import { handleFetchPostJson, handleFetchGet } from "./../../request/request";
import "./../../style/unbindWx.less";
let timer = null;
let reloadTimer = null;
export default class extends Component {
  state = {
    verify: 30,
    verifyStatus: 0,
    verifyStart: false,
    visible: true,
    inputValue: ""
  };

  componentWillUnmount() {
    clearInterval(timer);
    clearInterval(reloadTimer);
  }

  inputChange = e => {
    if (isSixVerify.test(e.target.value)) {
      this.setState({
        inputValue: e.target.value
      });
    }
  };
  getVerify = () => {
    let { verify, verifyStart, verifyStatus } = this.state;
    if (verifyStart) return;
    this.setState({
      verifyStart: true
    });
    handleFetchGet(api.unbind_mess)
      .then(({ data }) => {
        if (data.code === 2000) {
          let obj = {};
          verifyStatus = 1;
          timer = setInterval(() => {
            --verify;
            if (!verify) {
              verify = 30;
              obj = {
                verifyStatus: 2,
                verifyStart: false
              };
              clearInterval(timer);
            }
            this.setState({
              ...obj,
              verify
            });
          }, 1000);
          this.setState({
            verifyStatus
          });
        } else {
          message.warning("发送验证码失败！");
          this.setState({
            verifyStart: false
          });
        }
      })
      .catch(err => {});
  };
  unbind = () => {
    let { inputValue } = this.state;
    if (!inputValue) {
      message.warning("请输入验证码！");
      return;
    } else if (inputValue.length !== 6) {
      message.warning("请输入正确的验证码！");
      return;
    }
    handleFetchPostJson(api.unbind_wx, {
      mess_code: inputValue
    })
      .then(({ data }) => {
        if (data.code === 2000) {
          message.success("解绑成功！");
          this.setState({
            visible: false
          });
          reloadTimer = setTimeout(() => {
            clearTimeout(reloadTimer);
            location.reload();
          }, 500);
        } else {
          message.error(data.message);
        }
      })
      .catch(err => {});
  };

  render() {
    const { verify, visible, inputValue, verifyStatus } = this.state;
    const { tel } = this.props;
    return (
      <Modal
        visible={visible}
        title="解除绑定"
        footer={null}
        width={520}
        onCancel={this.props.closeModal}
        className="unbind-wx-component"
      >
        <div className="uw-component-content">
          <div className="uwc-content-tooltip">
            为确认是您本人操作，请完成以下验证：
          </div>
          <div className="uwc-content-tel">
            已绑定的手机
            <span className="uwcc-tel-txt">{reReplace(tel)}</span>
          </div>
          <div className="uwc-content-code">
            <span className="uwcc-code-label">短信验证码</span>
            <Input
              value={inputValue}
              className="uwcc-code-input"
              placeholder="请输入验证码"
              onChange={this.inputChange}
            />
            <div className="uwcc-code-btn" onClick={this.getVerify}>
              {verifyStatus
                ? verifyStatus === 2
                  ? "重新获取"
                  : `${verify}s后重新发送`
                : "获取验证码"}
            </div>
          </div>
          <div className="uwc-content-btn" onClick={this.unbind}>
            解除绑定
          </div>
        </div>
      </Modal>
    );
  }
}
