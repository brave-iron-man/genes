import React, { Component } from "react";
import { Input, Table, Upload, message } from "antd";
import api from "../../../fetch/fetch";
import { handleFetchPostJson } from "../../../request/request";
import { storageFn } from "../../../utils/utils";
import "../../../style/pca3d";

class UploadfileThree extends Component {
  constructor(...props) {
    super(...props);
    this.state = {
      tableIndex: "first"
    };
  }

  //切换数据表格
  tabBable = index => {
    this.setState({
      tableIndex: index
    });
  };

  /**
   *
   *
   *
   *
   *
   *
   * ***/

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
          window.location.href = res.data.sample_url;
        } else {
          message.error("示例文件不存在！");
        }
      });
    }
  };

  /***
   *
   *
   *
   *
   *  分割线
   *
   *
   *
   *
   * **/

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
          window.location.href = res.data.sample_url;
        } else {
          message.error("示例文件不存在！");
        }
      });
    }
  };

  /**
   *
   *
   *
   *
   *
   *
   *
   *
   *
   *
   * **/

  showUpload3 = () => {
    this.props.showUpload3();
  };

  fileTab3 = value => {
    this.props.fileTab3(value);
  };

  beforeUpload3 = value => {
    this.props.beforeUpload3(value);
  };

  fileChange3 = value => {
    this.props.fileChange3(value);
  };

  download3 = () => {
    if (!this.props.downloadUrl3) {
      message.error("示例文件不存在！");
    } else {
      handleFetchPostJson(api.down_sample, {
        sample_file: this.props.downloadUrl3
      }).then(res => {
        if (res.data.code === 2000) {
          window.location.href = res.data.sample_url;
        } else {
          message.error("示例文件不存在！");
        }
      });
    }
  };

  /******
   *
   *
   *
   *
   *
   * ***/

  submitImg = () => {
    this.props.submitImg();
  };

  render() {
    return (
      <div
        className={`chart-data chart-tab-left ${
          this.props.tab === 0 ? " show" : " hide"
        }`}
      >
        <div>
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
                因子文件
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
                    {...this.props.uploadProps2}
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

        {/*
        
        
        
        
        
        
        
        */}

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
                分组文件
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
                  this.props.plot_file_path3 &&
                  this.props.plot_file_path3.split("/")[
                    this.props.plot_file_path3.split("/").length - 1
                  ]
                }
                disabled={true}
                placeholder="文件上传目录"
                className="upload-in"
                style={
                  this.props.isFontweight3
                    ? { color: "black", width: "180px" }
                    : { width: "180px" }
                }
              />
              <div onClick={this.showUpload3} className="upload-btn">
                <img src={require("../../../image/upload-icon.png")} alt="" />
                <span>文件上传</span>
              </div>
            </div>
            {/* 上传方式 */}
            <div
              className={`upload-item2${
                this.props.select3 ? " show" : " hide"
              }`}
            >
              <div className="top">
                {/* 本地上传 */}
                <div
                  onClick={() => this.fileTab3(1)}
                  className={`local-box${
                    storageFn("token") ? " local-hover" : " not-allowed"
                  }`}
                >
                  <Upload
                    disabled={storageFn("token") ? false : true}
                    {...this.props.uploadProps3}
                  >
                    <div
                      className={`local${
                        this.props.fileState3 === 1 ? " s-local" : ""
                      }`}
                    ></div>
                    <div
                      className={`local-txt${
                        this.props.fileState3 === 1 ? " file-active" : ""
                      }`}
                    >
                      本地文件
                    </div>
                  </Upload>
                </div>
                {/* 云端文件 */}
                <div
                  onClick={() => this.fileTab3(2)}
                  className={`cloud-box${
                    storageFn("token") ? " cloud-hover" : " not-allowed"
                  }`}
                >
                  <div
                    className={`cloud${
                      this.props.fileState3 === 2 ? " s-cloud" : ""
                    }`}
                  ></div>
                  <div
                    className={`cloud-txt${
                      this.props.fileState3 === 2 ? " file-active" : ""
                    }`}
                  >
                    云端文件
                  </div>
                </div>
                {/* 示例文件 */}
                <div onClick={() => this.fileTab3(3)} className="example-box">
                  <div
                    className={`example${
                      this.props.fileState3 === 3 ? " s-example" : ""
                    }`}
                  ></div>
                  <div
                    className={`example-txt${
                      this.props.fileState3 === 3 ? " file-active" : ""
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
                  onClick={this.download3}
                  className={this.props.downloadUrl3 ? "" : "hide"}
                >
                  (下载示例)
                </a>
              </div>
            </div>
          </div>
          <div
            className={`file-err${
              this.props.uploadState3 ? " success-color" : ""
            }`}
            style={{
              position: "relative",
              top: "-10px",
              left: "70px",
              display: "inline-block"
            }}
          >
            {this.props.error3}
          </div>
        </div>

        {/*
        
        
        
        
        
        */}

        {/* 查看数据 */}
        <div className="subtitle" style={{ marginTop: "-15px" }}>
          查看数据
        </div>

        <ul className="table-ul" style={{ marginTop: "-10px" }}>
          <li
            onClick={() => this.tabBable("first")}
            className={`${
              this.state.tableIndex == "first" ? "table-active" : ""
            }`}
          >
            数据文件
          </li>
          <li
            onClick={() => this.tabBable("second")}
            className={`${
              this.state.tableIndex == "second" ? "table-active" : ""
            }`}
          >
            因子文件
          </li>
          <li
            onClick={() => this.tabBable("third")}
            className={`${
              this.state.tableIndex == "third" ? "table-active" : ""
            }`}
          >
            分组文件
          </li>
        </ul>
        <div
          className={`table${
            this.state.tableIndex == "first" ? " show" : " hide"
          }`}
        >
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
          className={`table${
            this.state.tableIndex == "second" ? " show" : " hide"
          }`}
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

        <div
          className={`table${
            this.state.tableIndex == "third" ? " show" : " hide"
          }`}
        >
          <Table
            className={`${
              this.props.columns3.length === 1
                ? "table-one"
                : this.props.columns3.length === 2
                ? "table-two"
                : this.props.columns3.length === 3
                ? "table-three"
                : ""
            }`}
            pagination={false}
            scroll={{ x: 384, y: 197 }}
            bordered={true}
            columns={this.props.columns3}
            dataSource={this.props.data3}
            align="center"
            rowKey={(record, index) => `tableKey${index}`}
          />
        </div>
        {/* 


fengexian


        */}
        {/* 提交绘图 */}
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
      </div>
    );
  }
}

export default UploadfileThree;
