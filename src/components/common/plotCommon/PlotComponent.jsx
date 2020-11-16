import React, { Component } from "react";
import {
  Menu,
  Icon,
  Input,
  Table,
  Select,
  Upload,
  message,
  Tooltip,
  Dropdown
} from "antd";
import { Link } from "react-router-dom";
import $ from "jquery";

import { handleFetchPostJson, handleFetchGet } from "../../../request/request";
import { IconFont, IconFontSymbol } from "./../../common/IconFontComponent";
import { storageFn, fontSizeArr, fontFamilyArr } from "../../../utils/utils";
import { coloArr } from "../../common/analysisCommon/FormComponent";
import { colorRgb } from "../../../utils/tableMethods";
import api from "../../../fetch/fetch";
import "../../../style/plotComponent";

// 云图汇文件上传和表格展示组件
class FileUploadComponent extends Component {
  state = {
    fileState: 0,
    select: false,
    defaultAcceptType: [".txt", ".tsv", ".csv"]
  };
  submitClass = {
    2: " fuc-style-submit--disable",
    0: " linear-gradient-btn-hover",
    1: " linear-gradient-btn"
  };
  columnsClass = {
    1: "fuc-style-table-one",
    2: "fuc-style-table-two",
    3: "fuc-style-table-three"
  };

  componentDidMount() {
    $(document).mouseup(e => {
      let popSelect = $(".fuc-style-upload-way");
      let popBtn = $(".fucs-upload-block-btn");
      if (
        !popSelect.is(e.target) &&
        popSelect.has(e.target).length === 0 &&
        !popBtn.is(e.target) &&
        popBtn.has(e.target).length === 0
      ) {
        this.setState({
          select: false
        });
      }
    });
  }

  // 显示隐藏上传文件弹框
  showHideAlert = () => {
    this.setState(preState => ({
      select: !preState.select
    }));
  };

  // 下载示例文件
  download = () => {
    const { sample_path } = this.props;
    if (!sample_path) {
      message.error("示例文件不存在！");
      return;
    } else {
      handleFetchPostJson(api.down_sample, {
        sample_file: sample_path
      })
        .then(({ data }) => {
          if (data.code === 2000) {
            location.href = data.sample_url;
          } else {
            message.error(
              `${data.message ? data.message : "示例文件不存在！"}`
            );
          }
        })
        .catch(err => {});
    }
  };

