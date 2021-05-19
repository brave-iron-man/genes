import React, { Component } from "react";
import { Modal } from "antd";
import "./../../style/qrcodeModal.less";

export default class QrcodeModal extends Component {
  render() {
    let { visible } = this.props;
    return (
      <Modal
        width={469}
        visible={visible}
        title="友情提示"
        footer={null}
        onCancel={() => this.props.closeModal("cancel")}
        className="qrcode-modal-component"
      >
        <p className="qm-component-tooltip">
          该微信号还未绑定平台账号，为便于您下次登入，您可登入平台，前往【个人中心-安全设置】
          进行绑定。
        </p>
        <div className="qm-component-btn">
          <div
            className="qmc-btn-login"
            onClick={() => this.props.closeModal("login")}
          >
            已有账户，去登录
          </div>
          <div
            className="qmc-btn-register"
            onClick={() => this.props.closeModal("register")}
          >
            新用户注册
          </div>
        </div>
      </Modal>
    );
  }
}
