import React, { Component } from "react";
import { Input, Upload, message, Tooltip, Icon, Modal } from "antd";
import api from "../../../fetch/fetch";
import { getShowTableResponse } from "../../../utils/getShowTable";
import { handleFetchPostJson, handleFetchGet } from "../../../request/request";
import { IconFontSymbol, IconFont } from "../IconFontComponent";
import { getTokenFn } from "../analysisCommon/FormComponent";
import { storageFn } from "../../../utils/utils";
import YunbeiCountContainer from "./YunbeiCountContainer";
const { TextArea } = Input;

class ReconstructionUploadTextareaComponent extends Component {
  constructor(props) {
    super(props);
    this.state = {
      select: false,
      fileState: "",
      error: "",
      cloudFile: false,
      downdloadUrl: "",
      isFontweight: false
    };
    this.timeOut = null;
  }

  componentDidUpdate() {
    if (this.state.cloudFile && this.props.args.path) {
      this.setState(
        {
          cloudFile: false,
          submitState: 0,
          plot_file_path: this.props.args.path
        },
        () => {
          this.getCloudData(this.props.args.path);
        }
      );
    }
  }

  componentDidMount() {
    handleFetchGet(
      `plottool/down_file/${location.pathname.split("/")[2]}`
    ).then(res => {
      let obj = { downdloadUrl: "" };
      if (res.data.code == 2000) {
        obj.downdloadUrl = res.data.sample_url[0];
      }
      this.setState({
        ...obj
      });
    });
  }

  getCloudData = path => {
    getShowTableResponse(path).then(res => {
      let obj = {};
      obj.show_data = res.data.show_data.join("");
      obj.file_save_path = path;
      this.props.callBackFile(obj, "cloud", res.data);
      this.setState(
        {
          error: "文件上传成功",
          isFontweight: true
        },
        () => {
          this.timeOut = setTimeout(() => {
            this.setState({
              error: ""
            });
          }, 3000);
        }
      );
    });
  };

  showUpload = () => {
    this.setState({
      select: !this.state.select,
      error: ""
    });
  };

  fileTab = value => {
    this.setState({
      fileState: value,
      select: false
    });
    if (value == "cloud") {
      this.props.args.cloudFile(1);
      this.setState({
        cloudFile: true
      });
    } else if (value == "sample") {
      this.setState({
        isFontweight: true
      });
      this.props.callBackFile(value, "sample");
    }
  };

  submitImg = () => {
    if (!getTokenFn()) {
      this.props.args.showPopup(1);
      return false;
    }
    this.props.submitImg();
  };

  download = () => {
    this.setState({
      select: false
    });
    if (!this.state.downdloadUrl) {
      message.error("示例文件不存在！");
    } else {
      handleFetchPostJson(api.down_sample, {
        sample_file: this.state.downdloadUrl
      }).then(res => {
        if (res.data.code === 2000) {
          location.href = res.data.sample_url;
        } else {
          message.error("请先登入，然后点击下载！");
        }
      });
    }
  };

  handleChange = value => {
    this.setState({
      tableVisible: value
    });
  };

