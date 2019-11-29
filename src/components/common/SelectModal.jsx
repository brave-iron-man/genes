import React, { Component } from "react";
import { Upload } from "antd";
import SelectModalHOC from "./HOC/SelectModalHOC";
import "../../style/selectModal";
const accept = ".txt, .csv, .tsv";
class SelectModal extends Component {
  state = {
    tab: -1
  };
  accept = this.props.accept || accept;

  // 文件选择切换
  tab = index => {
    switch (index) {
      case 0:
        this.tabFn(index);
        break;
      case 1:
        this.tabFn(index);
        this.props.cloudFile({
          bool: true,
          name: this.props.name
        });
        break;
      case 2:
        this.tabFn(index);
        this.props.cloudFile({
          tag: this.props.sample
        });
        break;
    }
  };
  tabFn = index => {
    this.setState(() => ({
      tab: index
    }));
  };

  render() {
    return (
      <div className={`select-modal${this.props.visible ? " show" : " hide"}`}>
        <div className="sm-top">
          {/* 本地上传 */}
          <div onClick={() => this.tab(0)} className="smt-local">
            <Upload
              accept={this.props.accept}
              disabled={this.props.disabled}
              // beforeUpload={this.beforeUpload}
              // onChange={this.fileChange}
              {...this.props.upload}
              // showUploadList={false}
              // action="https://www.mocky.io/v2/5cc8019d300000980a055e76"
              // accept=".gz, .fq, .fastq"
              // accept={this.accept}
            >
              <div
                className={`smt-local-img${
                  this.state.tab ? "" : " smt-local-img-hover"
                }`}
              ></div>
              <div
                className={`smt-local-txt${
                  this.state.tab ? "" : " smt-file-active"
                }`}
              >
                本地文件
              </div>
            </Upload>
          </div>
          {/* 云端文件 */}
          <div onClick={() => this.tab(1)} className="smt-cloud">
            <div
              className={`smt-cloud-img${
                this.state.tab === 1 ? " smt-cloud-img-hover" : ""
              }`}
            ></div>
            <div
              className={`smt-cloud-txt${
                this.state.tab === 1 ? " smt-file-active" : ""
              }`}
            >
              云端文件
            </div>
          </div>
          {/* 示例文件 */}
          <div onClick={() => this.tab(2)} className="smt-example">
            <div
              className={`smt-example-img${
                this.state.tab === 2 ? " smt-example-img-hover" : ""
              }`}
            ></div>
            <div
              className={`smt-example-txt${
                this.state.tab === 2 ? " smt-file-active" : ""
              }`}
            >
              示例文件
            </div>
          </div>
        </div>
        <div className="sm-bottom">
          <div className="sm-bottom-item1">支持文件类型：</div>
          <div className="sm-bottom-item2">{this.props.filesType}</div>
        </div>
      </div>
    );
  }
}
export default SelectModalHOC(SelectModal);
