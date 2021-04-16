import React, { Component } from "react";
import { Icon, Upload, message } from "antd";
import axios from "axios";
import api from "../../fetch/fetch";
import { handleFetchGet } from "../../request/request";
import { forbidFile, keepTwoDec, storageFn } from "../../utils/utils";
import "../../style/uploadFile";
// 定时器
let timer = null;
// 唯一标识uid数组
let uidArr = [];
export default class uploadFile extends Component {
  state = {
    fileList: [], //文件列表
    newFile: false //有新文件
  };
  // 删除当前文件
  delete = (file, index) => {
    let list = [...this.state.fileList];
    list.splice(index, 1);
    this.setState({
      fileList: list
    });
    uidArr = uidArr.filter(item => item != file.uid);
    this[file.uid] && this[file.uid].cancel();
  };

  // 开始上传
  handleUpload = () => {
    if (!this.state.newFile) return;
    const { fileList } = this.state;

    fileList.forEach((file, index) => {
      if (uidArr.indexOf(file.uid) === -1) {
        uidArr.push(file.uid);
        handleFetchGet(api.storage)
          .then(res => {
            if (res.data.code === 2000) {
              let storage =
                res.data.storage.indexOf("M") !== -1
                  ? res.data.storage.replace(/M/, "") / 1024
                  : Number(res.data.storage.replace(/G/, ""));
              let storageAll = Number(res.data.total_storage.replace(/G/, ""));
              if (
                storage + 0.2 + file.size / 1024 / 1024 / 1024 <=
                storageAll
              ) {
                this.uploadApi(file.originFileObj, index);
              } else {
                message.error("存储空间已达上限！");
              }
            }
          })
          .catch(err => {});
      }
    });
    this.setState({
      newFile: false
    });
  };

  //进度条
  progressFn = (load, total) => {
    return parseInt((load / total) * 100) + "%";
  };
  //上传文件名接口
  uploadApi = (file, index) => {
    axios.defaults.headers.common["Authorization"] =
      "Bearer " + storageFn("token");
    axios.defaults.baseURL =
      process.env.NODE_ENV === "development"
        ? "http://47.103.176.40:9999/api/v1"
        : location.origin + "/api/v1";
    const formData = new FormData();
    formData.append("dest_diectory", this.props.upload.uploadPath);
    formData.append("upload_file", file);
    const CancelToken = axios.CancelToken;
    this[file.uid] = CancelToken.source();
    axios({
      url: api.upload_userfile,
      method: "post",
      processData: false,
      data: formData,
      onUploadProgress: progress => {
        // console.log(progress);
        this.setState(() => ({
          [file.uid]: this.progressFn(progress.loaded, progress.total)
        }));
      },
      cancelToken: this[file.uid].token
    })
      .then(res => {
        if (res.data.code === 2000 && !res.data.result.fail_upload) {
          if (this.props.upload.homeDir) {
            if (this.props.upload.tab) {
              this.props.upload.public();
            } else {
              this.props.upload.person();
            }
          } else {
            let name = this.props.upload.tab ? "publicData" : "personData";
            let params = {
              type: "directory",
              path: this.props.upload.uploadPath
            };
            this.props.upload.getFIleInfo(params, name);
          }
        } else {
          message.error(`${file.name}上传失败！`);
          this.setState({
            [file.uid + "err"]: true
          });
        }

        // message.success("上传成功！");
      })
      .catch(err => {});
  };