  render() {
    const that = this;
    const uploadProps = {
      showUploadList: false,
      accept: this.props.acceptTypeArr
        ? this.props.acceptTypeArr.toString()
        : ".txt, .csv, .tsv",
      beforeUpload: file => {
        var arr = this.props.acceptTypeArr
          ? this.props.acceptTypeArr
          : [".txt", ".tsv", ".csv"];
        var name = file.name.substr(file.name.length - 4);
        if (arr.indexOf(name) === -1) {
          that.setState({
            error: "文件格式不正确！"
          });
          return false;
        } else if (file.size / 1024 / 1024 > 50) {
          that.setState({
            error: "文件最大不超过50M！"
          });
          return false;
        }
      },
      onError() {
        that.setState({
          error: "文件上传失败!"
        });
      },
      customRequest: ({ file, onError }) => {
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
                const formData = new FormData();
                formData.append("localfile", file);
                formData.append("file_type", "txt");
                handleFetchPostJson("plot/uploadlocal/", formData)
                  .then(res => {
                    if (res.data.code === 2000) {
                      let obj = {};
                      obj.show_data = res.data.show_data.join("");
                      obj.file_save_path = res.data.file_save_path;
                      this.props.callBackFile(obj, "upload", res.data);
                      this.setState(
                        { error: "文件上传成功", isFontweight: true },
                        () => {
                          this.timeOut = setTimeout(() => {
                            this.setState({
                              error: ""
                            });
                          }, 3000);
                        }
                      );
                    } else {
                      this.setState({
                        error:
                          (res && res.data && res.data.message) ||
                          "文件格式有问题，请重新上传！"
                      });
                    }
                  })
                  .catch(onError);
              } else {
                message.error("存储空间已达上限！");
              }
            }
          })
          .catch(err => {
            message.error(err);
          });
      }
    };

    const {
      plot_file_path,
      isModalTable,
      show_data,
      submitState,
      onCancel,
      tab,
      acceptTypeTitle,
      isSubmitTxt,
      tooltips
    } = this.props;
    const {
      isFontweight,
      select,
      fileState,
      downdloadUrl,
      error,
      tableVisible
    } = this.state;
    const isToken = storageFn("token");

    return (
      <div className={`chart-data chart-tab-left ${!tab ? " show" : " hide"}`}>
        <div className="subtitle">上传文件</div>
        <div className="upload">
          <div className="upload-item1">
            <Input
              value={
                plot_file_path &&
                plot_file_path.split("/")[plot_file_path.split("/").length - 1]
              }
              disabled={true}
              placeholder="文件上传目录"
              className="upload-in"
              style={isFontweight ? { color: "black" } : null}
            />
            <div onClick={this.showUpload} className="upload-btn">
              <img src={require("../../../image/upload-icon.png")} alt="" />
              <span>上传</span>
            </div>
            <div className="table-btn" onClick={() => this.handleChange(true)}>
              <IconFont icon="icon-fenxi" />
            </div>
          </div>
          {/* 上传方式 */}
          <div className={`upload-item2${select ? " show" : " hide"}`}>
            <div className="top">
              {/* 本地上传 */}
              <div
                onClick={() => this.fileTab("local")}
                className={`local-box${
                  isToken ? " local-hover" : " not-allowed"
                }`}
              >
                <Upload disabled={isToken ? false : true} {...uploadProps}>
                  <div
                    className={`local${
                      fileState === "local" ? " s-local" : ""
                    }`}
                  ></div>
                  <div
                    className={`local-txt${
                      fileState === "local" ? " file-active" : ""
                    }`}
                  >
                    本地文件
                  </div>
                </Upload>
              </div>
              {/* 云端文件 */}
              <div
                onClick={() => this.fileTab("cloud")}
                className={`cloud-box${
                  isToken ? " cloud-hover" : " not-allowed"
                }`}
              >
                <div
                  className={`cloud${fileState === "cloud" ? " s-cloud" : ""}`}
                ></div>
                <div
                  className={`cloud-txt${
                    fileState === "cloud" ? " file-active" : ""
                  }`}
                >
                  云端文件
                </div>
              </div>
              {/* 示例文件 */}
              <div
                onClick={() => this.fileTab("sample")}
                className="example-box"
              >
                <div
                  className={`example${
                    fileState === "sample" ? " s-example" : ""
                  }`}
                ></div>
                <div
                  className={`example-txt${
                    fileState === "sample" ? " file-active" : ""
                  }`}
                >
                  示例文件
                </div>
              </div>
            </div>
            <div className="bottom">
              <div className="bottom-item1">支持文件类型：</div>
              <div className="bottom-item2">
                {acceptTypeTitle ? acceptTypeTitle : "txt、tsv、csv"}
              </div>
              <a
                style={{ marginLeft: 5 }}
                onClick={this.download}
                className={downdloadUrl ? "" : "hide"}
              >
                (下载示例)
              </a>
            </div>
          </div>
        </div>
        <div
          className={`file-err${
            error == "文件上传成功" ? " success-color" : ""
          }`}
        >
          {error}
        </div>
        <div>{this.props.children}</div>
        {/* 查看数据 */}
        {/* <div className="subtitle">
          查看数据
          <Tooltip
            placement="top"
            title={tooltips ? tooltips : "下框仅展示部分上传数据"}
          >
            <Icon
              type="question-circle"
              style={{
                marginLeft: "5px",
                fontSize: "14px",
                cursor: "pointer",
                color: "rgba(0, 0, 0, 0.4)"
              }}
            />
          </Tooltip>
        </div> */}
        {isModalTable && (
          <div
            className="file-upload-component-style"
            style={{ marginTop: "-10px" }}
          >
            <div onClick={onCancel} className="fu-component-style-modal">
              <IconFontSymbol icon="icon-form1" />
              <span className="fuc-style-modal-txt">查看示例数据</span>
            </div>
          </div>
        )}
        <Modal
          title="查看数据文件"
          visible={tableVisible}
          onCancel={() => this.handleChange(false)}
          width="750px"
          footer={null}
          wrapClassName="upload-table-container"
        >
          <TextArea
            disabled={true}
            style={{
              height: "550px",
              width: "100%",
              overflow: "auto",
              resize: "none"
            }}
            value={show_data}
          />
        </Modal>
        {/* <div className="table" style={{ border: "none" }}>
          <TextArea
            disabled={true}
            style={{
              height: "250px",
              width: "100%",
              overflow: "auto",
              resize: "none"
            }}
            value={show_data}
          />
        </div> */}

        <div className="submit-box">
          <YunbeiCountContainer />
          {submitState === 0 && (
            <div
              onClick={this.submitImg}
              className="submit linear-gradient-btn-hover"
            >
              {isSubmitTxt ? "提交分析" : "提交绘图"}
            </div>
          )}
          {submitState === 1 && (
            <div className="submit submit-disable">
              {isSubmitTxt ? "提交分析" : "提交绘图"}
            </div>
          )}
          {submitState === 2 && (
            <div className="submit linear-gradient-btn">
              {isSubmitTxt ? "分析中..." : "绘图中..."}
            </div>
          )}
        </div>
      </div>
    );
  }
}

export default ReconstructionUploadTextareaComponent;