  render() {
    const { select, fileState, defaultAcceptType } = this.state;
    const {
      tab,
      error,
      fileTab,
      columns,
      textarea,
      file_type,
      submitTxt,
      submitImg,
      tableHide,
      tooltipTxt,
      submitHide,
      dataSource,
      sample_path,
      submitState,
      uploadState,
      uploadTitle,
      isFontweight,
      textareaHide,
      acceptTypeArr,
      uploadCallback,
      uploadSubtitle,
      plot_file_path,
      tooltipVisible,
      uploadTitleHide,
      dataSourceTitle
    } = this.props;
    const uploadProps = {
      showUploadList: false,
      accept: (acceptTypeArr || defaultAcceptType).join(","),
      beforeUpload: file => {
        const arr =
          (acceptTypeArr && acceptTypeArr.length && acceptTypeArr) ||
          defaultAcceptType;

        const strArr = file.name.split(".");
        if (strArr.length !== 2) {
          uploadCallback("error", "文件名格式不正确！");
          return false;
        } else if (arr.indexOf("." + strArr[strArr.length - 1]) === -1) {
          uploadCallback("error", "文件格式不正确！");
          return false;
        } else if (file.size / 1024 / 1024 > 2) {
          uploadCallback("error", "文件最大不超过2M！");
          return false;
        }
      },
      onError(err) {
        uploadCallback("error", "文件上传失败！");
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
                if (file_type) {
                  formData.append("file_type", file_type);
                }
                handleFetchPostJson(api.uploadlocal, formData)
                  .then(({ data }) => {
                    uploadCallback("response", data);
                  })
                  .catch(onError);
              } else {
                uploadCallback("error", "存储空间已达上限！");
              }
            }
          })
          .catch(err => {
            message.error(err);
          });
      }
    };
    return (
      <div className={`file-upload-component-style ${tab ? " hide" : ""}`}>
        <div
          className={`fu-component-style-title ${
            uploadTitleHide ? " hide" : ""
          }`}
        >
          {uploadTitle || "上传文件"}
        </div>
        <div
          className={`fu-component-style-subtile ${
            uploadSubtitle ? "" : " hide"
          }`}
        >
          {uploadSubtitle}
        </div>
        <div className="fu-component-style-upload">
          <div className="fuc-style-upload-block">
            <Input
              value={
                plot_file_path &&
                plot_file_path.split("/")[plot_file_path.split("/").length - 1]
              }
              disabled={true}
              placeholder="文件上传目录"
              className="fucs-upload-block-input"
              style={isFontweight ? { color: "black" } : null}
            />
            <div onClick={this.showHideAlert} className="fucs-upload-block-btn">
              <img
                src={require("../../../image/upload-icon.png")}
                alt="upload-icon.png"
              />
              <span>文件上传</span>
            </div>
          </div>
          {/* 上传方式 */}
          <div className={`fuc-style-upload-way${select ? " show" : " hide"}`}>
            <div className="fucs-upload-way-top">
              {/* 本地上传 */}
              <div
                onClick={() => {
                  if (storageFn("token")) {
                    // fileTab(1);
                    this.setState({
                      fileState: 1,
                      select: false
                    });
                  }
                }}
                className={`fucsu-way-top-local${
                  storageFn("token") ? " fucsu-way-top-hover" : " not-allowed"
                }`}
              >
                <Upload
                  disabled={storageFn("token") ? false : true}
                  {...uploadProps}
                >
                  <div
                    className={`fucsuw-top-local-img ${
                      fileState === 1 ? " fucsuw-top-local-img--active" : ""
                    }`}
                  ></div>
                  <div
                    className={`fucsuw-top-local-txt fucsu-way-top-txt--common${
                      fileState === 1 ? " fucsu-way-top-txt--active" : ""
                    }`}
                  >
                    本地文件
                  </div>
                </Upload>
              </div>
              {/* 云端文件 */}
              <div
                onClick={() => {
                  if (storageFn("token")) {
                    fileTab(2);
                    this.setState({
                      fileState: 2,
                      select: false
                    });
                  }
                }}
                className={`fucsu-way-top-cloud${
                  storageFn("token") ? " fucsu-way-top-hover" : " not-allowed"
                }`}
              >
                <div
                  className={`fucsuw-top-cloud-img${
                    fileState === 2 ? " fucsuw-top-cloud-img--active" : ""
                  }`}
                ></div>
                <div
                  className={`fucsuw-top-cloud-txt fucsu-way-top-txt--common${
                    fileState === 2 ? " fucsu-way-top-txt--active" : ""
                  }`}
                >
                  云端文件
                </div>
              </div>
              {/* 示例文件 */}
              <div
                onClick={() => {
                  fileTab(3);
                  this.setState({
                    fileState: 3,
                    select: false
                  });
                }}
                className="fucsu-way-top-example fucsu-way-top-hover"
              >
                <div
                  className={`fucsuw-top-example-img fucsu-way-top-img--common${
                    fileState === 3 ? " fucsuw-top-example-img--active" : ""
                  }`}
                ></div>
                <div
                  className={`fucsuw-top-example-txt fucsu-way-top-txt--common${
                    fileState === 3 ? " fucsu-way-top-txt--active" : ""
                  }`}
                >
                  示例文件
                </div>
              </div>
            </div>
            <div className="fucs-upload-way-bottom">
              <div className="fucsu-way-bottom-title">支持文件类型：</div>
              <div className="fucsu-way-bottom-format">
                {(acceptTypeArr &&
                  acceptTypeArr.join("、").replace(/\.+/g, "")) ||
                  "txt、tsv、csv"}
              </div>
              <a
                style={{ marginLeft: 5 }}
                onClick={this.download}
                className={sample_path ? "" : "hide"}
              >
                (下载示例)
              </a>
            </div>
          </div>
        </div>
        <div
          className={`fu-component-style-err${
            uploadState ? " success-color" : ""
          }`}
        >
          {error}
        </div>

        {/* 查看数据 */}
        <div
          className={`fu-component-style-title ${
            textareaHide && tableHide ? " hide" : ""
          }`}
        >
          {dataSourceTitle || "查看数据"}
          <Tooltip placement="top" title={tooltipTxt}>
            <Icon
              type="question-circle"
              className={`fuc-style-title-tooltip ${
                tooltipVisible ? "" : " hide"
              }`}
            />
          </Tooltip>
        </div>

        {/* 文本区域数据 */}
        {textareaHide ? (
          ""
        ) : (
          <div className="fu-component-style-textarea">
            <Input.TextArea
              value={textarea}
              disabled={true}
              className="fuc-style-textarea-txt"
            />
          </div>
        )}

        {/* 表格数据 */}
        {tableHide ? (
          ""
        ) : (
          <div className="fu-component-style-table">
            <Table
              className={`${
                !columns.length || columns.length > 3
                  ? ""
                  : this.columnsClass[columns.length]
              }`}
              pagination={false}
              scroll={{ x: 384, y: 197 }}
              bordered={true}
              columns={columns}
              dataSource={dataSource}
              align="center"
            />
          </div>
        )}

        {/* 提交绘图 */}
        <div
          className={`fu-component-style-submit ${submitHide ? " hide" : ""}`}
        >
          <div
            onClick={submitImg}
            className={`fuc-style-submit-btn ${this.submitClass[submitState]}`}
          >
            {submitTxt || "提交绘图"}
          </div>
        </div>
      </div>
    );
  }
}

