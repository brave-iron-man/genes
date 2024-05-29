import React, { Component } from "react";
import { Input, Table, Upload, message, Tooltip, Modal } from "antd";
import { dataReorganization } from "../../../utils/tableMethods";
import {
  getShowTableResponse,
  getShowTable
} from "../../../utils/getShowTable";
import { handleFetchPostJson, handleFetchGet } from "../../../request/request";
import { getTokenFn } from "../analysisCommon/FormComponent";
import api from "../../../fetch/fetch";
import { IconFontSymbol, IconFont } from "../IconFontComponent";
import { storageFn } from "../../../utils/utils";
import YunbeiCountContainer from "./YunbeiCountContainer";
let timeOut = null;
class ReconstructionMultipleUploadComponent extends Component {
  constructor(...props) {
    super(...props);
    this.state = {
      select: false,
      fileState: "",
      error: "",
      cloudFile: false,
      downdloadUrl: "",
      select2: false,
      fileState2: "",
      error2: "",
      cloudFile2: false,
      downdloadUrl2: "",
      select3: false,
      fileState3: "",
      error3: "",
      cloudFile3: false,
      downdloadUrl3: "",
      index_tip: 0,
      tableVisible: false
    };
  }

  static getDerivedStateFromProps() {
    const tableContainer = document.querySelector("#table-container");
    if (tableContainer !== null) {
      tableContainer.querySelector("thead").style.transform = "translateY(0px)";
      tableContainer.scrollTop = "0px";
    }
    return null;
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
          this.getCloudData(this.props.args.path, 0);
        }
      );
    }
    if (this.state.cloudFile2 && this.props.args.path) {
      this.setState(
        {
          cloudFile2: false,
          submitState: 0,
          plot_file_path2: this.props.args.path
        },
        () => {
          this.getCloudData(this.props.args.path, 1);
        }
      );
    }

    if (this.state.cloudFile3 && this.props.args.path) {
      this.setState(
        {
          cloudFile3: false,
          submitState: 0,
          plot_file_path3: this.props.args.path
        },
        () => {
          this.getCloudData(this.props.args.path, 2);
        }
      );
    }
  }

  getCloudData = (path, index) => {
    getShowTableResponse(path).then((res) => {
      let obj = getShowTable(res);
      obj.file_save_path = path;
      this.props.callBackFile(obj, "cloud", index, res.data);
      this.setState(
        {
          [`error${index >= 1 ? index + 1 : ""}`]: "文件上传成功",
          [`isFontweight${index >= 1 ? index + 1 : ""}`]: true
        },
        () => {
          timeOut = setTimeout(() => {
            this.setState({
              [`error${index >= 1 ? index + 1 : ""}`]: ""
            });
          }, 3000);
        }
      );
    });
  };

  componentDidMount() {
    handleFetchGet(
      `plottool/down_file/${location.pathname.split("/")[2]}`
    ).then((res) => {
      let obj = { downdloadUrl: "", downdloadUrl2: "", downdloadUrl3: "" };
      if (res.data.code == 2000) {
        res.data.sample_url.forEach((item, index) => {
          if (index == 0) {
            obj.downdloadUrl = item;
          } else {
            obj[`downdloadUrl${index + 1}`] = item;
          }
        });
      }
      this.setState({
        ...obj
      });
    });
  }

  componentWillUnmount() {
    clearTimeout(timeOut);
  }

  showUpload = (index) => {
    this.setState({
      [`select${index >= 1 ? index + 1 : ""}`]:
        !this.state[`select${index >= 1 ? index + 1 : ""}`],
      [`error${index >= 1 ? index + 1 : ""}`]: ""
    });
  };

  fileTab = (index, type, tips) => {
    if (tips) {
      return false;
    }
    this.setState({
      [`fileState${index >= 1 ? index + 1 : ""}`]: type,
      [`select${index >= 1 ? index + 1 : ""}`]: false
    });
    if (type == "cloud") {
      this.props.args.cloudFile(1);
      this.setState({
        [`cloudFile${index >= 1 ? index + 1 : ""}`]: true
      });
    } else if (type == "sample") {
      this.setState({
        isFontweight: true,
        isFontweight2: true,
        isFontweight3: true
      });
      this.props.callBackFile(type, "sample", index, []);
    }
  };

  download = (index) => {
    this.setState({
      [`select${index >= 1 ? index + 1 : ""}`]: false
    });
    if (!this.state[`downdloadUrl${index >= 1 ? index + 1 : ""}`]) {
      message.error("示例文件不存在！");
    } else {
      handleFetchPostJson(api.down_sample, {
        sample_file: this.state[`downdloadUrl${index >= 1 ? index + 1 : ""}`]
      }).then((res) => {
        if (res.data.code === 2000) {
          location.href = res.data.sample_url;
        } else {
          message.error("请先登入，然后点击下载！");
        }
      });
    }
  };

  submitImg = () => {
    if (!getTokenFn()) {
      this.props.args.showPopup(1);
      return false;
    }
    this.props.submitImg();
  };

  uploadSetFunction = (index) => {
    const that = this;
    return {
      showUploadList: false,
      accept: ".txt, .csv, .tsv",
      beforeUpload: (file) => {
        var arr = [".txt", ".tsv", ".csv"];
        var name = file.name.substr(file.name.length - 4);
        if (arr.indexOf(name) === -1) {
          that.setState({
            [`error${index >= 1 ? index + 1 : ""}`]: "文件格式不正确！"
          });
          return false;
        } else if (file.size / 1024 / 1024 > 50) {
          that.setState({
            [`error${index >= 1 ? index + 1 : ""}`]: "文件最大不超过50M！"
          });
          return false;
        }
      },
      onError() {
        that.setState({
          [`error${index >= 1 ? index + 1 : ""}`]: "文件上传失败!"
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
                handleFetchPostJson(api.uploadlocal, formData)
                  .then((res) => {
                    if (res.data.code === 2000) {
                      let show_data = res.data.show_data;
                      let dataSource = dataReorganization(
                        show_data.length > 51
                          ? show_data.slice(0, 51)
                          : show_data
                      );
                      dataSource.file_save_path = res.data.file_save_path;
                      this.props.callBackFile(
                        dataSource,
                        "upload",
                        index,
                        res.data
                      );
                      this.setState(
                        {
                          [`error${index >= 1 ? index + 1 : ""}`]:
                            "文件上传成功",
                          [`isFontweight${index >= 1 ? index + 1 : ""}`]: true
                        },
                        () => {
                          timeOut = setTimeout(() => {
                            this.setState({
                              [`error${index >= 1 ? index + 1 : ""}`]: ""
                            });
                          }, 3000);
                        }
                      );
                    } else {
                      this.setState({
                        [`error${index >= 1 ? index + 1 : ""}`]:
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
          .catch(() => {
            message.error("网络错误！");
          });
      }
    };
  };

  handleChange = (value, index_tip) => {
    this.setState(
      {
        tableVisible: value,
        index_tip: index_tip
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
    const {
      uploadFileTile,
      tab,
      submitState,
      children,
      isModalTable,
      isDelete,
      onCancel,
      isToBottom,
      toBottomArr,
      bottomNumber,
      isShow
    } = this.props;
    const { index_tip, tableVisible } = this.state;

    return (
      <div
        className={`chart-data chart-tab-left ${tab === 0 ? " show" : " hide"}`}
        style={isToBottom && { position: "relative" }}
      >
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
        {uploadFileTile.map((item, index) => {
          return (
            <div
              style={
                isToBottom && toBottomArr && toBottomArr.indexOf(index) !== -1
                  ? {
                      height: "84px",
                      marginTop: `${bottomNumber}px`,
                      display: isShow ? "block" : "none"
                    }
                  : { height: "84px" }
              }
              key={index}
            >
              <div className="upload">
                <div
                  className="subtitle"
                  style={{
                    fontWeight: "normal",
                    marginBottom: "10px"
                  }}
                >
                  {item}
                  {isDelete &&
                    (isDelete.indexOf(index) == -1 ? (
                      <span style={{ color: "red" }}>（必传）</span>
                    ) : (
                      <span>（选传）</span>
                    ))}
                </div>
                <div className="upload-item1">
                  <Input
                    value={
                      this.props[
                        `plot_file_path${index >= 1 ? index + 1 : ""}`
                      ] &&
                      this.props[
                        `plot_file_path${index >= 1 ? index + 1 : ""}`
                      ].split("/")[
                        this.props[
                          `plot_file_path${index >= 1 ? index + 1 : ""}`
                        ].split("/").length - 1
                      ]
                    }
                    disabled={true}
                    placeholder="文件上传目录"
                    className="upload-in"
                    style={
                      this.state[
                        `isFontweight${index >= 1 ? index + 1 : ""}`
                      ] && {
                        color: "black"
                      }
                    }
                  />
                  <div
                    onClick={() => this.showUpload(index)}
                    className="upload-btn"
                  >
                    <img src={require("../../../image/upload-icon.png")} />
                    <span>上传</span>
                  </div>
                  {this.props[`plot_file_path${index >= 1 ? index + 1 : ""}`] ==
                  "" ? (
                    <div className="table-btn1">
                      <IconFont icon="icon-check_e" />
                    </div>
                  ) : (
                    <Tooltip placement="top" title="查看数据">
                      <div
                        className="table-btn"
                        onClick={() => this.handleChange(true, index)}
                      >
                        <IconFont icon="icon-check_e" />
                      </div>
                    </Tooltip>
                  )}

                  {isDelete && isDelete.indexOf(index) != -1 && (
                    <Tooltip placement="top" title="清空文件">
                      <div
                        onClick={() => this.props.clearFile(index)}
                        style={{
                          position: "absolute",
                          top: "31px",
                          left: "209px",
                          background: "#ffffff",
                          height: "32px",
                          lineHeight: "32px",
                          textAlign: "center",
                          width: 35
                        }}
                      >
                        <IconFont
                          icon="icon-delete"
                          style={{
                            fontSize: "18px",
                            cursor: "pointer"
                          }}
                        />
                      </div>
                    </Tooltip>
                  )}
                </div>
                {/* 上传方式 */}
                <div
                  className={`upload-item2${
                    this.state[`select${index >= 1 ? index + 1 : ""}`]
                      ? " show"
                      : " hide"
                  }`}
                >
                  <div className="top">
                    {/* 本地上传 */}
                    <div
                      onClick={() => this.fileTab(index, "local")}
                      className={`local-box${
                        storageFn("token") ? " local-hover" : " not-allowed"
                      }`}
                    >
                      <Upload
                        disabled={storageFn("token") ? false : true}
                        {...this.uploadSetFunction(index)}
                      >
                        <div
                          className={`local${
                            this.state[
                              `fileState${index >= 1 ? index + 1 : ""}`
                            ] === "local"
                              ? " s-local"
                              : ""
                          }`}
                        ></div>
                        <div
                          className={`local-txt${
                            this.props[
                              `fileState${index >= 1 ? index + 1 : ""}`
                            ] === "local"
                              ? " file-active"
                              : ""
                          }`}
                        >
                          本地文件
                        </div>
                      </Upload>
                    </div>
                    {/* 云端文件 */}
                    <div
                      onClick={() =>
                        this.fileTab(
                          index,
                          "cloud",
                          isToBottom &&
                            toBottomArr &&
                            toBottomArr.indexOf(index) !== -1 &&
                            true
                        )
                      }
                      className={`cloud-box${
                        storageFn("token") ? " cloud-hover" : " not-allowed"
                      }`}
                      style={
                        isToBottom &&
                        toBottomArr &&
                        toBottomArr.indexOf(index) !== -1
                          ? {
                              cursor: "not-allowed"
                            }
                          : {}
                      }
                    >
                      <div
                        className={`cloud${
                          this.props[
                            `fileState${index >= 1 ? index + 1 : ""}`
                          ] === "cloud"
                            ? " s-cloud"
                            : ""
                        }`}
                      ></div>
                      <div
                        className={`cloud-txt${
                          this.props[
                            `fileState${index >= 1 ? index + 1 : ""}`
                          ] === "cloud"
                            ? " file-active"
                            : ""
                        }`}
                      >
                        云端文件
                      </div>
                    </div>
                    {/* 示例文件 */}
                    <div
                      onClick={() =>
                        this.fileTab(
                          index,
                          "sample",
                          isToBottom &&
                            toBottomArr &&
                            toBottomArr.indexOf(index) !== -1 &&
                            true
                        )
                      }
                      className="example-box"
                      style={
                        isToBottom &&
                        toBottomArr &&
                        toBottomArr.indexOf(index) !== -1
                          ? {
                              cursor: "not-allowed"
                            }
                          : {}
                      }
                    >
                      <div
                        className={`example${
                          this.props[
                            `fileState${index >= 1 ? index + 1 : ""}`
                          ] === "sample"
                            ? " s-example"
                            : ""
                        }`}
                      ></div>
                      <div
                        className={`example-txt${
                          this.props[
                            `fileState${index >= 1 ? index + 1 : ""}`
                          ] === "sample"
                            ? " file-active"
                            : ""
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
                      onClick={() => this.download(index)}
                      className={
                        this.state[`downdloadUrl${index >= 1 ? index + 1 : ""}`]
                          ? ""
                          : "hide"
                      }
                    >
                      (下载示例)
                    </a>
                  </div>
                </div>
              </div>
              <div
                className={`file-err${
                  this.state[`error${index >= 1 ? index + 1 : ""}`] ==
                  "文件上传成功"
                    ? " success-color"
                    : ""
                }`}
              >
                {this.state[`error${index >= 1 ? index + 1 : ""}`]}
              </div>
            </div>
          );
        })}

        <div> {children}</div>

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
          title={
            uploadFileTile[index_tip]
              ? uploadFileTile[index_tip]
              : "查看数据文件"
          }
          visible={tableVisible}
          onCancel={() => this.handleChange(false, index_tip)}
          width="750px"
          footer={null}
          wrapClassName="upload-table-container"
        >
          <div className="table-paginaion-container">
            <div
              className={`table-container ${
                this.props[`columns${index_tip >= 1 ? index_tip + 1 : ""}`]
                  .length !== 0
                  ? "table-container-border-false"
                  : ""
              }`}
              id="table-container"
            >
              <Table
                pagination={false}
                bordered={true}
                columns={
                  this.props[`columns${index_tip >= 1 ? index_tip + 1 : ""}`]
                }
                dataSource={
                  this.props[`data${index_tip >= 1 ? index_tip + 1 : ""}`]
                }
                align="center"
                rowKey={(record, indexs) => `tableKey${indexs}`}
              />
            </div>
          </div>
        </Modal>

        <div
          className="submit-box"
          style={
            isToBottom
              ? {
                  position: "absolute",
                  top: "260px",
                  left: "170px"
                }
              : {}
          }
        >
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

export default ReconstructionMultipleUploadComponent;
