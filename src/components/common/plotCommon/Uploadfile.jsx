import React, { Component } from "react";
import { Input, Table, Upload, message, Tooltip, Icon } from "antd";
import api from "../../../fetch/fetch";
import { handleFetchPostJson, handleFetchGet } from "../../../request/request";
import { storageFn } from "../../../utils/utils";
import YunbeiCountContainer from "./YunbeiCountContainer";
import "../../../style/pca3d";

class Uploadfile extends Component {
  constructor(props) {
    super(props);
    this.state = {
      tableIndex: 0
    };
  }

  tabBable = index => {
    this.setState(() => ({
      tableIndex: index
    }));
  };

  showUpload = () => {
    this.props.showUpload();
  };

  fileTab = value => {
    this.props.fileTab(value);
  };

  beforeUpload = value => {
    this.props.beforeUpload(value);
  };

  fileChange = value => {
    this.props.fileChange(value);
  };

  download = () => {
    if (!this.props.downloadUrl) {
      message.error("示例文件不存在！");
    } else {
      handleFetchPostJson(api.down_sample, {
        sample_file: this.props.downloadUrl
      }).then(res => {
        if (res.data.code === 2000) {
          location.href = res.data.sample_url;
        } else {
          message.error("请先登入，然后点击下载！");
        }
      });
    }
  };

  showUpload2 = () => {
    this.props.showUpload2();
  };

  fileTab2 = value => {
    this.props.fileTab2(value);
  };

  beforeUpload2 = value => {
    this.props.beforeUpload2(value);
  };

  fileChange2 = value => {
    this.props.fileChange2(value);
  };

  download2 = () => {
    if (!this.props.downloadUrl2) {
      message.error("示例文件不存在！");
    } else {
      handleFetchPostJson(api.down_sample, {
        sample_file: this.props.downloadUrl2
      }).then(res => {
        if (res.data.code === 2000) {
          location.href = res.data.sample_url;
        } else {
          message.error("请先登入，然后点击下载！");
        }
      });
    }
  };