// 多个文件上传
class MoreFileUploadComponent extends Component {
  render() {
    // return ();
  }
}

// 表格、提交组件
class TableSubmitComponent extends Component {
  submitClass = {
    2: " fuc-style-submit--disable",
    0: " linear-gradient-btn-hover",
    1: " linear-gradient-btn"
  };
  columnsClass = {
    1: "fuc-style-table-one",
    2: "fuc-style-table-two",
    3: "fuc-style-table-three"
  };

  componentDidMount() {}

  render() {
    const {
      tab,
      columns,
      textarea,
      submitTxt,
      submitImg,
      tableHide,
      tooltipTxt,
      submitHide,
      dataSource,
      submitState,
      textareaHide,
      tooltipVisible,
      dataSourceTitle,
      fileUploadClass
    } = this.props;
    return (
      <div
        className={`file-upload-component-style ${
          fileUploadClass ? fileUploadClass : ""
        } ${tab ? " hide" : ""}`}
      >
        {/* 查看数据 */}
        <div
          className={`fu-component-style-title ${
            textareaHide && tableHide ? " hide" : ""
          }`}
        >
          {dataSourceTitle || "查看数据"}
          <Tooltip placement="top" title={tooltipTxt}>
            <Icon
              type="question-circle"
              className={`fuc-style-title-tooltip ${
                tooltipVisible ? "" : " hide"
              }`}
            />
          </Tooltip>
        </div>

        {/* 文本区域数据 */}
        {textareaHide ? (
          ""
        ) : (
          <div className="fu-component-style-textarea">
            <Input.TextArea
              value={textarea}
              disabled={true}
              className="fuc-style-textarea-txt"
            />
          </div>
        )}

        {/* 表格数据 */}
        {tableHide ? (
          ""
        ) : (
          <div className="fu-component-style-table">
            <Table
              className={`${
                !columns.length || columns.length > 3
                  ? ""
                  : this.columnsClass[columns.length]
              }`}
              pagination={false}
              scroll={{ x: 384, y: 197 }}
              bordered={true}
              columns={columns}
              dataSource={dataSource}
              align="center"
            />
          </div>
        )}

        {/* 提交绘图 */}
        <div
          className={`fu-component-style-submit ${submitHide ? " hide" : ""}`}
        >
          <div
            onClick={submitImg}
            className={`fuc-style-submit-btn ${this.submitClass[submitState]}`}
          >
            {submitTxt || "提交绘图"}
          </div>
        </div>
      </div>
    );
  }
}

// 云图汇文件上传组件
class PureFileUploadComponent extends Component {
  state = {
    fileState: 0,
    select: false,
    defaultAcceptType: [".txt", ".tsv", ".csv"]
  };

  componentDidMount() {
    $(document).mouseup(e => {
      let popSelect = $(".fuc-style-upload-way");
      let popBtn = $(".fucs-upload-block-btn");
      if (
        !popSelect.is(e.target) &&
        popSelect.has(e.target).length === 0 &&
        !popBtn.is(e.target) &&
        popBtn.has(e.target).length === 0
      ) {
        this.setState({
          select: false
        });
      }
    });
  }

