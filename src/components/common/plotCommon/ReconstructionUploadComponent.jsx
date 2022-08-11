import React, { Component } from "react";
import { Input, Table, Upload, message, Tooltip, Icon } from "antd";
import api from "../../../fetch/fetch";
import { handleFetchPostJson, handleFetchGet } from "../../../request/request";
import {
  getShowTableResponse,
  getShowTable
} from "../../../utils/getShowTable";
import { IconFontSymbol } from "../IconFontComponent";
import { getTokenFn } from "../analysisCommon/FormComponent";
import { dataReorganization } from "../../../utils/tableMethods";
import { storageFn } from "../../../utils/utils";
import cloudApi from "../../../fetch/newCloudPlot";
import YunbeiCountContainer from "./YunbeiCountContainer";
import "../../../style/plotComponent";

class ReconstructionUploadComponent extends Component {
  constructor(props) {
    super(props);
    this.state = {
      select: false,
      fileState: "",
      error: "",
      cloudFile: false,
      downdloadUrl: ""
    };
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
    handleFetchGet(cloudApi[location.pathname.split("/")[2]]).then(res => {
      if (res.data.code === 2000) {
        if (res.data.data) {
          this.setState({
            downdloadUrl: res.data.data.data_path
          });
        } else {
          if (res.data.data_file) {
            this.setState({
              downdloadUrl: res.data.data_file.file_path
                ? res.data.data_file.file_path
                : res.data.data_file.path
            });
          } else {
            if (res.data.input_demo) {
              this.setState({
                downdloadUrl: res.data.input_demo.path
              });
            } else {
              this.setState({
                downdloadUrl: res.data.file_data.data_path
              });
            }
          }
        }
      }
    });
  }

  getCloudData = path => {
    getShowTableResponse(path).then(res => {
      let obj = getShowTable(res);
      obj.file_save_path = path;
      this.props.callBackFile(obj, "cloud", res.data);
      this.setState(
        {
          error: "文件上传成功"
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

  render() {
    const that = this;
    const uploadProps = {
      showUploadList: false,
      accept: ".txt, .csv, .tsv",
      beforeUpload: file => {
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
                handleFetchPostJson("plot/uploadlocal/", formData)
                  .then(res => {
                    if (res.data.code === 2000) {
                      const show_data = res.data.show_data;
                      const dataSource = dataReorganization(
                        show_data.length > 51
                          ? show_data.slice(0, 51)
                          : show_data
                      );
                      dataSource.file_save_path = res.data.file_save_path;
                      this.props.callBackFile(dataSource, "upload", res.data);
                      this.setState({ error: "文件上传成功" }, () => {
                        this.timeOut = setTimeout(() => {
                          this.setState({
                            error: ""
                          });
                        }, 3000);
                      });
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
    return (
      <div
        className={`chart-data chart-tab-left ${
          !this.props.tab ? " show" : " hide"
        }`}
      >
        <div className="subtitle">上传文件</div>
        <div className="upload">
          <div className="upload-item1">
            <Input
              value={
                this.props.plot_file_path &&
                this.props.plot_file_path.split("/")[
                  this.props.plot_file_path.split("/").length - 1
                ]
              }
              disabled={true}
              placeholder="文件上传目录"
              className="upload-in"
              // style={this.props.isFontweight ? { color: "black" } : null}
            />
            <div onClick={this.showUpload} className="upload-btn">
              <img src={require("../../../image/upload-icon.png")} alt="" />
              <span>文件上传</span>
            </div>
          </div>
          {/* 上传方式 */}
          <div
            className={`upload-item2${this.state.select ? " show" : " hide"}`}
          >
            <div className="top">
              {/* 本地上传 */}
              <div
                onClick={() => this.fileTab("local")}
                className={`local-box${
                  storageFn("token") ? " local-hover" : " not-allowed"
                }`}
              >
                <Upload
                  disabled={storageFn("token") ? false : true}
                  {...uploadProps}
                >
                  <div
                    className={`local${
                      this.state.fileState === "local" ? " s-local" : ""
                    }`}
                  ></div>
                  <div
                    className={`local-txt${
                      this.state.fileState === "local" ? " file-active" : ""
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
                  storageFn("token") ? " cloud-hover" : " not-allowed"
                }`}
              >
                <div
                  className={`cloud${
                    this.state.fileState === "cloud" ? " s-cloud" : ""
                  }`}
                ></div>
                <div
                  className={`cloud-txt${
                    this.state.fileState === "cloud" ? " file-active" : ""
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
                    this.state.fileState === "sample" ? " s-example" : ""
                  }`}
                ></div>
                <div
                  className={`example-txt${
                    this.state.fileState === "sample" ? " file-active" : ""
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
                className={this.state.downdloadUrl ? "" : "hide"}
              >
                (下载示例)
              </a>
            </div>
          </div>
        </div>
        <div
          className={`file-err${
            this.state.error == "文件上传成功" ? " success-color" : ""
          }`}
        >
          {this.state.error}
        </div>

        <div className="subtitle">
          查看数据
          <Tooltip
            placement="top"
            title={
              this.props.tooltips
                ? this.props.tooltips
                : "下框仅展示部分上传数据"
            }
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
        </div>
        {this.props.isModalTable && (
          <div
            className="file-upload-component-style"
            style={{ marginTop: "-10px" }}
          >
            <div
              onClick={this.props.onCancel}
              className="fu-component-style-modal"
            >
              <IconFontSymbol icon="icon-form1" />
              <span className="fuc-style-modal-txt">查看示例数据</span>
            </div>
          </div>
        )}
        <div className="table">
          <Table
            className={`${
              this.props.columns.length === 1
                ? "table-one"
                : this.props.columns.length === 2
                ? "table-two"
                : this.props.columns.length === 3
                ? "table-three"
                : ""
            }`}
            pagination={false}
            scroll={{ x: 384, y: 197 }}
            bordered={true}
            columns={this.props.columns}
            dataSource={this.props.data}
            align="center"
            rowKey={(record, index) => `tableKey${index}`}
          />
        </div>
        {/* 提交绘图 */}
        <div className="submit-box">
          <YunbeiCountContainer args={this.props.args} />
          {this.props.submitState === 0 && (
            <div
              onClick={this.submitImg}
              className="submit linear-gradient-btn-hover"
            >
              提交绘图
            </div>
          )}
          {this.props.submitState === 1 && (
            <div className="submit submit-disable">提交绘图</div>
          )}
          {this.props.submitState === 2 && (
            <div className="submit linear-gradient-btn">绘图中...</div>
          )}
        </div>
      </div>
    );
  }
}

export default ReconstructionUploadComponent;
