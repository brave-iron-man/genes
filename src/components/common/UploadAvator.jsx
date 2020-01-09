import React, { Component } from "react";
import { Input, Icon, Upload, Button, message } from "antd";
import api from "../../fetch/fetch";
import { handleFetchPostJson } from "../../request/request";
import "../../style/uploadAvator";

export default class UploadAvator extends Component {
  constructor(props) {
    super(props);
    this.state = {
      value: "", //文件路径
      errState: 0, //错误颜色，1：正常，0：错误
      userAvatar: null //头像参数
    };
  }

  componentDidMount() {}

  //判断文件类型及大小
  beforeUpload = file => {
    if (
      file.type !== "image/png" &&
      file.type !== "image/jpg" &&
      file.type !== "image/jpeg"
    ) {
      this.setState({
        value: "文件格式不正确！",
        errState: 1
      });
      return false;
    } else if (file.size / 1024 / 1024 > 2) {
      this.setState({
        value: "文件最大不超过2M！",
        errState: 1
      });
      return false;
    }
  };

  //文件上传
  fileChange = file => {
    if (file.file.status === "done") {
      this.state.formData = new FormData();
      this.state.formData.append("user_avatar", file.file.originFileObj);
      this.setState({
        value: file.file.name,
        errState: 2
      });
    } else if (file.file.status === "error") {
      this.setState({
        value: "文件上传失败，请重新上传",
        errState: 1
      });
    }
  };

  //上传头像
  avatarFn = () => {
    if (this.state.errState !== 2) return;
    // handleFetchPostJson(api.avatar, this.state.formData)
    //   .then(res => {
    //     if (res.data.code === 2000) {
    //       this.props.setAvatar(res.data.avatar);
    //       this.props.update(1);
    //     } else {
    //       message.error("上传失败");
    //     }
    //   })
    //   .catch(err => {});
  };

  render() {
    // 本地文件上传
    const uploadProps = {
      showUploadList: false,
      accept: ".jpg, .jpeg, .png",
      beforeUpload: file => {
        if (
          file.type !== "image/png" &&
          file.type !== "image/jpg" &&
          file.type !== "image/jpeg"
        ) {
          this.setState({
            value: "文件格式不正确！",
            errState: 1
          });
          return false;
        } else if (file.size / 1024 / 1024 > 2) {
          this.setState({
            value: "文件最大不超过2M！",
            errState: 1
          });
          return false;
        }
      },
      onError(err) {
        this.setState({
          value: "文件上传失败，请重新上传",
          errState: 1
        });
      },
      customRequest: ({
        action,
        data,
        file,
        filename,
        headers,
        onError,
        onProgress,
        onSuccess,
        withCredentials
      }) => {
        const formData = new FormData();
        formData.append("user_avatar", file);
        handleFetchPostJson(api.avatar, formData)
          .then(res => {
            if (res.data.code === 2000) {
              this.props.setAvatar(res.data.avatar);
              this.props.update(1);
              this.setState({
                errState: 2
              });
            } else {
              message.error("上传失败");
            }
          })
          .catch(onError);
      }
    };
    return (
      <div className="upload-avator-wrap">
        <div className="upload-avator">
          <ul className="avator-ul">
            <li className="avator-li1">
              <div className="title">修改图像</div>
              <Icon
                type="close"
                onClick={() => this.props.update(1)}
                className="close"
              />
            </li>
            <li className="avator-li">
              <div className="subtitle">本地图像上传</div>
              <div>
                <Input
                  value={this.state.value}
                  placeholder="路径位置"
                  disabled={true}
                  className={`path${
                    this.state.errState === 1 ? " fail-color" : ""
                  }`}
                />
                <Upload
                  {...uploadProps}
                  // showUploadList={false}
                  // beforeUpload={this.beforeUpload}
                  // onChange={this.fileChange}
                  // action="https://www.mocky.io/v2/5cc8019d300000980a055e76"
                  // accept=".jpg, .jpeg, .png"
                >
                  <Button className="select">选择文件</Button>
                </Upload>
              </div>
              <div className="rule">支持jpg/png格式图片，文件需小于2M</div>
            </li>
            <li className="avator-li3">
              <div
                onClick={this.avatarFn}
                className={`${
                  this.state.errState && this.state.errState === 2
                    ? "upload-success"
                    : "upload-before"
                }`}
              >
                上传
              </div>
              <div onClick={() => this.props.update(1)} className="cancel">
                取消
              </div>
            </li>
          </ul>
        </div>
      </div>
    );
  }
}