  // 显示隐藏上传文件弹框
  showHideAlert = () => {
    this.setState(preState => ({
      select: !preState.select
    }));
  };

  // 下载示例文件
  download = () => {
    const { sample_path } = this.props;
    if (!sample_path) {
      message.error("示例文件不存在！");
      return;
    } else {
      handleFetchPostJson(api.down_sample, {
        sample_file: sample_path
      })
        .then(({ data }) => {
          if (data.code === 2000) {
            location.href = data.sample_url;
          } else {
            message.error(
              `${data.message ? data.message : "示例文件不存在！"}`
            );
          }
        })
        .catch(err => {});
    }
  };
  render() {
    const { select, fileState, defaultAcceptType } = this.state;
    const {
      tab,
      error,
      fileTab,
      file_type,
      sample_path,
      uploadState,
      uploadTitle,
      isFontweight,
      acceptTypeArr,
      uploadSubtitle,
      plot_file_path,
      uploadCallback,
      uploadTitleHide,
      fileUploadClass
    } = this.props;
    const uploadProps = {
      showUploadList: false,
      accept: (acceptTypeArr || defaultAcceptType).join(","),
      beforeUpload: file => {
        const arr =
          (acceptTypeArr && acceptTypeArr.length && acceptTypeArr) ||
          defaultAcceptType;

        const strArr = file.name.split(".");
        if (strArr.length !== 2) {
          uploadCallback("error", "文件名格式不正确！");
          return false;
        } else if (arr.indexOf("." + strArr[strArr.length - 1]) === -1) {
          uploadCallback("error", "文件格式不正确！");
          return false;
        } else if (file.size / 1024 / 1024 > 2) {
          uploadCallback("error", "文件最大不超过2M！");
          return false;
        }
      },
      onError(err) {
        uploadCallback("error", "文件上传失败");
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
                if (file_type) {
                  formData.append("file_type", file_type);
                }
                handleFetchPostJson(api.uploadlocal, formData)
                  .then(({ data }) => {
                    uploadCallback("response", data);
                  })
                  .catch(onError);
              } else {
                uploadCallback("error", "存储空间已达上限！");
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
        className={`file-upload-component-style ${
          fileUploadClass ? fileUploadClass : ""
        } ${tab ? " hide" : ""}`}
      >
        <div
          className={`fu-component-style-title ${
            uploadTitleHide ? " hide" : ""
          }`}
        >
          {uploadTitle || "上传文件"}
        </div>
        <div
          className={`fu-component-style-subtile ${
            uploadSubtitle ? "" : " hide"
          }`}
        >
          {uploadSubtitle}
        </div>
        <div className="fu-component-style-upload">
          <div className="fuc-style-upload-block">
            <Input
              value={
                plot_file_path &&
                plot_file_path.split("/")[plot_file_path.split("/").length - 1]
              }
              disabled={true}
              placeholder="文件上传目录"
              className="fucs-upload-block-input"
              style={isFontweight ? { color: "black" } : null}
            />
            <div onClick={this.showHideAlert} className="fucs-upload-block-btn">
              <img
                src={require("../../../image/upload-icon.png")}
                alt="upload-icon.png"
              />
              <span>文件上传</span>
            </div>
          </div>
          {/* 上传方式 */}
          <div className={`fuc-style-upload-way${select ? " show" : " hide"}`}>
            <div className="fucs-upload-way-top">
              {/* 本地上传 */}
              <div
                onClick={() => {
                  if (storageFn("token")) {
                    fileTab(1);
                    this.setState({
                      fileState: 1,
                      select: false
                    });
                  }
                }}
                className={`fucsu-way-top-local${
                  storageFn("token") ? " fucsu-way-top-hover" : " not-allowed"
                }`}
              >
                <Upload
                  disabled={storageFn("token") ? false : true}
                  {...uploadProps}
                >
                  <div
                    className={`fucsuw-top-local-img ${
                      fileState === 1 ? " fucsuw-top-local-img--active" : ""
                    }`}
                  ></div>
                  <div
                    className={`fucsuw-top-local-txt fucsu-way-top-txt--common${
                      fileState === 1 ? " fucsu-way-top-txt--active" : ""
                    }`}
                  >
                    本地文件
                  </div>
                </Upload>
              </div>
              {/* 云端文件 */}
              <div
                onClick={() => {
                  if (storageFn("token")) {
                    fileTab(2);
                    this.setState({
                      fileState: 2,
                      select: false
                    });
                  }
                }}
                className={`fucsu-way-top-cloud${
                  storageFn("token") ? " fucsu-way-top-hover" : " not-allowed"
                }`}
              >
                <div
                  className={`fucsuw-top-cloud-img${
                    fileState === 2 ? " fucsuw-top-cloud-img--active" : ""
                  }`}
                ></div>
                <div
                  className={`fucsuw-top-cloud-txt fucsu-way-top-txt--common${
                    fileState === 2 ? " fucsu-way-top-txt--active" : ""
                  }`}
                >
                  云端文件
                </div>
              </div>
              {/* 示例文件 */}
              <div
                onClick={() => {
                  fileTab(3);
                  this.setState({
                    fileState: 3,
                    select: false
                  });
                }}
                className="fucsu-way-top-example fucsu-way-top-hover"
              >
                <div
                  className={`fucsuw-top-example-img fucsu-way-top-img--common${
                    fileState === 3 ? " fucsuw-top-example-img--active" : ""
                  }`}
                ></div>
                <div
                  className={`fucsuw-top-example-txt fucsu-way-top-txt--common${
                    fileState === 3 ? " fucsu-way-top-txt--active" : ""
                  }`}
                >
                  示例文件
                </div>
              </div>
            </div>
            <div className="fucs-upload-way-bottom">
              <div className="fucsu-way-bottom-title">支持文件类型：</div>
              <div className="fucsu-way-bottom-format">
                {(acceptTypeArr &&
                  acceptTypeArr.join("、").replace(/\.+/g, "")) ||
                  "txt、tsv、csv"}
              </div>
              <a
                style={{ marginLeft: 5 }}
                onClick={this.download}
                className={sample_path ? "" : "hide"}
              >
                (下载示例)
              </a>
            </div>
          </div>
        </div>
        <div
          className={`fu-component-style-err${
            uploadState ? " success-color" : ""
          }`}
        >
          {error}
        </div>
      </div>
    );
  }
}

// 云图汇标题
const CloudTitleComponent = props => {
  const {
    title,
    resultBool,
    resultRoute,
    resultTitle,
    helpBool,
    helpRoute,
    helpTitle
  } = props;
  return (
    <section className="cloud-title-component-style">
      <div className="ct-component-style-txt">{title}</div>
      <div className="ct-component-style-icon">
        {resultBool && (
          <Link
            target="_blank"
            to={resultRoute || "/project/projectList/listCloud"}
          >
            <Tooltip placement="bottom" title={resultTitle}>
              <div className="ctc-style-icon-result">
                <IconFont icon="icon-view_result2" />
              </div>
            </Tooltip>
          </Link>
        )}
        {helpBool && (
          <Link target="_blank" to={helpRoute || "/cloudClassroom"}>
            <Tooltip placement="bottom" title={helpTitle}>
              <div className="ctc-style-icon-help">
                <IconFont icon="icon-view_help" />
              </div>
            </Tooltip>
          </Link>
        )}
      </div>
    </section>
  );
};

// 云图汇提示
const TooltipComponent = props => {
  const { title, content, status } = props;
  let titleTxt = title
    ? title
    : storageFn("token")
    ? status
      ? ""
      : "您还未提交绘图，不可点击！"
    : "您还未登陆，不可点击！";
  return (
    <Tooltip
      title={titleTxt}
      placement="bottomLeft"
      overlayClassName="chart-adjust-tooltip-style"
    >
      <div>{content || "参数调整"}</div>
    </Tooltip>
  );
};

// 云图汇更新按钮
const CloudUpdateComponent = props => {
  const updateClass = {
    0: " hide",
    1: " linear-gradient-btn",
    2: " linear-gradient-btn-hover",
    3: " cu-component-style-disable"
  };
  const { title, updateState, updateTxt, updateImg } = props;
  return (
    <div className="cloud-update-component-style">
      <Tooltip title={title || ""}>
        <div
          onClick={updateImg}
          className={`cu-component-style-btn ${updateClass[updateState]}`}
        >
          {updateTxt}
        </div>
      </Tooltip>
    </div>
  );
};

// 云图汇下载按钮组件
const DownloadMenuComponent = props => {
  const { downloadArr, downloadClass, downloadStyle, downloadButton } = props;
  const downMenu = (
    <Menu>
      {downloadArr.map((item, index) => (
        <Menu.Item key={item.type}>
          <a onClick={() => downloadButton(item.type)}>{item.txt}</a>
        </Menu.Item>
      ))}
    </Menu>
  );
  return (
    <div
      style={{ ...downloadStyle }}
      className={`download-menu-component-style ${
        downloadClass ? downloadClass : ""
      }`}
    >
      <Dropdown overlay={downMenu} placement="bottomCenter">
        <Icon
          type="menu"
          style={{
            fontSize: "20px",
            cursor: "pointer"
          }}
        />
      </Dropdown>
    </div>
  );
};

// 选择框
class SelectComponent extends Component {
  render() {
    const {
      value,
      disabled,
      selectBox,
      selectArr,
      labelName,
      selectChange,
      labelNameStyle,
      defaultValueBool
    } = this.props;
    const valueObj = defaultValueBool
      ? {
          defaultValue: value
        }
      : {
          value: value
        };
    return (
      <div className="cloud-select-component-style" style={{ ...selectBox }}>
        <span
          className="cs-component-style-label"
          style={{ ...labelNameStyle }}
        >
          {labelName}
        </span>
        <Select
          {...valueObj}
          disabled={disabled}
          onChange={selectChange}
          className="cs-component-style-wrap"
        >
          {selectArr.map((item, index) => (
            <Select.Option
              className="csc-style-wrap-option"
              key={typeof item === "object" ? item.value : item}
              value={typeof item === "object" ? item.value : item}
              disabled={typeof item === "object" ? item.disabled : false}
            >
              {typeof item === "object" ? item.name : item}
            </Select.Option>
          ))}
        </Select>
      </div>
    );
  }
}

// 主标题
class ThemeSetComponent extends Component {
  componentWillUnmount() {
    $(".colpick_rgbhex").remove();
  }
  render() {
    const {
      sizeArr,
      colorBg,
      themeBox,
      familyArr,
      sizeValue,
      labelName,
      inputValue,
      colorClass,
      inputChange,
      inputDefaul,
      sizeDefault,
      familyValue,
      selectChange,
      familyDefault,
      colorDisabled
    } = this.props;
    const inputValueObj = inputDefaul
      ? {
          defaultValue: inputValue
        }
      : {
          value: inputValue
        };

    const familyValueObj = familyDefault
      ? {
          defaultValue: familyValue
        }
      : {
          value: familyValue
        };

    const sizeValueObj = sizeDefault
      ? {
          defaultValue: sizeValue
        }
      : {
          value: sizeValue
        };
    return (
      <div className="theme-set-component-style" style={{ ...themeBox }}>
        <div className="ts-component-style-label">
          {labelName || "文本样式"}
        </div>
        <div className="ts-component-style-title">
          <span className="tsc-style-title-label">标题</span>
          <Input
            {...inputValueObj}
            className="tsc-style-title-input"
            onChange={inputChange}
          />
        </div>
        <div className="ts-component-style-select">
          <span className="tsc-style-select-label">字体</span>
          <div className="tsc-style-select-wrap">
            <Select
              {...familyValueObj}
              className="tscs-select-wrap-first"
              onChange={value => selectChange(value, "family")}
            >
              {(familyArr || fontFamilyArr).map((item, index) => (
                <Select.Option
                  value={typeof item === "object" ? item.value : item}
                  key={typeof item === "object" ? item.value : item}
                >
                  {typeof item === "object" ? item.name : item}
                </Select.Option>
              ))}
            </Select>
            <Select
              {...sizeValueObj}
              className="tscs-select-wrap-second"
              onChange={value => selectChange(value, "size")}
            >
              {(sizeArr || fontSizeArr).map((item, index) => (
                <Select.Option
                  value={typeof item === "object" ? item.value : item}
                  key={typeof item === "object" ? item.value : item}
                >
                  {typeof item === "object" ? item.name : item}
                </Select.Option>
              ))}
            </Select>
          </div>
        </div>
        <div className="ts-component-style-color">
          <div className="tsc-style-color-label">颜色</div>
          <div className="tsc-style-color-template">
            <div
              style={{ background: colorBg }}
              className="tscs-color-template-bg"
            ></div>
            <div className="tscs-color-template-rgb">{colorRgb(colorBg)}</div>
            {colorDisabled ? (
              <div className="tscs-color-template-img--disabled">
                <img
                  alt="color_template.png"
                  className="tscsc-tempate-img-item"
                  src={require("../../../image/color_template.png")}
                />
              </div>
            ) : (
              <div className="tscs-color-template-img" id={colorClass || ""}>
                <img
                  alt="color_template.png"
                  className="tscsc-tempate-img-item"
                  src={require("../../../image/color_template.png")}
                />
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }
}

// X轴、Y轴标签
class ThemeSetRotateComponent extends Component {
  componentWillUnmount() {
    $(".colpick_rgbhex").remove();
  }
  render() {
    const {
      sizeArr,
      colorBg,
      themeBox,
      familyArr,
      rotateArr,
      sizeValue,
      labelName,
      colorClass,
      rotateHide,
      sizeDefault,
      rotateValue,
      familyValue,
      selectChange,
      rotateDefault,
      familyDefault,
      colorDisabled
    } = this.props;
    const familyValueObj = familyDefault
      ? {
          defaultValue: familyValue
        }
      : {
          value: familyValue
        };

    const sizeValueObj = sizeDefault
      ? {
          defaultValue: sizeValue
        }
      : {
          value: sizeValue
        };

    const rotateValueObj = rotateDefault
      ? {
          defaultValue: rotateValue
        }
      : {
          value: rotateValue
        };
    return (
      <div className="theme-set-component-style" style={{ ...themeBox }}>
        <div className="ts-component-style-label">
          {labelName || "标签样式"}
        </div>
        <div className="ts-component-style-select">
          <span className="tsc-style-select-label">字体</span>
          <div className="tsc-style-select-wrap">
            <Select
              {...familyValueObj}
              className="tscs-select-wrap-first"
              onChange={value => selectChange(value, "family")}
            >
              {(familyArr || fontFamilyArr).map((item, index) => (
                <Select.Option
                  value={typeof item === "object" ? item.value : item}
                  key={typeof item === "object" ? item.value : item}
                >
                  {typeof item === "object" ? item.name : item}
                </Select.Option>
              ))}
            </Select>
            <Select
              {...sizeValueObj}
              className="tscs-select-wrap-second"
              onChange={value => selectChange(value, "size")}
            >
              {(sizeArr || fontSizeArr).map((item, index) => (
                <Select.Option
                  value={typeof item === "object" ? item.value : item}
                  key={typeof item === "object" ? item.value : item}
                >
                  {typeof item === "object" ? item.name : item}
                </Select.Option>
              ))}
            </Select>
          </div>
        </div>
        <div className="ts-component-style-color">
          <div className="tsc-style-color-label">颜色</div>
          <div className="tsc-style-color-template">
            <div
              style={{ background: colorBg }}
              className="tscs-color-template-bg"
            ></div>
            <div className="tscs-color-template-rgb">{colorRgb(colorBg)}</div>
            {colorDisabled ? (
              <div className="tscs-color-template-img--disabled">
                <img
                  alt="color_template.png"
                  className="tscsc-tempate-img-item"
                  src={require("../../../image/color_template.png")}
                />
              </div>
            ) : (
              <div
                className="tscs-color-template-img"
                id={`${colorClass || ""}`}
              >
                <img
                  alt="color_template.png"
                  className="tscsc-tempate-img-item"
                  src={require("../../../image/color_template.png")}
                />
              </div>
            )}
          </div>
        </div>
        {!rotateHide && (
          <div className="ts-component-style-rotate">
            <span className="tsc-style-rotate-label">旋转角度</span>
            <Select
              {...rotateValueObj}
              className="tsc-style-rotate-select"
              onChange={value => selectChange(value, "rotate")}
            >
              {rotateArr.map((item, index) => (
                <Select.Option
                  value={typeof item === "object" ? item.value : item}
                  key={typeof item === "object" ? item.value : item}
                >
                  {typeof item === "object" ? item.name : item}
                </Select.Option>
              ))}
            </Select>
          </div>
        )}
      </div>
    );
  }
}

// 图表颜色
class ChartColorsComponent extends Component {
  render() {
    const {
      labelName,
      selectValue,
      selectChange,
      chartColorsBox,
      labelNameStyle,
      defaultValueBool
    } = this.props;
    const valueObj = defaultValueBool
      ? {
          defaultValue: selectValue
        }
      : {
          value: selectValue
        };
    return (
      <div
        className="chart-colors-component-style"
        style={{ ...chartColorsBox }}
      >
        <span
          className="cc-component-style-label"
          style={{ ...labelNameStyle }}
        >
          {labelName || "图表颜色"}
        </span>
        <Select
          {...valueObj}
          onChange={selectChange}
          className="cc-component-style-select"
        >
          {coloArr.map((item, index) => (
            <Select.Option value={item.value} key={item.value}>
              <span
                style={{
                  display: "flex",
                  alignItems: "center",
                  height: 20
                }}
              >
                <IconFontSymbol
                  icon={item.icon}
                  style={{ fontSize: "100px" }}
                />
                <span style={{ marginLeft: 10 }}>{item.name}</span>
              </span>
            </Select.Option>
          ))}
        </Select>
      </div>
    );
  }
}

// 图表类型
class ChartTypeComponent extends Component {
  render() {
    const {
      type,
      iconArr,
      labelName,
      selectChart,
      chartTypeBox,
      labelNameStyle
    } = this.props;
    return (
      <div className="chart-type-component-style" style={{ ...chartTypeBox }}>
        <span
          className="ct-component-style-label"
          style={{ ...labelNameStyle }}
        >
          {labelName || "图表类型"}
        </span>
        <div className="ct-component-style-icon">
          {iconArr.map((item, index) =>
            type === "single" ? (
              <Tooltip placement="bottom" title={item.title} key={item.title}>
                <div
                  onClick={() => selectChart(index)}
                  className={`ctc-style-icon-wrap ${
                    item.disabled ? " ctc-style-icon-wrap--disabled" : ""
                  }`}
                >
                  <IconFont
                    style={{ fontSize: 35 }}
                    icon={item.checked ? item.iconActive : item.icon}
                  />
                </div>
              </Tooltip>
            ) : (
              <Tooltip placement="bottom" title={item.title} key={item.title}>
                <div
                  onClick={() => selectChart(index)}
                  className={`ctc-style-icon-wrap ${
                    item.disabled ? " ctc-style-icon-wrap--disabled" : ""
                  }`}
                >
                  <IconFontSymbol
                    style={{ fontSize: 35 }}
                    icon={item.checked ? item.iconActive : item.icon}
                  />
                </div>
              </Tooltip>
            )
          )}
        </div>
      </div>
    );
  }
}

// 线条样式
class LineStyleComponent extends Component {
  state = {
    arr: [
      {
        value: "0",
        img: require("../../../image/straigh_line.png")
      },
      {
        value: "10 10",
        img: require("../../../image/short_straight_line.png")
      },
      {
        value: "2 2",
        img: require("../../../image/point.png")
      },
      {
        value: "10 10 2 2",
        img: require("../../../image/dash_dot.png")
      },
      {
        value: "20 10 2 2",
        img: require("../../../image/long_dash.png")
      }
    ]
  };
  render() {
    const { arr } = this.state;
    const {
      value,
      disabled,
      labelName,
      defaulBool,
      selectChange,
      lineStyleBox,
      labelNameStyle
    } = this.props;
    let valueObj = defaulBool ? { defaultValue: value } : { value: value };
    return (
      <div className="line-style-component-style" style={{ ...lineStyleBox }}>
        <span
          className="ls-component-style-label"
          style={{ ...labelNameStyle }}
        >
          {labelName || "线条样式"}
        </span>
        <div className="ls-component-style-select">
          <Select
            {...valueObj}
            disabled={disabled}
            onChange={selectChange}
            className="lsc-style-select-wrap"
          >
            {arr.map((item, index) => (
              <Select.Option key={item.value}>
                <img src={item.img} style={{ width: 190 }} />
              </Select.Option>
            ))}
          </Select>
        </div>
      </div>
    );
  }
}
export {
  MoreFileUploadComponent,
  PureFileUploadComponent,
  ThemeSetRotateComponent,
  DownloadMenuComponent,
  ChartColorsComponent,
  CloudUpdateComponent,
  TableSubmitComponent,
  FileUploadComponent,
  CloudTitleComponent,
  ChartTypeComponent,
  LineStyleComponent,
  ThemeSetComponent,
  TooltipComponent,
  SelectComponent
};
