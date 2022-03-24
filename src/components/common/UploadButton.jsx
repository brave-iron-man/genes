import React, { Component } from "react";
import { Modal, message } from "antd";
import "./../../style/uploadButton";

const fileTypeArr = ["image/jpeg", "image/png"];

export default class UploadButton extends Component {
  render() {
    const { uploadCallback, width, height, btnTxt, type } = this.props;
    return (
      <div className="upload-button-component">
        {btnTxt}
        <form ref={form => (this.form = form)}>
          <input
            type="file"
            accept="image/png, image/jpeg"
            className="ub-component-input"
            onChange={e => {
              let file = e.target.files[0];
              if (!file) {
                message.error("请先选择需要上传的图片！");
                return;
              } else if (fileTypeArr.indexOf(file.type) === -1) {
                message.error("请上传格式为jpeg/png的图片！");
                return;
              }
              let reader = new FileReader();
              reader.readAsDataURL(file);
              reader.onload = event => {
                let image = new Image();
                image.src = event.target.result;
                image.onload = () => {
                  console.log(
                    "图片的宽度为" + image.width + ",长度为" + image.height
                  );
                  this.form.reset();
                  if (image.width < width || image.height < height) {
                    message.error(
                      `图片解析失败，请上传 ${width}*${height}尺寸以上图片，当前图片 ${image.width}*${image.height}`
                    );
                    return;
                  }

                  uploadCallback(file.type, event.target.result);
                  // this.imgType = file.type;
                  // this.cropper.replace(event.target.result);
                };
              };
            }}
          />
        </form>
      </div>
    );
  }
}
