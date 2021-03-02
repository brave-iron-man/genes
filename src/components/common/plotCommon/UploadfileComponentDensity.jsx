import React, { Component } from "react";
import { Input, Table, Upload, Select, message, Tooltip, Icon } from "antd";
import api from "../../../fetch/fetch";
import { handleFetchPostJson, handleFetchGet } from "../../../request/request";
import { storageFn } from "../../../utils/utils";

const { Option } = Select;

class UploadfileComponentOther extends Component {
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

  submitImg = () => {
    this.props.submitImg();
  };

  selectGroup = value => {
    this.props.selectGroup(value);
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
  render() {
    const uploadProps = {
      showUploadList: false,
      accept: ".txt, .csv, .tsv",
      beforeUpload: file => {
        var arr = [".txt", ".tsv", ".csv"];
        var name = file.name.substr(file.name.length - 4);
        if (arr.indexOf(name) === -1) {
          this.props.callBackFile({ error: "文件格式不正确！" }, false);
          return false;
        } else if (file.size / 1024 / 1024 > 2) {
          this.props.callBackFile({ error: "文件最大不超过2M！" }, false);
          return false;
        }
      },
      onError() {
        this.props.callBackFile({ error: "文件上传失败" }, false);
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
              if (storage + 0.2 + file.size / 1024 / 1024 <= storageAll) {
                const formData = new FormData();
                formData.append("localfile", file);
                handleFetchPostJson("plot/uploadlocal/", formData)
                  .then(res => {
                    if (res.data.code === 2000) {
                      this.props.callBackFile(res.data, true);
                    } else {
                      this.props.callBackFile(
                        {
                          error:
                            (res && res.data && res.data.message) ||
                            "文件格式有问题，请重新上传！"
                        },
                        false
                      );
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

        <div>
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
                分组信息
              </div>

              <Select
                value={this.props.groupValue}
                style={{ width: "310px" }}
                onChange={value => this.selectGroup(value)}
                className="uploadfile-violin"
              >
                <Option value="none">请选择</Option>
                <Option value="false">数据不含分组</Option>
                <Option value="true">第一列为分组</Option>
              </Select>
            </div>
          </div>
        </div>

        <div className="subtitle" style={{ marginTop: "15px" }}>
          查看数据
          {this.props.isVolcan ? (
            <Tooltip
              placement="top"
              title="请输入三列数据，第三列为Pvalue或者adjustPvalue"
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
          ) : null}
        </div>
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

        {this.props.isCorrelation ? (
          <div className="submit-box">
            <div
              onClick={this.submitImg}
              className={`submit${
                this.props.submitState === 2
                  ? " submit-disable"
                  : this.props.submitState === 1
                  ? " linear-gradient-btn"
                  : " linear-gradient-btn-hover"
              }`}
            >
              {this.props.submitTxt}
            </div>
          </div>
        ) : (
          <div className="submit-box" style={{ paddingBottom: "15px" }}>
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
        )}
      </div>
    );
  }
}

export default UploadfileComponentOther;
