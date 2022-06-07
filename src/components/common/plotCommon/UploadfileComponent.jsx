import React, { Component } from "react";
import { Input, Table, Upload, message, Tooltip, Icon } from "antd";
import api from "../../../fetch/fetch";
import { handleFetchPostJson } from "../../../request/request";
import YunbeiCountContainer from "./YunbeiCountContainer";
import { storageFn } from "../../../utils/utils";

class UploadfileComponent extends Component {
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
          message.error(
            `${
              data.message
                ? data.message
                : localStorage.getItem("token")
                ? "示例文件不存在！"
                : "请先登入，然后点击下载！"
            }`
          );
        }
      });
    }
  };
  render() {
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
              style={this.props.isFontweight ? { color: "black" } : null}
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
                  {...this.props.uploadProps}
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
        >
          {this.props.error}
        </div>
        {/* 查看数据 */}
        <div className="subtitle">
          查看数据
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

        <div className="submit-box">
          <YunbeiCountContainer />
          {!this.props.isElse ? (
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

export default UploadfileComponent;
