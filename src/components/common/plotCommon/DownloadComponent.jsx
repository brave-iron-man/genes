import React, { Component } from "react";

class DownloadComponent extends Component {
  downloadFn = () => {
    this.props.downloadFn();
  };

  downloadFile = value => {
    this.props.downloadFile(value);
  };

  render() {
    return (
      <div
        className={`download${
          this.props.submitState === 2 ? " show" : " hide"
        }`}
      >
        <div className="download-btn">
          <img
            src={require("../../../image/download.png")}
            onClick={this.downloadFn}
            className="download-btn-child"
            alt=""
          />
        </div>
        <ul
          className={`download-ul${
            this.props.downloadState ? " show" : " hide"
          }`}
        >
          <li>
            <span
              onClick={() => this.downloadFile(0)}
              className={`${!this.props.fileIndex ? "download-active" : ""}`}
            >
              PDF文件
            </span>
          </li>
          <li>
            <span
              onClick={() => this.downloadFile(1)}
              className={`${
                this.props.fileIndex === 1 ? "download-active" : ""
              }`}
            >
              PNG图片
            </span>
          </li>
          <li>
            <span
              onClick={() => this.downloadFile(2)}
              className={`${
                this.props.fileIndex === 2 ? "download-active" : ""
              }`}
            >
              SVG文件
            </span>
          </li>
          {this.props.isEPS ? (
            <li>
              <span
                onClick={() => this.downloadFile(3)}
                className={`${
                  this.props.fileIndex === 3 ? "download-active" : ""
                }`}
              >
                EPS文件
              </span>
            </li>
          ) : null}

          <li>
            <span
              onClick={() => this.downloadFile(4)}
              className={`print${
                this.props.fileIndex === 4 ? " download-active" : ""
              }`}
            >
              打印图表
            </span>
          </li>
        </ul>
      </div>
    );
  }
}

export default DownloadComponent;