  // 转换文件大小
  tranformFile = size => {
    if (size < 1024) {
      return size + ".00B";
    } else if (size >= 1024 && size / 1024 < 1024) {
      return keepTwoDec(size / 1024) + "KB";
    } else {
      return keepTwoDec(size / 1024 / 1024) + "MB";
    }
  };
  render() {
    const props = {
      multiple: true,
      fileList: [],
      disabled:
        !this.state.newFile && this.state.fileList.length == 10 ? true : false,
      showUploadList: false,
      beforeUpload: file => {
        return false;
      },
      onChange: file => {
        clearTimeout(timer);
        // console.log(file);
        let total = 0;
        let data = [...this.state.fileList, ...file.fileList];
        data.forEach(item => {
          total += item.size;
        });
        // console.log(data);
        // console.log(total);
        timer = setTimeout(() => {
          let file = false;
          for (let i = 0; i < data.length; i++) {
            if (forbidFile.test(data[i].name)) {
              file = data[i].name;
              break;
            }
          }
          if (file) {
            message.warning("含有非法文件不能上传！");
          } else if (data.length > 10) {
            message.warning("一次最多只能上传10个！");
          } else if (total / 1024 / 1024 > 200) {
            message.warning("总文件大小最大不超过200M！");
          } else {
            this.setState({
              newFile: true,
              fileList: data
            });
          }
        });
      }
    };
    return (
      <div
        className={`upload-file-box${
          this.props.upload.upload ? " show" : " hide"
        }`}
      >
        <div className="upload-file">
          <div className="upload-file-header">
            <span className="upload-file-title">文件上传</span>
            <Icon
              type="close"
              className="upload-file-close"
              onClick={this.props.upload.close}
            />
          </div>
          <div
            className={`upload-file-body${
              this.state.fileList.length
                ? " upload-file-body-heigh--select"
                : " upload-file-body-heigh--unselect"
            }`}
          >
            <div
              className={`ufb-origin${
                this.state.fileList.length ? " hide" : " show-flex"
              }`}
            >
              <img
                src={require("../../image/upload_folder.png")}
                className="ufb-origin-img"
              />
              <div className="ufb-origin-title">
                <div className="ufb-origin-title-item1">
                  选择或拖拽上传，一次性最多上传十个文件，且总文件大小不得超过200M
                </div>
                {/* <div className="ufb-origin-title-item2">
                  <span>支持文件类型：</span>
                  xls;xls_txt;vcf;sam;gff;bed;exp;ed;sv;idxy;density;txt;fasta;fastq
                </div> */}
              </div>
            </div>
            <ul
              className={`${this.state.fileList.length ? "show-flex" : "hide"}`}
            >
              {this.state.fileList.map((item, index) => (
                <li key={"upload" + index}>
                  <div className="upload-file-body-close">
                    <Icon
                      type="close"
                      onClick={() => this.delete(item, index)}
                      className="upload-file-body-icon"
                    />
                  </div>
                  <div className="upload-file-body-img upload-file-body-success">
                    {this.tranformFile(item.size)}
                  </div>
                  <div className="upload-file-body-txt">{item.name}</div>
                  <div
                    className={`upload-file-body-percent${
                      this.state[item.uid + "err"]
                        ? " upload-fail-color"
                        : " upload-success-color"
                    }`}
                  >
                    <div
                      style={{
                        position: "absolute",
                        top: "2px",
                        left: this.state[item.uid]
                      }}
                    >
                      {this.state[item.uid]}
                    </div>
                  </div>
                  <div
                    className={`upload-file-body-progress${
                      this.state[item.uid + "err"]
                        ? " upload-fail-bg"
                        : " upload-success-bg"
                    }`}
                    style={{ width: this.state[item.uid] }}
                  ></div>
                </li>
              ))}
            </ul>
          </div>
          <div className="upload-file-footer">
            <Upload {...props}>
              <div
                className={`upload-file-footer-forbid${
                  this.state.fileList.length
                    ? !this.state.newFile && this.state.fileList.length == 10
                      ? ""
                      : " upload-file-footer-select"
                    : " upload-file-footer-origin"
                }`}
              >
                选择文件
              </div>
            </Upload>
            <div
              onClick={this.handleUpload}
              className={`upload-file-footer-start${
                this.state.newFile ? " upload-file-footer-origin" : " "
              }`}
            >
              开始上传
            </div>
          </div>
        </div>
      </div>
    );
  }
}
