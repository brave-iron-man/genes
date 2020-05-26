import React, { Component } from "react";
import { Modal } from "antd";

import "../../style/uploadCover";

export default class UploadCover extends Component {
  render() {
    return (
      <div className="upload-cover-component">
        <Modal
          visible={true}
          cancelText="取消"
          okText="确定"
          title="上传封面"
          className="uc-component-modal"
        >
          <div className="ucc-modal-content">
            <div className="uccm-content-left">
              <div className="uccmc-left-show"></div>
              <div className="uccmc-left-btn">上传封面</div>
              <div className="uccmc-left-tooltip">
                当前图片尺寸 197*123，不允许上传，最低尺寸为 380*200。
              </div>
            </div>
            <div className="uccm-content-right">
              <div className="uccmc-right-title">封面预览</div>
              <img
                src={require("../../image/chart.png")}
                alt="preview"
                className="uccmc-right-preview"
              />
            </div>
          </div>
        </Modal>
      </div>
    );
  }
}
