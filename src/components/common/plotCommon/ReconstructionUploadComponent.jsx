import React, { Component } from "react";
import { Input, Table, Upload, message, Tooltip, Modal } from "antd";
import YunbeiCountContainer from "./YunbeiCountContainer";
import { handleFetchPostJson, handleFetchGet } from "../../../request/request";
import {
  getShowTableResponse,
  getShowTable
} from "../../../utils/getShowTable";
import { IconFontSymbol, IconFont } from "../IconFontComponent";
import { getTokenFn } from "../analysisCommon/FormComponent";
import { dataReorganization } from "../../../utils/tableMethods";
import { storageFn } from "../../../utils/utils";
import api from "../../../fetch/fetch";
let timeOut = null;
class ReconstructionUploadComponent extends Component {
  constructor(props) {
    super(props);
    this.state = {
      select: false,
      fileState: "",
      error: "",
      cloudFile: false,
      downdloadUrl: "",
      isFontweight: false,
      tableVisible: false
    };
  }
  // 点击空白隐藏
  clickBlank = () => {
    document.addEventListener(
      "click",
      (event) => {
        const currentName = event.target.className;
        if (this.state.select && currentName !== "upload-btn") {
          this.setState({
            select: false
          });
        }
      },
      true
    );
  };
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

  static getDerivedStateFromProps() {
    const tableContainer = document.querySelector("#table-container");
    if (tableContainer !== null) {
      tableContainer.querySelector("thead").style.transform = "translateY(0px)";
      tableContainer.scrollTop = "0px";
    }
    return null;
  }

  componentDidMount() {
    this.clickBlank();
    handleFetchGet(
      `plottool/down_file/${location.pathname.split("/")[2]}`
    ).then((res) => {
      let obj = { downdloadUrl: "" };
      if (res.data.code == 2000) {
        obj.downdloadUrl = res.data.sample_url[0];
      }
      this.setState({
        ...obj
      });
    });
  }

  componentWillUnmount() {
    clearTimeout(timeOut);
  }

  getCloudData = (path) => {
    getShowTableResponse(path).then((res) => {
      let obj = getShowTable(res);
      obj.file_save_path = path;
      this.props.callBackFile(obj, "cloud", res.data);
      this.setState(
        {
          error: "文件上传成功",
          isFontweight: true
        },
        () => {
          timeOut = setTimeout(() => {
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

  fileTab = (value) => {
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
      }).then((res) => {
        if (res.data.code === 2000) {
          location.href = res.data.sample_url;
        } else {
          message.error("请先登入，然后点击下载！");
        }
      });
    }
  };

  handleChange = (value) => {
    this.setState(
      {
        tableVisible: value
      },
      () => {
        if (this.state.tableVisible) {
          timeOut = setTimeout(() => {
            const tableContainer = document.querySelector("#table-container");
            if (tableContainer !== null) {
              tableContainer.addEventListener("scroll", this.scrollHandle);
            }
          }, 500);
        }
      }
    );
  };

  scrollHandle() {
    const scrollTop = this.scrollTop;
    this.querySelector("thead").style.transform = `translateY(${scrollTop}px)`;
  }

  checkFile = () => {
    window.open(
      "https://nyzmgfe9kr.feishu.cn/wiki/LUB8wzPWuizzg9kC2gmch4KcnhC?from=from_copylink",
      "_blank"
    );
  };

  render() {
    const that = this;
    const uploadProps = {
      showUploadList: false,
      accept: ".txt, .csv, .tsv",
      beforeUpload: (file) => {
        var arr = [".txt", ".tsv", ".csv"];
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
          .then((res) => {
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
                handleFetchPostJson(
                  this.props.uploadApi
                    ? this.props.uploadApi
                    : "plot/uploadlocal/",
                  formData
                )
                  .then((res) => {
                    if (res.data.code === 2000) {
                      const show_data = res.data.show_data;
                      let dataSource;
                      if (this.props.previewDisable) {
                        dataSource = {};
                      } else {
                        dataSource = dataReorganization(
                          show_data.length > 51
                            ? show_data.slice(0, 51)
                            : show_data
                        );
                      }
                      dataSource.file_save_path = res.data.file_save_path;
                      this.props.callBackFile(dataSource, "upload", res.data);
                      this.setState(
                        { error: "文件上传成功", isFontweight: true },
                        () => {
                          timeOut = setTimeout(() => {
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
          .catch((err) => {
            message.error(err);
          });
      }
    };

    const {
      plot_file_path,
      isModalTable,
      columns,
      data,
      submitState,
      onCancel,
      tab,
      previewDisable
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
      <div className={`chart-data chart-tab-left "${!tab ? " show" : " hide"}`}>
        <div
          className="subtitle"
          style={{ cursor: "pointer", position: "relative" }}
          onClick={this.checkFile}
        >
          上传文件
          <Tooltip title="上传前请检查文件格式">
            <span>
              <IconFontSymbol
                icon="icon-jiancha"
                style={{
                  fontSize: 100,
                  position: "absolute",
                  top: -40,
                  left: 64
                }}
              />
            </span>
          </Tooltip>
        </div>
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
            {previewDisable ? (
              <div className="table-btn1">
                <IconFont icon="icon-check_e" />
              </div>
            ) : (
              <Tooltip placement="top" title="查看数据">
                <div
                  className="table-btn"
                  onClick={() => this.handleChange(true)}
                >
                  <IconFont icon="icon-check_e" />
                </div>
              </Tooltip>
            )}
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
              <div className="bottom-item2">txt、tsv、csv</div>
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

        {isModalTable && (
          <div className="file-upload-component-style">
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
          <div className="table-paginaion-container">
            <div
              className={`table-container ${
                columns.length !== 0 ? "table-container-border-false" : ""
              }`}
              id="table-container"
            >
              <Table
                pagination={false}
                bordered={true}
                columns={columns}
                dataSource={data}
                align="center"
                rowKey={(record, index) => `tableKey${index}`}
              />
            </div>
          </div>
        </Modal>

        {/* 提交绘图 */}
        <div className="submit-box" style={{ marginTop: "10px" }}>
          <YunbeiCountContainer />
          {submitState === 0 && (
            <div
              onClick={this.submitImg}
              className="submit linear-gradient-btn-hover"
            >
              提交绘图
            </div>
          )}
          {submitState === 1 && (
            <div className="submit submit-disable">提交绘图</div>
          )}
          {submitState === 2 && (
            <div className="submit linear-gradient-btn">绘图中...</div>
          )}
        </div>
      </div>
    );
  }
}

export default ReconstructionUploadComponent;