  submitImg = () => {
    this.props.submitImg();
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
          that.props.callBackFile(
            { error: "文件格式不正确！" },
            false,
            "first_props"
          );
          return false;
        } else if (file.size / 1024 / 1024 > 50) {
          that.props.callBackFile(
            { error: "文件最大不超过50M！" },
            false,
            "first_props"
          );
          return false;
        }
      },
      onError: () => {
        that.props.callBackFile(
          { error: "文件上传失败" },
          false,
          "first_props"
        );
      },
      customRequest: ({ file, onError }) => {
        handleFetchGet(api.storage).then(res => {
          if (res.data.code === 2000) {
            let storage =
              res.data.storage.indexOf("M") !== -1
                ? res.data.storage.replace(/M/, "") / 1024
                : Number(res.data.storage.replace(/G/, ""));
            let storageAll = Number(res.data.total_storage.replace(/G/, ""));
            if (storage + 0.2 + file.size / 1024 / 1024 / 1024 <= storageAll) {
              const formData = new FormData();
              formData.append("localfile", file);
              handleFetchPostJson("plot/uploadlocal/", formData)
                .then(res => {
                  if (res.data.code === 2000) {
                    this.props.callBackFile(res.data, true, "first_props");
                  } else {
                    this.props.callBackFile(
                      {
                        error:
                          (res && res.data && res.data.message) ||
                          "文件格式有问题，请重新上传！"
                      },
                      false,
                      "first_props"
                    );
                  }
                })
                .catch(onError);
            } else {
              message.error("存储空间已达上限！");
            }
          }
        });
      }
    };

    const uploadProps2 = {
      showUploadList: false,
      accept: ".txt, .csv, .tsv",
      beforeUpload: file => {
        var arr = [".txt", ".tsv", ".csv"];
        var name = file.name.substr(file.name.length - 4);
        if (arr.indexOf(name) === -1) {
          that.props.callBackFile(
            {
              error: "文件格式不正确！"
            },
            false,
            "second_props"
          );
          return false;
        } else if (file.size / 1024 / 1024 > 50) {
          that.props.callBackFile(
            {
              error: "文件最大不超过50M！"
            },
            false,
            "second_props"
          );
          return false;
        }
      },
      onError: () => {
        that.props.callBackFile(
          {
            error: "文件上传失败"
          },
          false,
          "second_props"
        );
      },
      customRequest: ({ file, onError }) => {
        handleFetchGet(api.storage).then(res => {
          if (res.data.code === 2000) {
            let storage =
              res.data.storage.indexOf("M") !== -1
                ? res.data.storage.replace(/M/, "") / 1024
                : Number(res.data.storage.replace(/G/, ""));
            let storageAll = Number(res.data.total_storage.replace(/G/, ""));
            if (storage + 0.2 + file.size / 1024 / 1024 <= storageAll) {
              const formData = new FormData();
              formData.append("localfile", file);
              handleFetchPostJson("plot/uploadlocal/", formData)
                .then(res => {
                  if (res.data.code === 2000) {
                    this.props.callBackFile(res.data, true, "second_props");
                  } else {
                    this.props.callBackFile(
                      {
                        error:
                          (res && res.data && res.data.message) ||
                          "文件格式有问题，请重新上传！"
                      },
                      false,
                      "second_props"
                    );
                  }
                })
                .catch(onError);
            } else {
              message.error("存储空间已达上限！");
            }
          }
        });
      }
    };
    const titleNode = (
      <div>
        <p>1.列名不能为纯数字、不要包含中文、逗号、空格或者其它特殊符号；</p>
        <p>2.数据中不能包含重复行名；</p>
        <p>3.数据要求都是数值型。 </p>
        <p>4.数据至少要2行2列。</p>
      </div>
    );
    return (
      <div
        className={`chart-data chart-tab-left ${
          this.props.tab === 0 ? " show" : " hide"
        }`}
      >
        <div style={{ height: "80px" }}>
          <div className="upload" style={{ marginTop: "-10px" }}>
            <div className="upload-item1">
              <div
                className="subtitle"
                style={{
                  marginRight: "20px",
                  position: "relative",
                  top: "8px"
                }}
              >
                数据文件
                {/* <span
                  style={{
                    position: "absolute",
                    right: "-8px",
                    top: "2px",
                    color: "red"
                  }}
                >
                  *
                </span> */}
              </div>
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
                style={
                  this.props.isFontweight
                    ? { color: "black", width: "180px" }
                    : { width: "180px" }
                }
              />
              <div onClick={this.showUpload} className="upload-btn">
                <img src={require("../../../image/upload-icon.png")} alt="" />
                <span>文件上传</span>
              </div>
            </div>
            {/* 上传方式 */}
            <div
              className={`upload-item2${this.props.select ? " show" : " hide"}`}
            >
              <div className="top">
                {/* 本地上传 */}
                <div
                  onClick={() => this.fileTab(1)}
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
                        this.props.fileState === 1 ? " s-local" : ""
                      }`}
                    ></div>
                    <div
                      className={`local-txt${
                        this.props.fileState === 1 ? " file-active" : ""
                      }`}
                    >
                      本地文件
                    </div>
                  </Upload>
                </div>
                {/* 云端文件 */}
                <div
                  onClick={() => this.fileTab(2)}
                  className={`cloud-box${
                    storageFn("token") ? " cloud-hover" : " not-allowed"
                  }`}
                >
                  <div
                    className={`cloud${
                      this.props.fileState === 2 ? " s-cloud" : ""
                    }`}
                  ></div>
                  <div
                    className={`cloud-txt${
                      this.props.fileState === 2 ? " file-active" : ""
                    }`}
                  >
                    云端文件
                  </div>
                </div>
                {/* 示例文件 */}
                <div onClick={() => this.fileTab(3)} className="example-box">
                  <div
                    className={`example${
                      this.props.fileState === 3 ? " s-example" : ""
                    }`}
                  ></div>
                  <div
                    className={`example-txt${
                      this.props.fileState === 3 ? " file-active" : ""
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
                  className={this.props.downloadUrl ? "" : "hide"}
                >
                  (下载示例)
                </a>
              </div>
            </div>
          </div>
          <div
            className={`file-err${
              this.props.uploadState ? " success-color" : ""
            }`}
            style={{
              position: "relative",
              top: "-10px",
              left: "70px",
              display: "inline-block"
            }}
          >
            {this.props.error}
          </div>
        </div>

        {/* 
        
        */}

        <div style={{ height: "80px" }}>
          <div className="upload" style={{ marginTop: "-15px" }}>
            <div className="upload-item1">
              <div
                className="subtitle"
                style={{
                  marginRight: "20px",
                  position: "relative",
                  top: "8px"
                }}
              >
                分组文件
              </div>
              <Input
                value={
                  this.props.plot_file_path2 &&
                  this.props.plot_file_path2.split("/")[
                    this.props.plot_file_path2.split("/").length - 1
                  ]
                }
                disabled={true}
                placeholder="文件上传目录"
                className="upload-in"
                style={
                  this.props.isFontweight2
                    ? { color: "black", width: "180px" }
                    : { width: "180px" }
                }
              />
              <div onClick={this.showUpload2} className="upload-btn">
                <img src={require("../../../image/upload-icon.png")} alt="" />
                <span>文件上传</span>
              </div>
            </div>
            {/* 上传方式 */}
            <div
              className={`upload-item2${
                this.props.select2 ? " show" : " hide"
              }`}
            >
              <div className="top">
                {/* 本地上传 */}
                <div
                  onClick={() => this.fileTab2(1)}
                  className={`local-box${
                    storageFn("token") ? " local-hover" : " not-allowed"
                  }`}
                >
                  <Upload
                    disabled={storageFn("token") ? false : true}
                    {...uploadProps2}
                  >
                    <div
                      className={`local${
                        this.props.fileState2 === 1 ? " s-local" : ""
                      }`}
                    ></div>
                    <div
                      className={`local-txt${
                        this.props.fileState2 === 1 ? " file-active" : ""
                      }`}
                    >
                      本地文件
                    </div>
                  </Upload>
                </div>
                {/* 云端文件 */}
                <div
                  onClick={() => this.fileTab2(2)}
                  className={`cloud-box${
                    storageFn("token") ? " cloud-hover" : " not-allowed"
                  }`}
                >
                  <div
                    className={`cloud${
                      this.props.fileState2 === 2 ? " s-cloud" : ""
                    }`}
                  ></div>
                  <div
                    className={`cloud-txt${
                      this.props.fileState2 === 2 ? " file-active" : ""
                    }`}
                  >
                    云端文件
                  </div>
                </div>
                {/* 示例文件 */}
                <div onClick={() => this.fileTab2(3)} className="example-box">
                  <div
                    className={`example${
                      this.props.fileState2 === 3 ? " s-example" : ""
                    }`}
                  ></div>
                  <div
                    className={`example-txt${
                      this.props.fileState2 === 3 ? " file-active" : ""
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
                  onClick={this.download2}
                  className={this.props.downloadUrl2 ? "" : "hide"}
                >
                  (下载示例)
                </a>
              </div>
            </div>
          </div>
          <div
            className={`file-err${
              this.props.uploadState2 ? " success-color" : ""
            }`}
            style={{
              position: "relative",
              top: "-10px",
              left: "70px",
              display: "inline-block"
            }}
          >
            {this.props.error2}
          </div>
        </div>

        {/* 查看数据 */}
        <div className="subtitle" style={{ marginTop: "-15px" }}>
          查看数据
          {this.props.isHeatmap ? (
            <Tooltip placement="top" title={titleNode}>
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
          ) : (
            <Tooltip placement="top" title="下框仅展示部分上传数据">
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
          )}
        </div>

        <ul className="table-ul" style={{ marginTop: "-10px" }}>
          <li
            onClick={() => this.tabBable(0)}
            className={`${!this.state.tableIndex ? "table-active" : ""}`}
          >
            数据文件
          </li>
          <li
            onClick={() => this.tabBable(1)}
            className={`${this.state.tableIndex === 1 ? "table-active" : ""}`}
          >
            分组文件
          </li>
        </ul>
        <div className={`table${!this.state.tableIndex ? " show" : " hide"}`}>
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

        <div
          className={`table${this.state.tableIndex === 1 ? " show" : " hide"}`}
        >
          <Table
            className={`${
              this.props.columns2.length === 1
                ? "table-one"
                : this.props.columns2.length === 2
                ? "table-two"
                : this.props.columns2.length === 3
                ? "table-three"
                : ""
            }`}
            pagination={false}
            scroll={{ x: 384, y: 197 }}
            bordered={true}
            columns={this.props.columns2}
            dataSource={this.props.data2}
            align="center"
            rowKey={(record, index) => `tableKey${index}`}
          />
        </div>
        {/* 

        */}
        {/* 提交绘图 */}
        <div className="submit-box" style={{ paddingBottom: "15px" }}>
          <YunbeiCountContainer />
          {this.props.submitTxt.length > 4 ? (
            <div className="submit linear-gradient-btn-hover">
              {this.props.submitTxt}
            </div>
          ) : this.props.submitState === 2 ? (
            <div
              className={`submit linear-gradient-btn"
              }`}
            >
              {this.props.submitTxt}
            </div>
          ) : (
            <div
              onClick={this.submitImg}
              className={`submit${
                this.props.submitState
                  ? " submit-disable"
                  : " linear-gradient-btn-hover"
              }`}
            >
              {this.props.submitTxt}
            </div>
          )}
        </div>
      </div>
    );
  }
}

export default Uploadfile;
