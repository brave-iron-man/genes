import React, { Component } from "react";
import { Modal, message } from "antd";
import Cropper from "react-cropper";
import api from "../../fetch/cloudClass";
import fetchApi from "../../fetch/fetch";
import UploadButton from "./../common/UploadButton";
import { handleFetchPostJson, handleFetchGet } from "../../request/request";
import "cropperjs/dist/cropper.css";
import "../../style/uploadCover";

const fileTypeStr = "image/png, image/jpeg";
const fileTypeArr = ["image/jpeg", "image/png"];

class UploadCover extends Component {
  state = {
    width: 0,
    height: 0,
    update: true
  };

  saveImg = () => {
    // if (this.props.type === "avatar") {
    //   if (this.state.width > 300) return;
    // } else {
    //   if (this.state.width < 380) return;
    // }
    if (!this.state.update) return;
    if (this.state.width < this.props.width) return;
    this.setState({
      update: false
    });
    this.imgType = this.imgType || this.props.imgType;
    let value = this.cropper
      .getCroppedCanvas({ width: "auto", imageSmoothingQuality: "high" })
      .toDataURL(this.imgType);

    value = value.toString();
    let arr = value.split(",");
    if (!arr.length || !arr[1]) {
      message.error("截取失败，请重新尝试！");
      return;
    }

    if (this.props.type === "avatar") {
      this.avatar(arr[1]);
    } else {
      this.cover(arr[1]);
    }
  };

  // 头像
  avatar = img => {
    const formData = new FormData();
    formData.append("user_avatar", img);
    handleFetchPostJson(fetchApi.avatar, formData)
      .then(res => {
        this.result({
          code: res.data.code,
          surface: res.data.avatar
        });
        // this.result(res.data);
      })
      .catch(() => {});
  };

  // 视频、专题封面
  cover = img => {
    handleFetchPostJson(api.surface, {
      surface: img,
      face_type: this.props.type
    })
      .then(res => {
        this.result(res.data);
        // if (res.data.code === 2000) {
        //   this.props.replaceCover(res.data.surface);
        //   this.props.cancel();
        // } else {
        //   message.error("上传失败，请重新上传！");
        // }
      })
      .catch(err => {});
  };

  result = data => {
    this.setState({
      update: true
    });
    if (data.code === 2000) {
      this.props.replaceCover(data.surface);
      this.props.cancel();
    } else {
      message.error("上传失败，请重新上传！");
    }
  };

  uploadCallback = (imgType, img) => {
    this.imgType = imgType;
    this.cropper.replace(img);
  };

  render() {
    let {
      visible,
      cancel,
      localImg,
      type,
      btnTxt,
      maxWidth,
      maxHeight,
      maxSize
    } = this.props;
    let { width, height } = this.state;
    return (
      <div className="upload-cover-component">
        <Modal
          visible={visible}
          cancelText="取消"
          okText="确定"
          title="上传封面"
          onOk={this.saveImg}
          onCancel={cancel}
          // className={`uc-component-modal${
          //   width < 380 ? " uc-component-modal-probid" : ""
          // }`}
          className="uc-component-modal"
        >
          <div className="ucc-modal-content">
            <div className="uccm-content-left">
              <div className="uccmc-left-show">
                <Cropper
                  ref={cropper => {
                    this.cropper = cropper;
                  }}
                  src={localImg}
                  style={{ height: "100%", width: "auto" }}
                  viewMode={1}
                  dragMode="crop"
                  zoomable={true}
                  dragCrop={true}
                  responsive={true}
                  center={true}
                  aspectRatio={type === "avatar" ? 1 / 1 : 19 / 10} // 这个是设置比例的参数 我这里设置的1:1
                  guides={false}
                  preview=".uccmc-right-preview"
                  background={false}
                  minCanvasWidth={380}
                  minCanvasHeight={200}
                  crop={e => {
                    console.log(e);
                    this.setState({
                      width: e.detail.width,
                      height: e.detail.height
                    });
                  }}
                />
              </div>
              {/* <UploadButton
                width={380}
                height={200}
                btnTxt="上传封面"
                uploadCallback={this.uploadCallback}
              /> */}
              {/* <div className="uccmc-left-btn">
                上传封面
                <form ref={form => (this.form = form)}>
                  <input
                    type="file"
                    accept="image/png, image/jpeg"
                    className="uccmcl-btn-input"
                    onChange={e => {
                      let file = e.target.files[0];
                      if (!file) {
                        message.error("请先选择需要上传的图片！");
                        return;
                      } else if (
                        file.type !== "image/jpeg" &&
                        file.type !== "image/png"
                      ) {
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
                            "图片的宽度为" +
                              image.width +
                              ",长度为" +
                              image.height
                          );
                          this.form.reset();
                          if (image.width < 380 || image.height < 200) {
                            message.error(
                              `图片解析失败，请上传 380*200 尺寸以上图片，当前图片 ${image.width}*${image.height}`
                            );
                            return;
                          }
                          this.imgType = file.type;
                          this.cropper.replace(event.target.result);
                        };
                      };
                    }}
                  />
                </form>
              </div>
               */}
              <div
                className={`uccmc-left-suggest ${
                  type === "avatar" ? "" : " hide"
                }`}
              >
                {`建议图片尺寸为${maxWidth}*${maxHeight}, 格式为JPG/PNG，大小在${maxSize}M以内`}
              </div>
              <div
                className={`uccmc-left-tooltip${
                  width < this.props.width ? " fail-color" : ""
                }`}
              >
                {width >= this.props.width
                  ? `当前截取图片尺寸${parseInt(width)}*${parseInt(height)}`
                  : `当前截取图片尺寸 ${parseInt(width)}*${parseInt(
                      height
                    )}，不允许上传，最低尺寸为 ${this.props.width}*${
                      this.props.height
                    }`}
              </div>
            </div>
            <div className="uccm-content-right uccm-content-right--avatar">
              <div className="uccmc-right-top">
                <div className="uccmc-right-title">封面预览</div>
                <div className="uccmc-right-preview uccmc-right-preview--avatar"></div>
              </div>
              <UploadButton
                width={this.props.width}
                height={this.props.height}
                type={type}
                btnTxt={btnTxt}
                uploadCallback={this.uploadCallback}
              />
            </div>
          </div>
        </Modal>
      </div>
    );
  }
}
export default UploadCover;
