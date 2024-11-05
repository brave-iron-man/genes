import React, {
  Component,
  useState,
  useEffect,
  createRef,
  memo,
  useMemo,
} from "react";
import {
  Menu,
  Icon,
  Modal,
  Input,
  Table,
  Radio,
  Select,
  Upload,
  Switch,
  Slider,
  message,
  Tooltip,
  Dropdown,
  Checkbox,
  InputNumber,
  Button,
  Carousel,
  Popover,
} from "antd";
import { Link } from "react-router-dom";
import $ from "jquery";
import store from "@/redux/store";
import { handleFetchPostJson, handleFetchGet } from "../../../request/request";
import {
  storageFn,
  fontSizeArr,
  fontFamilyArr,
  emailRe,
} from "../../../utils/utils";
import { IconFont, IconFontSymbol } from "./../../common/IconFontComponent";
import { coloArr } from "../../common/analysisCommon/FormComponent";
import { colorRgb, debounceOther } from "../../../utils/tableMethods";
import api from "../../../fetch/fetch";
import {
  gradientColor_first,
  discreteColors_first,
  discreteColors_second,
} from "./../../../utils/colorsSet";
import {
  font_list,
  font_list_image,
  fontsize_list,
  rotate_common_list,
  userLevelImg,
  personCenterList,
} from "../../../utils/commonData";
import YunbeiCountContainer from "./YunbeiCountContainer";
import { history } from "@/App";
import "../../../style/plotComponent";
import { scaleSequential } from "d3";

const { Option, OptGroup } = Select;

const CheckboxGroup = Checkbox.Group;

const { TextArea } = Input;

const downloadDefault = [
  {
    type: "png",
    txt: "下载 PNG 图片",
  },
  {
    type: "pdf",
    txt: "下载 PDF 文件",
  },
  {
    type: "svg",
    txt: "下载 SVG 文件",
  },
];

// 热图离散色
const heatMapColors = {
  first_color: ["#8C510A", "#F5F1E7", "#01665E"],
  second_color: ["#C51B7D", "#F8F0F4", "#4D9221"],
  third_color: ["#B2182B", "#F8EFE9", "#2166AC"],
  fourth_color: ["#0000FF", "#0CE2F2", "#FF0000"],
  fifth_color: ["#084081", "#6AC1C8", "#F7FCF0"],
  sixth_color: ["#0000FF", "#ffffff", "#FF0000"],
  seventh_color: ["#0000AA", "#A1FFDB", "#AA0000"],
  eighth_color: ["#3399CC", "#ffffff", "#FF6666"],
};

const heatMapColorsArr = [
  {
    name: "BrBG",
    value: "first_color",
    icon: "icon-brbg",
  },
  {
    name: "PiYG",
    value: "second_color",
    icon: "icon-piyg",
  },
  {
    name: "RdBu",
    value: "third_color",
    icon: "icon-rdbu",
  },
  {
    name: "bl2rd",
    value: "fourth_color",
    icon: "icon-blrd",
  },
  {
    name: "gnbu",
    value: "fifth_color",
    icon: "icon-gnbu",
  },
  {
    name: "Gwr",
    value: "sixth_color",
    icon: "icon-gwr",
  },
  {
    name: "matlablike",
    value: "seventh_color",
    icon: "icon-matlablike",
  },
  {
    name: "Bwr",
    value: "eighth_color",
    icon: "icon-bwr",
  },
];

// 离散颜色icon
const discreteColorsArr = [
  {
    name: "Science",
    value: "AAAS",
    icon: "icon-aaas",
  },
  {
    name: "NPG",
    value: "NPG",
    icon: "icon-npg",
  },
  {
    name: "Lancet",
    value: "Lancet",
    icon: "icon-lancet",
  },
  {
    name: "NEJM",
    value: "NEJM",
    icon: "icon-nejm",
  },
  {
    name: "JAMA",
    value: "JAMA",
    icon: "icon-jama",
  },
  {
    name: "Report1",
    value: "report",
    icon: "icon-report",
  },
  {
    name: "Report2",
    value: "DEF",
    icon: "icon-def-",
  },
];

// 离散颜色集合
const discreteColorsCollection = {
  AAAS: [
    "#3A4892",
    "#ED0000",
    "#008B45",
    "#631879",
    "#00817F",
    "#BA0020",
    "#5F549A",
    "#A10055",
    "#7F807F",
    "#A93B52",
    "#9F6D25",
    "#545A62",
    "#50557D",
    "#8A5C4E",
    "#9A3C5D",
    "#883A77",
    "#96546A",
    "#626489",
    "#7E4372",
    "#C85113",
    "#407354",
    "#5C3B7B",
    "#657167",
    "#AC293F",
    "#774989",
    "#9D3860",
    "#727285",
    "#CC2C31",
    "#6E7E35",
    "#5E3F6D",
    "#3C6C7E",
    "#A54137",
    "#83497B",
    "#962866",
    "#8D6B75",
    "#51568D",
    "#666D92",
    "#ED7777",
    "#468B68",
    "#6E4979",
    "#418180",
    "#BA5D6D",
    "#7D779A",
    "#A1517B",
    "#808080",
    "#A9727D",
    "#9F8662",
    "#5B5E62",
    "#67697D",
    "#8A736C",
  ],
  Lancet: [
    "#00468B",
    "#EC0000",
    "#41B43F",
    "#0099B3",
    "#925E9F",
    "#FDAE91",
    "#AC002A",
    "#ACB6B6",
    "#9E3B4F",
    "#B2811E",
    "#40A67D",
    "#6B7EA9",
    "#C98599",
    "#D7675A",
    "#B86E6B",
    "#6A7BA1",
    "#6E4D6D",
    "#D1793E",
    "#5EAD73",
    "#6694AE",
    "#AE80A1",
    "#EAA392",
    "#B46264",
    "#949CAB",
    "#C65356",
    "#8D9D4B",
    "#4D9F9B",
    "#8A7CA4",
    "#E3ABA9",
    "#C26161",
    "#B69C9A",
    "#596D96",
    "#46688B",
    "#EC7676",
    "#7BB47A",
    "#5AA6B3",
    "#997F9F",
    "#FDD6C7",
    "#AC566B",
    "#B1B6B6",
    "#9E6D76",
    "#B29A68",
    "#73A692",
    "#8A93A9",
    "#C9A7B1",
    "#D79F99",
    "#B89392",
    "#868EA1",
    "#6E5E6E",
    "#D1A588",
  ],
  NEJM: [
    "#BB3B28",
    "#0072B4",
    "#E08626",
    "#1F854D",
    "#7876B1",
    "#6E99AC",
    "#DC91FF",
    "#ED4C97",
    "#905B6E",
    "#A07C74",
    "#928A3C",
    "#587F7F",
    "#7487AF",
    "#A897D5",
    "#E970C9",
    "#D6435F",
    "#A86463",
    "#7C7E95",
    "#BA9554",
    "#52826E",
    "#858BB0",
    "#99A2C1",
    "#E39AE4",
    "#E26E95",
    "#747291",
    "#C2916E",
    "#6E8856",
    "#758298",
    "#8198AE",
    "#CCAAEA",
    "#EC82BF",
    "#C96265",
    "#BB7B72",
    "#5A93B4",
    "#E0B383",
    "#528569",
    "#9494B1",
    "#8DA3AC",
    "#EEC8FF",
    "#ED9DC2",
    "#90767F",
    "#A08E8A",
    "#928E67",
    "#6C7F7F",
    "#929BAF",
    "#BFB6D5",
    "#E9ACD9",
    "#D68D9B",
    "#A88686",
    "#898A95",
  ],
  JAMA: [
    "#374D54",
    "#DF8E44",
    "#00A0D4",
    "#B24645",
    "#79AE97",
    "#6A6599",
    "#7F796B",
    "#8E6E4F",
    "#A7988E",
    "#91778A",
    "#A07F6C",
    "#748998",
    "#776E82",
    "#5C6360",
    "#655E52",
    "#C6946A",
    "#6F8CAF",
    "#AB6558",
    "#779C98",
    "#71698D",
    "#6E6D65",
    "#B67E4A",
    "#7B9DB1",
    "#A56167",
    "#919781",
    "#6F7798",
    "#7C7376",
    "#49585A",
    "#465154",
    "#DFB792",
    "#6ABAD4",
    "#B27C7B",
    "#93AEA3",
    "#827F99",
    "#7F7C75",
    "#8E7E6F",
    "#A7A09B",
    "#91848E",
    "#A09086",
    "#869198",
    "#7D7882",
    "#606362",
    "#65625C",
    "#C6AD98",
    "#8F9EAF",
    "#AB8882",
    "#8A9C9A",
    "#7F7B8D",
    "#6E6E6A",
    "#B69A80",
  ],
  report: [
    "#BF5A17",
    "#F0017F",
    "#386CB0",
    "#FDBF85",

    "#7FC97F",
    "#FA7F72",
    "#666666",
    "#B4B1B1",
    "#D8434F",
    "#A95597",
    "#AA949D",
    "#E1B6AD",
    "#A2BCAA",
    "#C7A978",
    "#B1746C",
    "#8C8A8A",
    "#C28665",
    "#CC5036",
    "#CE3F8A",
    "#7B7FA7",
    "#EFBB9A",
    "#B1B5BF",
    "#A7BA7B",
    "#D67A6F",
    "#787878",
    "#BE9B8A",
    "#E42F67",
    "#7D63A3",
    "#D4A992",
    "#D0B2C1",
    "#92C394",
    "#E29675",
    "#8C6D69",
    "#A09D9D",
    "#C27140",
    "#BF8C6B",
    "#F079B7",
    "#748EB0",
    "#FDDEC1",
    "#C9C0D3",
    "#A4C9A4",
    "#FABCB6",
    "#666666",
    "#B4B3B3",
    "#D88D93",
    "#A97FA0",
    "#AA9FA3",
    "#E1CCC7",
    "#AFBCB3",
    "#BEADD3",
  ],
  DEF: [
    "#FF6600",
    "#FFFF66",
    "#009966",
    "#FF6666",
    "#666600",
    "#CCFFCC",
    "#669933",
    "#339966",
    "#FFB637",
    "#9ACB68",
    "#A78A65",
    "#B26B39",
    "#9BAF69",
    "#99CA7E",
    "#52984E",
    "#B0893E",
    "#FFAC57",
    "#D3E587",
    "#7A9371",
    "#D88671",
    "#83894D",
    "#BEE4B4",
    "#6C9857",
    "#849262",
    "#FFE47A",
    "#77B27A",
    "#D49281",
    "#8C723C",
    "#BDD6A8",
    "#8BB16F",
    "#5A986A",
    "#D99353",
    "#FFB380",
    "#FFFFB3",
    "#4D9980",
    "#FFB3B3",
    "#666633",
    "#E6FFE6",
    "#809966",
    "#669980",
    "#FFDB9B",
    "#B3CB9A",
    "#A79986",
    "#B28F76",
    "#A5AF8C",
    "#B2CAA4",
    "#759873",
    "#B09C77",
    "#FFD6AB",
    "#DCE5B6",
  ],
  NPG: [
    "#E54B34",
    "#4CBAD4",
    "#009F86",
    "#3B5387",
    "#F29A7F",
    "#8491B3",
    "#91D1C1",
    "#DC0000",
    "#7E6047",
    "#CCCCCC",
    "#BC8B83",
    "#33ADAD",
    "#347988",
    "#9F7685",
    "#C1969A",
    "#8BB0BB",
    "#CE8662",
    "#B04929",
    "#A59487",
    "#E3907E",
    "#D46F5B",
    "#41B4C1",
    "#278C87",
    "#726486",
    "#DA988C",
    "#88A0B7",
    "#B9AC91",
    "#C63517",
    "#927A66",
    "#DBAEA4",
    "#97A4AB",
    "#21A69A",
    "#3A6688",
    "#C98882",
    "#A593A7",
    "#8EC0BE",
    "#D85935",
    "#985738",
    "#B9AFA9",
    "#E67059",
    "#E5BFB9",
    "#B2CED4",
    "#779F99",
    "#747A87",
    "#F2DCD5",
    "#A7ABB3",
    "#C1D1CD",
    "#DCA5A5",
    "#7E7770",
    "#CCCCCC",
  ],
};

// 渐变颜色icon
const gradientColorsArr = [
  {
    name: "BrBG",
    value: "BrBG",
    icon: "icon-brbg",
  },
  {
    name: "PiYG",
    value: "PiYG",
    icon: "icon-piyg",
  },
  {
    name: "RdBu",
    value: "RdBu",
    icon: "icon-rdbu",
  },
  {
    name: "bl2rd",
    value: "bl2rd",
    icon: "icon-blrd",
  },
  {
    name: "gnbu",
    value: "gnbu",
    icon: "icon-gnbu",
  },
  {
    name: "Gwr",
    value: "Gwr",
    icon: "icon-gwr",
  },
  {
    name: "matlablike",
    value: "matlablike",
    icon: "icon-matlablike",
  },
  {
    name: "Bwr",
    value: "Bwr",
    icon: "icon-bwr",
  },
];
// 渐变颜色集合
const gradientColorsCollection = {
  Bwr: ["#3399CC", "#ffffff", "#FF6666"],
  Gwr: ["#0000FF", "#ffffff", "#FF0000"],
  BrBG: ["#8C510A", "#F5F1E7", "#01665E"],
  PiYG: ["#C51B7D", "#F8F0F4", "#4D9221"],
  RdBu: ["#B2182B", "#F8EFE9", "#2166AC"],
  gnbu: ["#084081", "#6AC1C8", "#F7FCF0"],
  bl2rd: ["#0000FF", "#0CE2F2", "#FF0000"],
  matlablike: ["#0000AA", "#A1FFDB", "#AA0000"],
};

// 渐变颜色集合
const gradientColorsCollectionOther = {
  Bwr: ["#3399CC", "#95D5B4", "#FF6666"],
  Gwr: ["#0000FF", "#E7BCFF", "#FF0000"],
  BrBG: ["#8C510A", "#FEF5D5", "#01665E"],
  PiYG: ["#C51B7D", "#F8F0F4", "#4D9221"],
  RdBu: ["#B2182B", "#F8EFE9", "#2166AC"],
  gnbu: ["#084081", "#6AC1C8", "#91C3E5"],
  bl2rd: ["#0000FF", "#0CE2F2", "#FF0000"],
  matlablike: ["#0000AA", "#81E0B1", "#AA0000"],
};
// 离散、渐变颜色集合
const disGraColorsCollection = {
  ...discreteColorsCollection,
  ...gradientColorsCollection,
};

// 离散、渐变颜色集合(去掉白色)
const disGraColorsCollectionOther = {
  ...discreteColorsCollection,
  ...gradientColorsCollectionOther,
};

// 离散、渐变颜色icon
const disGraColorsArr = [...discreteColorsArr, ...gradientColorsArr];

// 云图汇文件上传和表格展示组件
class FileUploadComponent extends Component {
  state = {
    fileState: 0,
    select: false,
    defaultAcceptType: [".txt", ".tsv", ".csv"],
  };
  submitClass = {
    2: " fuc-style-submit--disable",
    0: " linear-gradient-btn-hover",
    1: " linear-gradient-btn",
  };
  columnsClass = {
    1: "fuc-style-table-one",
    2: "fuc-style-table-two",
    3: "fuc-style-table-three",
  };

  componentDidMount() {
    $(document).mouseup((e) => {
      let popSelect = $(".fuc-style-upload-way");
      let popBtn = $(".fucs-upload-block-btn");
      if (
        !popSelect.is(e.target) &&
        popSelect.has(e.target).length === 0 &&
        !popBtn.is(e.target) &&
        popBtn.has(e.target).length === 0
      ) {
        this.setState({
          select: false,
        });
      }
    });
  }

  // 显示隐藏上传文件弹框
  showHideAlert = () => {
    this.setState((preState) => ({
      select: !preState.select,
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
        sample_file: sample_path,
      })
        .then(({ data }) => {
          if (data.code === 2000) {
            location.href = data.sample_url;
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
        })
        .catch((err) => {});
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
      dataSourceTitle,
    } = this.props;
    const uploadProps = {
      showUploadList: false,
      accept: (acceptTypeArr || defaultAcceptType).join(","),
      beforeUpload: (file) => {
        const arr =
          (acceptTypeArr && acceptTypeArr.length && acceptTypeArr) ||
          defaultAcceptType;

        const strArr = file.name.split(".");
        // if (strArr.length !== 2) {
        //   uploadCallback("error", "文件名格式不正确！");
        //   return false;
        // } else
        if (arr.indexOf("." + strArr[strArr.length - 1]) === -1) {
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
          .catch((err) => {
            message.error(err);
          });
      },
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
            <div
              onClick={this.showHideAlert}
              className="fucs-upload-block-btn"
            >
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
                    this.setState({
                      fileState: 1,
                      select: false,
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
                      select: false,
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
                    select: false,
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
          <Tooltip
            placement="top"
            title={tooltipTxt}
          >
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
          <YunbeiCountContainer />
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
    1: " linear-gradient-btn",
  };
  columnsClass = {
    1: "fuc-style-table-one",
    2: "fuc-style-table-two",
    3: "fuc-style-table-three",
  };

  componentDidMount() {}

  render() {
    const {
      tab,
      columns,
      onCancel,
      textarea,
      submitTxt,
      submitImg,
      tableHide,
      tooltipTxt,
      submitHide,
      modalStyle,
      dataSource,
      onCancelBtn,
      submitState,
      tooltipStyle,
      textareaHide,
      tableBoxStyle,
      tooltipVisible,
      dataSourceTitle,
      fileUploadClass,

      multiTableActive,
      multiTableList,
      multiTableClick,

      tabStyle,
    } = this.props;
    return (
      <div
        style={{ ...tableBoxStyle }}
        className={`file-upload-component-style ${
          fileUploadClass ? fileUploadClass : ""
        } ${tab ? " hide" : ""}`}
      >
        {/* 查看数据 */}
        <div
          className={`fu-component-style-title ${
            textareaHide && tableHide ? " hide" : ""
          }`}
          style={{
            ...tooltipStyle,
          }}
        >
          {dataSourceTitle || "查看数据"}
          <Tooltip
            placement="top"
            title={tooltipTxt}
          >
            <Icon
              type="question-circle"
              className={`fuc-style-title-tooltip ${
                tooltipVisible ? "" : " hide"
              }`}
            />
          </Tooltip>
        </div>
        <div
          onClick={onCancel}
          className={`fu-component-style-modal ${onCancelBtn ? "" : " hide"}`}
          style={{ modalStyle }}
        >
          <IconFontSymbol icon="icon-form1" />
          <span className="fuc-style-modal-txt">查看示例数据</span>
        </div>

        {multiTableList && multiTableList.length ? (
          <ul
            className="fu-component-style-tab"
            style={tabStyle}
          >
            {multiTableList.map((item, index) => (
              <li
                className={`fuc-style-tab-li ${
                  multiTableActive === index ? " fuc-style-tab-li--active" : ""
                }`}
                onClick={() => multiTableClick && multiTableClick(item, index)}
                key={item}
              >
                {item}
              </li>
            ))}
          </ul>
        ) : null}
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
          <YunbeiCountContainer />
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
    defaultAcceptType: [".txt", ".tsv", ".csv"],
  };

  componentDidMount() {
    $(document).mouseup((e) => {
      let popSelect = $(".fuc-style-upload-way");
      let popBtn = $(".fucs-upload-block-btn");
      if (
        !popSelect.is(e.target) &&
        popSelect.has(e.target).length === 0 &&
        !popBtn.is(e.target) &&
        popBtn.has(e.target).length === 0
      ) {
        this.setState({
          select: false,
        });
      }
    });
  }

  // 显示隐藏上传文件弹框
  showHideAlert = () => {
    this.setState((preState) => ({
      select: !preState.select,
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
        sample_file: sample_path,
      })
        .then(({ data }) => {
          if (data.code === 2000) {
            location.href = data.sample_url;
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
        })
        .catch((err) => {});
    }
  };
  render() {
    const { select, fileState, defaultAcceptType } = this.state;
    const {
      tab,
      error,
      fileTab,
      boxStyle,
      titleStyle,
      subTitleStyle,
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
      fileUploadClass,
      inputEnable,
      inputChange,
    } = this.props;
    const uploadProps = {
      showUploadList: false,
      accept: (acceptTypeArr || defaultAcceptType).join(","),
      beforeUpload: (file) => {
        const arr =
          (acceptTypeArr && acceptTypeArr.length && acceptTypeArr) ||
          defaultAcceptType;
        const strArr = file.name.split(".");
        // if (strArr.length !== 2) {
        //   uploadCallback("error", "文件名格式不正确！");
        //   return false;
        // } else

        if (arr.indexOf("." + strArr[strArr.length - 1]) === -1) {
          uploadCallback("error", "文件格式不正确！");
          return false;
        } else if (file.size / 1024 / 1024 > 50) {
          uploadCallback("error", "文件最大不超过50M！");
          return false;
        }
      },
      onError(err) {
        uploadCallback("error", "文件上传失败");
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
          .catch((err) => {
            message.error(err);
          });
      },
    };
    return (
      <div
        className={`file-upload-component-style ${
          fileUploadClass ? fileUploadClass : ""
        } ${tab ? " hide" : ""}`}
        style={boxStyle}
      >
        <div
          className={`fu-component-style-title ${
            uploadTitleHide ? " hide" : ""
          }`}
          style={titleStyle}
        >
          {uploadTitle || "上传文件"}
        </div>
        <div
          className={`fu-component-style-subtile ${
            uploadSubtitle ? "" : " hide"
          }`}
          style={subTitleStyle}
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
              disabled={!inputEnable}
              placeholder="文件上传目录"
              className="fucs-upload-block-input"
              style={isFontweight ? { color: "black" } : null}
              onChange={inputChange}
            />
            <div
              onClick={this.showHideAlert}
              className="fucs-upload-block-btn"
            >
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
                      select: false,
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
                      select: false,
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
                    select: false,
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
const CloudTitleComponent = (props) => {
  const {
    type,
    zoomIn,
    linkBtn,
    lintTxt,
    helpBool,
    helpRoute,
    resultBool,
    linkStatus,
    resultRoute,
    resultTitle,
    downloadArr,
    downloadClass,
    downloadStyle,
    downloadState,
    downloadButton,
    fullscreenState,
  } = props;
  let [link, setLink] = useState(null);
  let [title, setTitle] = useState("");
  useEffect(() => {
    handleFetchPostJson(api.tool_link, {
      tool_name: title,
    }).then(({ data }) => {
      if (data.code === 2000 && data.link) {
        setLink(data.link);
      }
    });
    getTitle();
  }, []);

  let getTitle = () => {
    setTimeout(() => {
      let allChart = store.getState().menuData.data,
        pathname = location.pathname.split("/")[2];
      allChart.forEach((item) => {
        if (item.plot_en_name == pathname) {
          setTitle(item.plot_name);
        }
      });
    }, 150);
  };

  const downMenu = (
    <Menu>
      {(downloadArr || downloadDefault).map((item) => (
        <Menu.Item key={item.type}>
          <a onClick={() => downloadButton(item.type)}>{item.txt}</a>
        </Menu.Item>
      ))}
    </Menu>
  );
  return (
    <section className="cloud-title-component-style">
      <div className="ct-component-style-txt">
        {title}
        <div
          onClick={linkBtn}
          className={`ctc-style-txt-btn ${linkStatus ? "" : " hide"}`}
        >
          <Icon
            type="caret-left"
            className="ctcs-txt-btn-icon"
          />
          {lintTxt || "体验高级盒形图"}
        </div>
      </div>
      <div className="ct-component-style-icon">
        <div
          className="ctc-style-icon-ai"
          onClick={() =>
            window.open("https://www.genescloud.cn/openai?type=chartAI")
          }
        >
          <div className="logo-icon">
            <span className="logo_ai">
              <IconFont icon="icon-logo_ai" />
            </span>
          </div>
          <div className="logo-text">体验绘图AI助手</div>
        </div>
        {resultBool && (
          <Link
            target="_blank"
            to={resultRoute || "/project/list/ChartList"}
          >
            <Tooltip
              placement="bottom"
              title={resultTitle}
            >
              <div className="ctc-style-icon-result">
                <IconFontSymbol icon="icon-view_result2" />
                <span className="view-the-project">查看项目</span>
              </div>
            </Tooltip>
          </Link>
        )}
        {helpBool && (
          <Link
            target="_blank"
            to={{
              pathname:
                helpRoute ||
                (link && `/cloudClassroom/clouddoc/${title}`) ||
                "/cloudClassroom",
              hash: type || (link && "#cloudplot") || "#key",
            }}
          >
            <Tooltip
              placement="bottom"
              title="绘图指南"
            >
              <div className="ctc-style-icon-help">
                <IconFontSymbol icon="icon-view_help" />
                {/* 绘图指南 */}
              </div>
            </Tooltip>
          </Link>
        )}

        {downloadState ? (
          <Dropdown
            overlay={downMenu}
            placement="bottomCenter"
            overlayClassName="ctcs-icon-download-drop"
          >
            <div
              style={{ ...downloadStyle }}
              className={`ctc-style-icon-download ${
                downloadClass ? downloadClass : ""
              }`}
            >
              <Icon type="cloud-download" />
            </div>
          </Dropdown>
        ) : null}
        {fullscreenState ? (
          <div className="ctc-style-icon-fullscreen">
            <Icon
              onClick={zoomIn}
              type="fullscreen"
              className="ctcs-icon-fullscreen-icon"
            />
          </div>
        ) : null}
      </div>
    </section>
  );
};

// 云图汇提示
const TooltipComponent = (props) => {
  const { title, content, status } = props;

  let titleTxt = storageFn("token")
    ? title
      ? title
      : status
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
const CloudUpdateComponent = (props) => {
  const updateClass = {
    0: " hide",
    1: " linear-gradient-btn",
    2: " linear-gradient-btn-hover",
    3: " cu-component-style-disable",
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
const DownloadMenuComponent = (props) => {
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
      <Dropdown
        overlay={downMenu}
        placement="bottomCenter"
      >
        <Icon
          type="menu"
          style={{
            fontSize: "20px",
            cursor: "pointer",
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
      selectStyle,
      selectChange,
      labelNameStyle,
      defaultValueBool,
    } = this.props;
    const valueObj = defaultValueBool
      ? {
          defaultValue: value,
        }
      : {
          value: value,
        };
    return (
      <div
        className="cloud-select-component-style"
        style={{ ...selectBox }}
      >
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
          style={{ ...selectStyle }}
          className="cs-component-style-wrap"
        >
          {(selectArr || []).map((item, index) => (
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
      colorHide,
      familyArr,
      sizeValue,
      labelName,
      fontStyle,
      inputValue,
      colorClass,
      titleStyle,
      inputStyle,
      inputChange,
      inputDefaul,
      sizeDefault,
      familyValue,
      selectChange,
      familyDefault,
      colorDisabled,
      inputDisabled,
      selectDisabled,
      colorWrapStyle,
      labelNameStyle,
      selectFontStyle,
      selectSizeStyle,
      colorTemplateStyle,
      labelNameOtherStyle,
    } = this.props;
    const inputValueObj = inputDefaul
      ? {
          defaultValue: inputValue,
        }
      : {
          value: inputValue,
        };

    const familyValueObj = familyDefault
      ? {
          defaultValue: familyValue,
        }
      : {
          value: familyValue,
        };

    const sizeValueObj = sizeDefault
      ? {
          defaultValue: sizeValue,
        }
      : {
          value: sizeValue,
        };
    return (
      <div
        className="theme-set-component-style"
        style={{ ...themeBox }}
      >
        <div
          className="ts-component-style-label"
          style={{ ...labelNameStyle }}
        >
          {labelName || "文本样式"}
        </div>
        <div
          className="ts-component-style-title"
          style={{ ...titleStyle }}
        >
          <span
            className="tsc-style-title-label"
            style={{ ...labelNameOtherStyle }}
          >
            标题
          </span>
          <Input
            {...inputValueObj}
            disabled={inputDisabled}
            className="tsc-style-title-input"
            onChange={inputChange}
            style={{ ...inputStyle }}
          />
        </div>
        <div
          className="ts-component-style-select"
          style={{ ...fontStyle }}
        >
          <span
            className="tsc-style-select-label"
            style={{ ...labelNameOtherStyle }}
          >
            字体
          </span>
          <div className="tsc-style-select-wrap">
            <Select
              {...familyValueObj}
              disabled={selectDisabled}
              style={{ ...selectFontStyle }}
              className="tscs-select-wrap-first"
              onChange={(value) => selectChange(value, "family")}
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
              disabled={selectDisabled}
              style={{ ...selectSizeStyle }}
              className="tscs-select-wrap-second"
              onChange={(value) => selectChange(value, "size")}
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
        {colorHide ? (
          ""
        ) : (
          <div
            className="ts-component-style-color"
            style={{ ...colorWrapStyle }}
          >
            <div
              className="tsc-style-color-label"
              style={{ ...labelNameOtherStyle }}
            >
              颜色
            </div>
            <div
              style={{ ...colorTemplateStyle }}
              className="tsc-style-color-template"
            >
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
                  id={colorClass || ""}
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
        )}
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
      rotateBox,
      familyArr,
      rotateArr,
      fontStyle,
      sizeValue,
      labelName,
      colorHide,
      colorClass,
      rotateHide,
      sizeDefault,
      labelNumber,
      rotateValue,
      familyValue,
      checkedValue,
      selectChange,
      fontDisabled,
      sizeDisabled,
      rotateDefault,
      familyDefault,
      colorDisabled,
      checkedChange,
      labelNameStyle,
      colorWrapStyle,
      selectFontStyle,
      selectSizeStyle,
      labelNumberStyle,
      selectRotateStyle,
      colorTemplateStyle,
      labelNameOtherStyle,
      labelNumberTxtStyle,
    } = this.props;
    const familyValueObj = familyDefault
      ? {
          defaultValue: familyValue,
        }
      : {
          value: familyValue,
        };

    const sizeValueObj = sizeDefault
      ? {
          defaultValue: sizeValue,
        }
      : {
          value: sizeValue,
        };

    const rotateValueObj = rotateDefault
      ? {
          defaultValue: rotateValue,
        }
      : {
          value: rotateValue,
        };

    return (
      <div
        className="theme-set-component-style"
        style={{ ...themeBox }}
      >
        <div
          className="ts-component-style-label"
          style={{ ...labelNameStyle }}
        >
          {labelName || "标签样式"}
        </div>
        <div
          style={{ display: "none", ...labelNumberStyle }}
          className="ts-component-style-number"
        >
          <div
            className="tsc-style-number-txt"
            style={{ ...labelNumberTxtStyle }}
          >
            {labelNumber || "数值标签"}
          </div>
          <Checkbox
            checked={checkedValue}
            onChange={checkedChange}
          >
            显示
          </Checkbox>
        </div>
        <div
          className="ts-component-style-select"
          style={{ ...fontStyle }}
        >
          <span
            className="tsc-style-select-label"
            style={{ ...labelNameOtherStyle }}
          >
            字体
          </span>
          <div className="tsc-style-select-wrap">
            <Select
              disabled={fontDisabled}
              {...familyValueObj}
              style={{ ...selectFontStyle }}
              className="tscs-select-wrap-first"
              onChange={(value) => selectChange(value, "family")}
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
              disabled={sizeDisabled}
              {...sizeValueObj}
              style={{ ...selectSizeStyle }}
              className="tscs-select-wrap-second"
              onChange={(value) => selectChange(value, "size")}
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
        {colorHide ? (
          ""
        ) : (
          <div
            className="ts-component-style-color"
            style={{ ...colorWrapStyle }}
          >
            <div
              className="tsc-style-color-label"
              style={{ ...labelNameOtherStyle }}
            >
              颜色
            </div>
            <div
              className="tsc-style-color-template"
              style={{ ...colorTemplateStyle }}
            >
              <div
                style={{ background: colorBg }}
                className="tscs-color-template-bg"
              ></div>
              <div className="tscs-color-template-rgb">{colorRgb(colorBg)}</div>
              <div
                className={`tscs-color-template-img--disabled ${
                  colorDisabled ? "" : " hide"
                }`}
              >
                <img
                  alt="color_template.png"
                  className="tscsc-tempate-img-item"
                  src={require("../../../image/color_template.png")}
                />
              </div>
              <div
                className={`tscs-color-template-img ${
                  colorDisabled ? " hide" : ""
                }`}
                id={`${colorClass || ""}`}
              >
                <img
                  alt="color_template.png"
                  className="tscsc-tempate-img-item"
                  src={require("../../../image/color_template.png")}
                />
              </div>
            </div>
          </div>
        )}

        {!rotateHide && (
          <div
            className="ts-component-style-rotate"
            style={{
              ...rotateBox,
            }}
          >
            <span
              className="tsc-style-rotate-label"
              style={{ ...labelNameOtherStyle }}
            >
              旋转角度
            </span>
            <Select
              {...rotateValueObj}
              style={{ ...selectRotateStyle }}
              className="tsc-style-rotate-select"
              onChange={(value) => selectChange(value, "rotate")}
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
      disabled,
      labelName,
      customColor,
      selectStyle,
      colorArrIcon,
      selectValue,
      selectChange,
      chartColorsBox,
      labelNameStyle,
      defaultValueBool,
      customColorChange,
    } = this.props;
    const valueObj = defaultValueBool
      ? {
          defaultValue: selectValue,
        }
      : {
          value: selectValue,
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
          disabled={disabled}
          onChange={selectChange}
          style={{ ...selectStyle }}
          className="cc-component-style-select"
        >
          {(colorArrIcon || coloArr).map((item, index) => (
            <Select.Option
              value={item.value}
              key={item.value}
            >
              <span
                style={{
                  display: "flex",
                  alignItems: "center",
                  height: 20,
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
        {customColor ? (
          <IconFontSymbol
            icon="icon-add_group"
            style={{
              marginLeft: "10px",
              fontSize: "20px",
              cursor: "pointer",
            }}
            onClick={customColorChange && customColorChange}
          />
        ) : null}
      </div>
    );
  }
}
// 图表颜色
class ChartColorsOtherComponent extends Component {
  render() {
    const {
      labelName,
      selectArr,
      selectValue,
      selectStyle,
      selectChange,
      chartColorsBox,
      labelNameStyle,
      defaultValueBool,
    } = this.props;
    const valueObj = defaultValueBool
      ? {
          defaultValue: selectValue,
        }
      : {
          value: selectValue,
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
          style={{ ...selectStyle }}
        >
          {(selectArr || discreteColorsArr).map((item, index) => (
            <Select.Option
              value={item.value}
              key={item.value}
            >
              <span
                style={{
                  display: "flex",
                  alignItems: "center",
                  height: 20,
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
      labelNameStyle,
      iconWrapStyle,
    } = this.props;
    return (
      <div
        className="chart-type-component-style"
        style={{ ...chartTypeBox }}
      >
        <span
          className="ct-component-style-label"
          style={{ ...labelNameStyle }}
        >
          {labelName || "图表类型"}
        </span>
        <div className="ct-component-style-icon">
          {iconArr.map((item, index) =>
            type === "single" ? (
              <Tooltip
                placement="bottom"
                title={item.title}
                key={item.title}
              >
                <div
                  style={{ ...iconWrapStyle }}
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
              <Tooltip
                placement="bottom"
                title={item.title}
                key={item.title}
              >
                <div
                  style={{ ...iconWrapStyle }}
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
        img: require("../../../image/straigh_line.png"),
      },
      {
        value: "10 10",
        img: require("../../../image/short_straight_line.png"),
      },
      {
        value: "2 2",
        img: require("../../../image/point.png"),
      },
      {
        value: "10 10 2 2",
        img: require("../../../image/dash_dot.png"),
      },
      {
        value: "20 10 2 2",
        img: require("../../../image/long_dash.png"),
      },
    ],
  };
  render() {
    const { arr } = this.state;
    const {
      value,
      disabled,
      labelName,
      defaulBool,
      selectStyle,
      lineShapeArr,
      selectChange,
      lineStyleBox,
      labelNameStyle,
      selectImgStyle,
    } = this.props;
    let valueObj = defaulBool ? { defaultValue: value } : { value: value };
    return (
      <div
        className="line-style-component-style"
        style={{ ...lineStyleBox }}
      >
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
            style={{ ...selectStyle }}
            className="lsc-style-select-wrap"
          >
            {(lineShapeArr || arr).map((item, index) => (
              <Select.Option key={item.value}>
                <img
                  src={item.img}
                  style={{ width: 190, ...selectImgStyle }}
                />
              </Select.Option>
            ))}
          </Select>
        </div>
      </div>
    );
  }
}

// 多个图表类型icon切换
class MultiCheckedIconComponent extends Component {
  render() {
    const {
      iconArr,
      iconType,
      iconStyle,
      labelName,
      multiChange,
      labelNameStyle,
      iconContainerStyle,
      multiCheckedIconWrap,
      multiCheckedIconStyle,
    } = this.props;
    return (
      <div
        className="muti-checked-icon-component"
        style={{ ...multiCheckedIconStyle }}
      >
        <span
          className="mc-icon-component-label"
          style={{ ...labelNameStyle }}
        >
          {labelName}
        </span>
        <div
          className="mc-icon-component-wrap"
          style={{ ...multiCheckedIconWrap }}
        >
          {iconArr.map((item, index) => (
            <Tooltip
              title={item.title}
              key={item.title}
            >
              <span
                onClick={() => multiChange(item.checked, index)}
                className="mci-component-wrap_span"
                style={{ ...iconContainerStyle }}
              >
                {iconType === "simple" ? (
                  <IconFont
                    icon={item.icon}
                    style={{
                      fontSize: 30,
                      ...iconStyle,
                    }}
                  />
                ) : (
                  <IconFontSymbol
                    icon={item.checked ? item.iconActive : item.icon}
                    style={{
                      fontSize: 30,
                      ...iconStyle,
                    }}
                  />
                )}
              </span>
            </Tooltip>
          ))}
        </div>
      </div>
    );
  }
}
// 多个图表类型icon/svg切换
class MultiCheckedSvgIconComponent extends Component {
  render() {
    const {
      iconArr,
      iconType,
      iconStyle,
      iconValue,
      iconName,
      labelName,
      multiChange,
      labelNameStyle,
      iconContainerStyle,
      multiCheckedIconWrap,
      multiCheckedIconStyle,
    } = this.props;
    return (
      <div
        className="muti-checked-icon-component"
        style={{ ...multiCheckedIconStyle }}
      >
        <span
          className="mc-icon-component-label"
          style={{ ...labelNameStyle }}
        >
          {labelName}
        </span>
        <div
          className="mc-icon-component-wrap"
          style={{ ...multiCheckedIconWrap }}
        >
          {iconArr.map((item, index) => (
            <Tooltip
              title={item.title}
              key={item.title}
            >
              <span
                onClick={() => multiChange(item.value, iconName, index)}
                className="mci-component-wrap_span"
                style={{ ...iconContainerStyle }}
              >
                {iconType === "image" ? (
                  <img
                    src={iconValue === item.value ? item.iconActive : item.icon}
                    style={{ width: 38 }}
                  />
                ) : iconType === "simple" ? (
                  <IconFont
                    icon={item.icon}
                    style={{
                      fontSize: 30,
                      ...iconStyle,
                    }}
                  />
                ) : (
                  <IconFontSymbol
                    icon={
                      iconValue === item.value ? item.iconActive : item.icon
                    }
                    style={{
                      fontSize: 30,
                      ...iconStyle,
                    }}
                  />
                )}
              </span>
            </Tooltip>
          ))}
        </div>
      </div>
    );
  }
}

// 多个图表类型icon切换
class MultiCheckedIconOtherComponent extends Component {
  render() {
    const {
      iconArr,
      iconType,
      iconStyle,
      labelName,
      multiChange,
      checkedValue,
      labelNameStyle,
      iconContainerStyle,
      multiCheckedIconWrap,
      multiCheckedIconStyle,
    } = this.props;
    return (
      <div
        className="muti-checked-icon-component"
        style={{ ...multiCheckedIconStyle }}
      >
        <span
          className="mc-icon-component-label"
          style={{ ...labelNameStyle }}
        >
          {labelName}
        </span>
        <div
          className="mc-icon-component-wrap"
          style={{ ...multiCheckedIconWrap }}
        >
          {iconArr.map((item, index) => (
            <Tooltip
              title={item.title}
              key={item.title}
            >
              <span
                onClick={() => {
                  if (item.disabled) return;
                  multiChange(item.value, index);
                }}
                className={`mci-component-wrap_span ${
                  item.disabled ? " mci-component-wrap--disabled" : ""
                }`}
                style={{ ...iconContainerStyle }}
              >
                {iconType === "simple" ? (
                  <IconFont
                    icon={item.icon}
                    style={{
                      fontSize: 30,
                      ...iconStyle,
                    }}
                  />
                ) : (
                  <IconFontSymbol
                    icon={
                      item.value === checkedValue ? item.iconActive : item.icon
                    }
                    style={{
                      fontSize: 30,
                      ...iconStyle,
                    }}
                  />
                )}
              </span>
            </Tooltip>
          ))}
        </div>
      </div>
    );
  }
}

// 小数位数decimal digits
class DecimalDigitsComponent extends Component {
  render() {
    const {
      nodeValue,
      linkValue,
      labelName,
      nodeLabel,
      linkLabel,
      formatter,
      inputChange,
      nodeLabelStyle,
      linkLabelStyle,
      labelNameStyle,
      nodeDefaultBool,
      linkDefaultBool,
      decimalContainerStyle,
      ...other
    } = this.props;
    const nodeObj = nodeDefaultBool
      ? {
          defaultValue: nodeValue,
        }
      : {
          value: nodeValue,
        };
    const linkObj = linkDefaultBool
      ? {
          defaultValue: linkValue,
        }
      : {
          value: linkValue,
        };

    return (
      <div
        className="decimal-digits-component-style"
        style={{ ...decimalContainerStyle }}
      >
        <span
          className="dd-component-style-label"
          style={{ ...labelNameStyle }}
        >
          {labelName}
        </span>
        <div className="dd-component-style-wrap">
          <div className="ddc-style-wrap-node">
            <div
              className="ddcs-wrap-node-txt"
              style={{ ...nodeLabelStyle }}
            >
              {nodeLabel || "节点值"}
            </div>
            <InputNumber
              {...other}
              {...nodeObj}
              className="ddcs-wrap-node-input"
              onChange={(value) => inputChange(value, "node")}
              formatter={formatter && ((value) => formatter(value, "node"))}
            />
          </div>
          <div className="ddc-style-wrap-link">
            <div
              className="ddcs-wrap-link-txt"
              style={{ ...linkLabelStyle }}
            >
              {linkLabel || "连接值"}
            </div>
            <InputNumber
              {...other}
              {...linkObj}
              className="ddcs-wrap-link-input"
              onChange={(value) => inputChange(value, "link")}
              formatter={formatter && ((value) => formatter(value, "node"))}
            />
          </div>
        </div>
      </div>
    );
  }
}

// 透明度
class SliderComponent extends Component {
  render() {
    const {
      lastIcon,
      firstIcon,
      labelName,
      sliderBox,
      sliderWrap,
      sliderBlock,
      sliderValue,
      defaultBool,
      sliderChange,
      lastIconType,
      lastIconHide,
      firstIconType,
      firstIconHide,
      lastIconStyle,
      firstIconStyle,
      labelNameStyle,
      ...other
    } = this.props;
    const valueObj = defaultBool
      ? {
          defaultValue: sliderValue,
        }
      : {
          value: sliderValue,
        };
    return (
      <div
        className="slider-component-style"
        style={{ ...sliderBox }}
      >
        <span
          style={{ ...labelNameStyle }}
          className="slider-component-style-label"
        >
          {labelName || "透明度"}
        </span>
        <div
          className="slider-component-style-wrap"
          style={{ ...sliderWrap }}
        >
          {firstIconHide ? (
            ""
          ) : firstIconType === "sample" ? (
            <IconFont
              icon={firstIcon}
              style={{ fontSize: 17, ...firstIconStyle }}
            />
          ) : (
            <IconFontSymbol
              icon={firstIcon}
              style={{ fontSize: 17, ...firstIconStyle }}
            />
          )}
          <Slider
            {...other}
            {...valueObj}
            {...sliderBlock}
            onChange={sliderChange}
            className="slider-component-style-opacity"
          ></Slider>
          {lastIconHide ? (
            ""
          ) : lastIconType === "sample" ? (
            <IconFont
              icon={lastIcon}
              style={{ fontSize: 17, ...lastIconStyle }}
            />
          ) : (
            <IconFontSymbol
              icon={lastIcon}
              style={{ fontSize: 17, ...lastIconStyle }}
            />
          )}
        </div>
      </div>
    );
  }
}

// 自定义颜色
class CustomColorComponent extends Component {
  render() {
    const {
      colorBg,
      labelName,
      colorClass,
      colorDisabled,
      labelNameStyle,
      customColorStyle,
      customTemplatStyle,
    } = this.props;
    return (
      <div
        className="custom-color-component-style"
        style={{ ...customColorStyle }}
      >
        <div
          className="cc-component-style-label"
          style={{ ...labelNameStyle }}
        >
          {labelName || "颜色"}
        </div>
        <div
          className="cc-component-style-template"
          style={{ ...customTemplatStyle }}
        >
          <div
            style={{ background: colorBg }}
            className="ccc-style-template-bg"
          ></div>
          <div className="ccc-style-template-rgb">{colorRgb(colorBg)}</div>

          <div
            className={`ccc-style-template-img--disabled ${
              colorDisabled ? "" : " hide"
            } `}
          >
            <img
              alt="color_template.png"
              className="cccs-tempate-img-item"
              src={require("../../../image/color_template.png")}
            />
          </div>

          <div
            className={`ccc-style-template-img ${colorDisabled ? " hide" : ""}`}
            id={colorClass || ""}
          >
            <img
              alt="color_template.png"
              className="cccs-tempate-img-item"
              src={require("../../../image/color_template.png")}
            />
          </div>
        </div>
      </div>
    );
  }
}

// 节点大小(带输入框)
class NodeSizeInput extends Component {
  render() {
    let {
      labelName,
      title,
      placement,
      tooltipStatus,

      radioArr,
      radioBool,
      radioValue,
      radioChange,
      radioDisabled,

      sliderMin,
      sliderMax,
      sliderBool,
      sliderValue,
      sliderChange,
      sliderDisabled,

      endMax,
      startMin,
      inputBool,
      inputValue,
      inputChange,
      inputDisabled,
      inputBlur,

      inputStyle,
      radioStyle,
      sliderStyle,
      nodeSizeWrap,
      nodeSizeStyle,
      inputWrapStyle,
      labelNameStyle,
      radioGroupStyle,

      iconType,
      iconLeft,
      iconRight,
      iconStyle,
      step,
      iconLeftStyle,
      iconRightStyle,
    } = this.props;
    let radioObj = radioBool
      ? {
          defaultValue: radioValue,
        }
      : {
          value: radioValue,
        };
    let sliderObj = sliderBool
      ? {
          defaultValue: sliderValue,
        }
      : {
          value: sliderValue,
        };
    let inputObj = inputBool
      ? {
          defaultValue: inputValue,
        }
      : {
          value: inputValue,
        };

    return (
      <div
        className="node-size-input-style"
        style={{ ...nodeSizeStyle }}
      >
        <div
          className="ns-input-style-label"
          style={{
            ...labelNameStyle,
          }}
        >
          {labelName || "节点大小"}
          {tooltipStatus ? (
            <Tooltip
              title={title}
              placement={placement || "top"}
            >
              <Icon
                type="info-circle"
                className="nsi-label-icon"
              />
            </Tooltip>
          ) : (
            ""
          )}
        </div>
        <div
          className="ns-input-style-wrap"
          style={{ ...nodeSizeWrap }}
        >
          <div
            className="nsi-style-wrap-radio"
            style={{ ...radioStyle }}
          >
            <Radio.Group
              {...radioObj}
              onChange={radioChange}
              disabled={radioDisabled}
              style={{ ...radioGroupStyle }}
              className="nsis-wrap-radio-group"
            >
              {radioArr &&
                radioArr.map((item, index) => (
                  <Radio
                    value={typeof item === "object" ? item.value : item}
                    key={typeof item === "object" ? item.value : item}
                  >
                    {typeof item === "object" ? item.name : item}
                  </Radio>
                ))}
            </Radio.Group>
          </div>

          <div
            className="nsi-style-wrap-slider"
            style={{ ...sliderStyle }}
          >
            {iconType === "symbol" ? (
              <IconFontSymbol
                icon={iconLeft || "icon-small1"}
                style={{
                  marginTop: 2,
                  fontSize: 27,
                  ...iconStyle,
                  ...iconLeftStyle,
                }}
              />
            ) : (
              <IconFont
                icon={iconLeft || "icon-small1"}
                style={{
                  fontSize: 18,
                  color: "#ccc",
                  ...iconStyle,
                  ...iconLeftStyle,
                }}
              />
            )}
            <Slider
              step={step}
              {...sliderObj}
              min={sliderMin || 0}
              max={sliderMax || 100}
              onChange={sliderChange}
              style={{ ...sliderStyle }}
              disabled={sliderDisabled}
              className="nsis-wrap-slider--switch"
            />
            {iconType === "symbol" ? (
              <IconFontSymbol
                icon={iconRight || "icon-big1"}
                style={{
                  marginTop: 2,
                  fontSize: 27,
                  ...iconStyle,
                  ...iconRightStyle,
                }}
              />
            ) : (
              <IconFont
                icon={iconRight || "icon-big1"}
                style={{
                  fontSize: 18,
                  color: "#ccc",
                  ...iconStyle,
                  ...iconRightStyle,
                }}
              />
            )}
          </div>

          <div
            className="nsi-style-wrap-input"
            style={{ ...inputWrapStyle }}
          >
            <span className="nsis-wrap-input-item1">{startMin || 0}</span>
            <Input
              {...inputObj}
              onBlur={inputBlur}
              onChange={inputChange}
              disabled={inputDisabled}
              style={{ ...inputStyle }}
              className="nsis-wrap-input-item2"
            />
            <span className="nsis-wrap-input-item3">{endMax || 100}</span>
          </div>
        </div>
      </div>
    );
  }
}

// 宽、高
class WidthHeightComponent extends Component {
  render() {
    const {
      leftBool,
      rightBool,
      leftValue,
      rightValue,
      leftTitle,
      labelName,
      rightTitle,
      widthStyle,
      heightStyle,
      labelNameStyle,
      widthHeightWrap,
      widthHeightStyle,

      inputChange,
    } = this.props;
    const leftObj = leftBool
      ? {
          defaultValue: leftValue,
        }
      : {
          value: leftValue,
        };
    const rightObj = rightBool
      ? {
          defaultValue: rightValue,
        }
      : {
          value: rightValue,
        };
    return (
      <div
        className="width-height-component-style"
        style={{ ...widthHeightStyle }}
      >
        <div
          className="wh-component-style-label"
          style={{ ...labelNameStyle }}
        >
          {labelName || "图形高度"}
        </div>
        <div
          className="wd-component-style-wrap"
          style={{ ...widthHeightWrap }}
        >
          <div className="wdc-style-wrap-left">
            <div className="wdcs-wrap-left-title">{leftTitle || "宽"}</div>
            <InputNumber
              {...leftObj}
              style={{ ...widthStyle }}
              className="wdcs-wrap-left-input"
              onChange={(value) => inputChange(value, "left")}
            />
          </div>
          <div className="wdc-style-wrap-right">
            <div className="wdcs-wrap-right-title">{rightTitle || "高"}</div>
            <InputNumber
              {...rightObj}
              style={{ ...heightStyle }}
              className="wdcs-wrap-right-input"
              onChange={(value) => inputChange(value, "right")}
            />
          </div>
        </div>
      </div>
    );
  }
}

class ChartWidthComponent extends Component {
  render() {
    const {
      labelName,
      inputValue,
      inputStyle,
      defaultBool,
      labelNameStyle,
      chartWidthStyle,

      formatter,
      inputChange,

      ...other
    } = this.props;
    const valueObj = defaultBool
      ? {
          defaultValue: inputValue,
        }
      : {
          value: inputValue,
        };
    return (
      <div
        className="chart-width-component-style"
        style={{ ...chartWidthStyle }}
      >
        <div
          className="cw-component-style-label"
          style={{ ...labelNameStyle }}
        >
          {labelName || "图形宽度"}
        </div>
        <InputNumber
          {...other}
          {...valueObj}
          formatter={formatter}
          onChange={inputChange}
          style={{ ...inputStyle }}
          className="cw-component-style-input"
        />
      </div>
    );
  }
}

class SwitchComponnet extends Component {
  render() {
    const {
      size,
      title,
      checked,
      labelName,
      defaultBool,
      switchStyle,
      switchChange,
      switchBoxStyle,
      labelNameStyle,
    } = this.props;

    const valueObj = defaultBool
      ? {
          defaultChecked: checked,
        }
      : {
          checked,
        };
    return (
      <div
        className="switch-component-style"
        style={{ ...switchBoxStyle }}
      >
        <div
          className="sc-style-label"
          style={{ ...labelNameStyle }}
        >
          {labelName}
        </div>
        <div className="sc-style-switch">
          <Switch
            {...valueObj}
            size={size || "default"}
            className="scs-switch-self"
            style={{ ...switchStyle }}
            onClick={switchChange}
          />
          <Tooltip
            title={title}
            className={`${title ? "" : " hide"}`}
          >
            <Icon
              type="question-circle"
              className="scs-switch-icon"
            />
          </Tooltip>
        </div>
      </div>
    );
  }
}

// 单个checkbox
class SingleCheckbox extends Component {
  render() {
    const {
      checkedChange,
      singleBoxStyle,
      labelNameStyle,
      checkboxStyle,
      checkedName,
      labelName,
      checked,
      title,
      ...other
    } = this.props;
    return (
      <div
        className="single-checkbox-style"
        style={{ ...singleBoxStyle }}
      >
        <div
          className="sc-style-label"
          style={{ ...labelNameStyle }}
        >
          {labelName}
        </div>
        <div className="sc-style-checkbox-wrap">
          <Checkbox
            {...other}
            checked={checked}
            onChange={checkedChange}
            style={{ ...checkboxStyle }}
          >
            {checkedName}
          </Checkbox>
          <Tooltip
            title={title}
            className={`${title ? "" : " hide"}`}
          >
            {/* <Icon
              type="question-circle"
              style={{ color: "#999" }}
              className="scs-checkbox-wrap"
            /> */}
            <span>
              <IconFontSymbol
                icon="icon-rule"
                style={{ fontSize: 16, marginLeft: 5 }}
              />
            </span>
          </Tooltip>
        </div>
      </div>
    );
  }
}

// 选择和输入框
class SelectInputComponent extends Component {
  render() {
    const {
      selectInputBox,
      labelNameStyle,
      selectInputWrap,
      selectStyle,
      inputStyle,
      labelName,
      selectValue,
      inputValue,
      selectDefault,
      inputDefault,
      selectChange,
      inputChange,
      selectArr,
      ...other
    } = this.props;
    const selectObj = selectDefault
      ? {
          defaultValue: selectValue,
        }
      : {
          value: selectValue,
        };
    const inputObj = inputDefault
      ? {
          defaultValue: inputValue,
        }
      : {
          value: inputValue,
        };
    return (
      <div
        className="select-input-component-style"
        style={{ ...selectInputBox }}
      >
        <div
          className="si-component-style-label"
          style={{ ...labelNameStyle }}
        >
          {labelName}
        </div>
        <div
          className="si-component-style-wrap"
          style={{ ...selectInputWrap }}
        >
          <Select
            {...selectObj}
            onChange={selectChange}
            className="sic-style-wrap-slect"
            style={{ ...selectStyle }}
          >
            {selectArr.map((item, index) => (
              <Select.Option
                value={typeof item === "object" ? item.value : item}
                key={typeof item === "object" ? item.value : item}
              >
                {typeof item === "object" ? item.name : item}
              </Select.Option>
            ))}
          </Select>
          <Input
            {...other}
            {...inputObj}
            onChange={inputChange}
            style={{ ...inputStyle }}
            className="sic-style-wrap-input"
          />
        </div>
      </div>
    );
  }
}

// 表格弹框示例图
class TableModal extends Component {
  render() {
    const { img, title, visible, onCancel, modalClass, imgStyle } = this.props;
    return (
      <Modal
        title={title}
        visible={visible}
        centered={true}
        footer={null}
        onCancel={onCancel}
        className={`table-modal-style ${modalClass || ""}`}
      >
        <div className="tm-style-content">
          <img
            src={img || require("./../../../image/error_barplot.svg")}
            style={{
              width: "100%",
              ...imgStyle,
            }}
          />
        </div>
      </Modal>
    );
  }
}

// 离散色 + 渐变色
class DiscreteGradientComponent extends Component {
  render() {
    const {
      discreteGradientStyle,
      labelNameStyle,
      selectStyle,
      discreteArr,
      gradientArr,
      selectValue,
      defaultBool,
      selectChange,
      labelName,
      ...other
    } = this.props;
    const valueObj = defaultBool
      ? {
          defaultValue: selectValue,
        }
      : {
          value: selectValue,
        };
    return (
      <div
        className="discrete-gradient-style"
        style={{ ...discreteGradientStyle }}
      >
        <div
          className="dg-style-label"
          style={{ ...labelNameStyle }}
        >
          {labelName}
        </div>
        <div className="dg-style-select-wrap">
          <Select
            {...other}
            {...valueObj}
            onChange={selectChange}
            className="dg-style-select"
            style={{
              ...selectStyle,
            }}
          >
            <OptGroup
              key="discrete"
              label="离散型"
            >
              {(
                discreteArr || [
                  ...discreteColors_second,
                  ...discreteColors_first,
                ]
              ).map((item, index) => (
                <Option
                  key={typeof item === "object" ? item.name : item}
                  value={
                    typeof item === "object" ? item.value || item.name : item
                  }
                >
                  <span
                    style={{
                      display: "flex",
                      alignItems: "center",
                      height: 20,
                      marginTop: 5,
                    }}
                  >
                    <IconFontSymbol
                      icon={item.icon}
                      style={{ fontSize: "100px" }}
                    />
                    <span style={{ marginLeft: 10 }}>{item.name}</span>
                  </span>
                </Option>
              ))}
            </OptGroup>
            <OptGroup
              key="gradient"
              label="渐变型"
            >
              {(gradientArr || gradientColor_first).map((item, index) => (
                <Option
                  key={typeof item === "object" ? item.name : item}
                  value={
                    typeof item === "object" ? item.value || item.name : item
                  }
                >
                  <span
                    style={{
                      display: "flex",
                      alignItems: "center",
                      height: 20,
                      marginTop: 5,
                    }}
                  >
                    <IconFontSymbol
                      icon={item.icon}
                      style={{ fontSize: "100px" }}
                    />
                    <span style={{ marginLeft: 10 }}>{item.name}</span>
                  </span>
                </Option>
              ))}
            </OptGroup>
          </Select>
        </div>
      </div>
    );
  }
}

// 退出放大
class ZoomOutComponent extends Component {
  render() {
    let { zoomOut, zoomOutFn } = this.props;
    return (
      <div
        onClick={zoomOutFn}
        className={`zoom-out-component ${zoomOut ? "" : " hide"}`}
      >
        <Icon
          type="fullscreen-exit"
          className="zo-component-icon"
        />
      </div>
    );
  }
}

// 邀请框
class InviteBorderComponent extends Component {
  render() {
    const { title, children, inviteBoxStyle } = this.props;
    return (
      <div
        className="invite-border-component"
        style={{ ...inviteBoxStyle }}
      >
        <div className="ib-component-title">
          <div className="ibc-title-trapezoidal"></div>
          <span className="ibc-title-txt">{title}</span>
        </div>
        <div className="ib-component-content">{children}</div>
      </div>
    );
  }
}

// 标题
const TitleTooltipFnComponent = React.memo((props) => {
  return (
    <div
      className="title-tooltip-fn-component"
      style={{ ...props.titleTooltipStyle }}
    >
      <span className="tt-fn-component-title">{props.title}</span>
      <Tooltip
        title={props.tooltip}
        placement={props.placement || "top"}
      >
        <Icon
          type="question-circle"
          className={`tt-fn-component-icon ${props.tooltip ? "" : " hide"}`}
        />
      </Tooltip>
    </div>
  );
});
// 多邮箱输入
class MultiEmailComponent extends Component {
  state = {
    timer: null,
    inputValue: "",
    inputWidth: 20,
    inputColor: "#555",
    inputValueList: [],
    tooltipStatus: true,
  };

  pasteStatus = false;
  spaceEnter = false;
  txtRef = createRef();
  emailBoxRef = createRef();

  componentDidMount() {
    let obj = {};
    let list = this.props.emailList || [];
    if (list.length) {
      obj.tooltipStatus = false;
    }
    this.setState({
      ...obj,
      inputValueList: [...list],
    });
  }
  componentWillUnmount() {
    clearTimeout(this.state.timer);
  }

  pasteResult = (value) => {
    let index = 0;
    this.setState(
      {
        inputValue: "",
      },
      () => {
        let obj = {};
        let inputValueList = [...this.state.inputValueList];
        let arr = value.replace(/\s+/g, " ").split(" ");
        for (let i = 0; i < arr.length; i++) {
          index = i;
          if (emailRe.test(arr[i]) && arr.length) {
            inputValueList.push(arr[i]);
          } else {
            obj.inputColor = "#f00";
            obj.inputValue = arr.splice(index).join(";");
            break;
          }
        }
        this.setState({
          ...obj,
          inputValueList,
        });
        this.props.callback(inputValueList);
      }
    );
  };

  inputWidthChange = (value) => {
    this.state.timer = setTimeout(() => {
      let inputWidth = 0;
      if (value) {
        if (this.txtRef.current.clientWidth < 346 - 20) {
          inputWidth = this.txtRef.current.clientWidth + 20;
        } else if (this.txtRef.current.clientWidth > 346 - 20) {
          inputWidth = this.txtRef.current.clientWidth + 15;
        }
      } else {
        inputWidth = 20;
      }
      this.setState(
        {
          inputWidth,
        },
        () => {
          if (this.state.inputWidth > 346 - 20) {
            setTimeout(() => {
              clearTimeout(this.state.timer);
              this.emailBoxRef.current.scrollLeft = this.state.inputWidth + 50;
            }, 200);
          }
        }
      );
      clearTimeout(this.state.timer);
    });
  };

  inputResult = (value) => {
    if (!value) return;
    if (value && !emailRe.test(value)) {
      this.setState({
        inputColor: "#f00",
      });
    } else {
      let inputValueList = [...this.state.inputValueList];
      inputValueList.push(value);
      this.setState(
        {
          inputValue: "",
          inputWidth: 20,
          inputValueList,
        },
        () => {
          this.emailBoxRef.current.scrollLeft = 0;
          this.state.timer = setTimeout(() => {
            this.emailBoxRef.current.scrollTop =
              this.emailBoxRef.current.scrollHeight + 200;
            clearTimeout(this.state.timer);
          }, 200);
          this.props.callback(this.state.inputValueList);
        }
      );
    }
  };

  inputChange = (e) => {
    let obj = {};
    let { inputValueList } = this.state;
    let value = this.pasteStatus
      ? e.target.value
      : e.target.value.replace(/\s/g, "");
    if (!this.spaceEnter) {
      obj.inputColor = "#555";
    }
    this.setState(
      {
        ...obj,
        inputValue: value,
        tooltipStatus: !value && !inputValueList.length,
      },
      () => {
        if (this.pasteStatus) {
          this.pasteResult(value);
        }
        this.pasteStatus = false;
        this.inputWidthChange(value);
      }
    );
  };

  keydownChange = (e) => {
    if (e.keyCode === 32 || e.keyCode === 13) {
      this.spaceEnter = true;
      this.inputResult(e.target.value);
    } else {
      this.spaceEnter = false;
    }
  };

  pasteChange = (e, type) => {
    if (type === "paste") {
      this.setState({
        inputValue: "",
      });
      this.pasteStatus = true;
    } else if (type === "blur") {
      this.inputResult(e.target.value);
    } else {
      this.setState({
        inputColor: "#555",
      });
    }
  };

  delEmail = (index) => {
    let inputValueList = [...this.state.inputValueList];
    inputValueList.splice(index, 1);
    this.setState(
      {
        inputValueList,
      },
      () => {
        this.props.callback(this.state.inputValueList);
        if (!this.state.inputValueList.length && !this.state.inputValue) {
          this.setState({
            tooltipStatus: true,
          });
        }
      }
    );
  };

  render() {
    const {
      boxStyle,
      labelStyle,
      labelName,
      starStatus,
      // inputValue,
      inputDefaultBool,
    } = this.props;

    const {
      inputWidth,
      inputColor,
      inputValueList,
      tooltipStatus,
      inputValue,
    } = this.state;

    return (
      <div
        className="multi-email-component"
        style={{ ...boxStyle }}
      >
        <span
          className="email-component-label"
          style={{ ...labelStyle }}
        >
          {starStatus ? <span className="component-label-item1">*</span> : ""}
          <span className="component-label-item2">{labelName}</span>
        </span>
        <label
          htmlFor="box-content-input"
          className="email-component-box"
        >
          <div
            className="component-box-content"
            ref={this.emailBoxRef}
          >
            <span
              className="box-content-txt"
              ref={this.txtRef}
            >
              {inputValue}
            </span>
            <span
              className={`box-content-placeholder ${
                tooltipStatus ? "" : " hide"
              }`}
            >
              可输入多个邮箱, 用空格或回车分隔
            </span>
            {inputValueList.map((item, index) => (
              <div
                className="box-content-list"
                key={index}
              >
                {item}
                <span
                  className="content-list-icon"
                  onClick={() => this.delEmail(index)}
                >
                  <Icon type="close" />
                </span>
              </div>
            ))}

            <Input
              // {...inputValueObj}
              value={inputValue}
              id="box-content-input"
              className="box-content-input"
              style={{
                width: inputWidth,
                color: inputColor,
              }}
              onChange={this.inputChange}
              onKeyDown={this.keydownChange}
              onBlur={(e) => this.pasteChange(e, "blur")}
              onFocus={(e) => this.pasteChange(e, "focus")}
              onPaste={(e) => this.pasteChange(e, "paste")}
            />
          </div>
        </label>
      </div>
    );
  }
}

// 垂直多个复选框
class VerticalMultiChecked extends Component {
  render() {
    const { labelName, checkboxList, plainOptions, checkboxChange } =
      this.props;
    return (
      <div className="vertical-checked-component-box">
        <div className="vertical-checked-component-title">
          <span className="checked-component-title-txt">{labelName}</span>
          {/* <span className="checked-component-title-txt">数据</span> */}
        </div>
        <div className="vertical-checked-component">
          <CheckboxGroup
            className="ant-checkbox-group"
            options={plainOptions}
            value={checkboxList}
            onChange={checkboxChange}
          />
        </div>
      </div>
    );
  }
}
class EditEmailComponent extends Component {
  state = {
    inputValue: "",
    inputValueErr: "",
    inputStatus: true,
  };

  static getDerivedStateFromProps(props, state) {
    if (props.visible && state.inputStatus) {
      return {
        inputStatus: false,
        inputValue: props.value,
      };
    }
    return null;
  }

  inputChange = (e) => {
    let inputValueErr = "";
    let value = e.target.value;
    if (this.props.type === "email") {
      if (!emailRe.test(value)) {
        inputValueErr = value ? "请输入正确的邮箱！" : "请输入邮箱！";
      } else {
        inputValueErr = "";
      }
    } else if (this.props.type === "user_company") {
      inputValueErr = value ? "" : "请输入客户单位";
    }

    this.setState({
      inputValueErr,
      inputValue: value,
    });
  };

  handleOkCancel = (value, type) => {
    let { inputValue, inputValueErr } = this.state;
    if (type === "ok" && (!inputValue || inputValueErr)) return;
    this.props.callback(value, inputValue, this.props.inputType, type);
    this.setState({
      inputValue: "",
      inputValueErr: "",
      inputStatus: true,
    });
  };

  render() {
    let { title, placeholder, visible, type } = this.props;
    let { inputValue, inputValueErr } = this.state;
    return (
      <Modal
        width={300}
        visible={visible}
        title={title || "修改邮箱"}
        placeholder={placeholder || "修改邮箱"}
        className="edit-email-component"
        onOk={() => this.handleOkCancel(false, "ok")}
        onCancel={() => this.handleOkCancel(false, "cancel")}
      >
        {type === "input" ? (
          <Input
            value={inputValue}
            onChange={this.inputChange}
            className="edit-email-input"
          />
        ) : (
          <TextArea
            value={inputValue}
            onChange={this.inputChange}
            className="edit-email-textarea"
            placeholder={placeholder || "请输入内容"}
          />
        )}

        <div className="edit-email-err">{inputValueErr}</div>
      </Modal>
    );
  }
}

//选择节点
class SelectNode extends Component {
  delBtnStatus = () => {
    let { relationList } = this.props;
    let index = (relationList || []).findIndex((item) => item.checked === true);
    return index === -1 ? false : true;
  };

  render() {
    const {
      type,
      labelName,
      labelNameStyle,
      title,
      placement,
      tooltipStatus,
      size,
      relationList,
      clickChange,
    } = this.props;
    return (
      <div className="select-node-component-box">
        <div
          className="select-node-title"
          style={{
            ...labelNameStyle,
          }}
        >
          {labelName}
          {tooltipStatus ? (
            <Tooltip
              title={title}
              placement={placement || "top"}
            >
              <Icon
                type="info-circle"
                className="netheat-label-icon"
              />
            </Tooltip>
          ) : (
            ""
          )}
        </div>

        <div className="select-node-content-box">
          <div className="select-node-component">
            <Button
              type="default"
              icon="plus"
              className="netheat-plus-icon"
              onClick={() => {
                clickChange && clickChange("plus");
              }}
            />
            <Button
              type="default"
              icon="delete"
              className={`netheat-delete-icon ${
                this.delBtnStatus() ? "" : " netheat-delete-icon--disabled"
              }`}
              onClick={() => {
                if (this.delBtnStatus()) {
                  clickChange && clickChange("del");
                }
              }}
            />
          </div>
          <div className="select-node-content">
            {(relationList || []).map((item, index) => (
              <Dropdown
                key={item.group}
                overlayClassName="node-content-dropdown"
                overlay={
                  <ul className="net-heatmap-dropdown">
                    {item.children.map((val) => (
                      <li
                        key={val.label}
                        className={`heatmap-dropdown-li ${
                          item.checked ? "heatmap-dropdown-li--active" : ""
                        }`}
                      >
                        {val.label}
                      </li>
                    ))}
                  </ul>
                }
              >
                <Button
                  size={size}
                  onClick={() =>
                    clickChange && clickChange(index, item.checked, type)
                  }
                  className={`select-node-content-node ${
                    item.checked ? "select-node-content-node--active" : ""
                  }`}
                >
                  {item.group}
                  <div
                    className={`node-content-node-block ${
                      item.checked ? "" : " hide"
                    }`}
                  >
                    <div className="node-content-node-triangle"></div>
                    <div className="node-content-node-checked"></div>
                  </div>
                </Button>
              </Dropdown>
            ))}
          </div>
        </div>
      </div>
    );
  }
}
// 添加节点弹框
class RelationModal extends Component {
  state = { visible: false, inputErr: "", inputValue: "" };

  getInputValue = debounceOther(() => {
    let { specSelect } = this.props;
    let index = specSelect.findIndex(
      (item) => item.group === this.state.inputValue
    );
    this.setState({
      inputErr: index === -1 ? "" : "节点名称不允许重复",
    });
  }, 500);

  inputChange = (e) => {
    this.setState(
      {
        inputValue: e.target.value,
      },
      () => {
        this.getInputValue();
      }
    );
  };

  handleOkCancel = (type) => {
    let { inputValue } = this.state;
    let { clickChange, modalType, specSelectList, specSelect } = this.props;

    if (type === "ok") {
      let arr = specSelectList.filter((item) => item.checked === true);
      let nodeIndex = specSelect.findIndex((item) => item.group === inputValue);
      if (!inputValue) {
        message.warning("请输入节点名称！");
        return;
      } else if (!arr.length) {
        message.warning("请选择丰度数据！");
        return;
      } else if (nodeIndex !== -1) {
        message.warning("关联节点名称重复！");
        return;
      }
    }
    this.setState({
      inputErr: "",
      inputValue: "",
    });
    clickChange && clickChange(modalType, false, type, inputValue);
  };
  render() {
    let { inputValue, inputErr } = this.state;
    const {
      size,
      type,
      value,
      visible,
      toolName,
      modalType,
      labelName,
      defaulBool,
      inputStyle,
      specSelect,
      clickChange,
      toolNameStyle,
      labelNameStyle,
      specSelectList,
      tooltipStatus,
      inputAddonStyle,
      secondLabelName,
      secLabelNameStyle,
      ...other
    } = this.props;
    return (
      <Modal
        visible={visible}
        title="添加节点"
        cancelText="取消"
        okText="添加"
        className="netheat-modal-style"
        onOk={() => this.handleOkCancel("ok")}
        onCancel={() => this.handleOkCancel("cancel")}
      >
        <div
          style={{ display: "flex", alignItems: "center", ...inputAddonStyle }}
        >
          <span
            style={{
              color: "rgba(0, 0, 0, 0.6)",
              fontWeight: 500,
              ...labelNameStyle,
            }}
          >
            {labelName}
          </span>
          <Input
            value={inputValue}
            onInput={this.getInputValue}
            onChange={this.inputChange}
            style={{ width: 218, marginLeft: 10, ...inputStyle }}
            {...other}
          />
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            height: "12px",
            ...toolNameStyle,
          }}
        >
          {inputErr}
          {/* {tooltipStatus ? ( */}
          {/* <span className="tool-name-style">{inputErr}</span> */}
          {/* ) : (
            ""
          )} */}
        </div>

        <div className="netheat-modal-spe-data-box">
          <div
            style={{
              color: "rgba(0, 0, 0, 0.6)",
              fontWeight: 500,
              ...secLabelNameStyle,
            }}
          >
            {secondLabelName}
          </div>
          <div className="netheat-modal-spe-data">
            {(specSelectList || []).map((item, index) => (
              <li
                className="net-heatmap-modal"
                key={item.label}
              >
                <Tooltip
                  placement="bottom"
                  title={item.label}
                >
                  <Button
                    size={size}
                    onClick={() =>
                      clickChange && clickChange(index, item.checked, type)
                    }
                    className={`netheat-modal-spedata-node ${
                      item.checked ? "netheat-modal-spedata-node--active" : ""
                    }`}
                  >
                    {item.label}
                    <div
                      className={`node-content-node-block ${
                        item.checked ? "" : " hide"
                      }`}
                    >
                      <div className="node-content-node-triangle"></div>
                      <div className="node-content-node-checked"></div>
                    </div>
                  </Button>
                </Tooltip>
              </li>
            ))}
          </div>
        </div>
      </Modal>
    );
  }
}
// 标签图例的字体字号
class FontSizeComponent extends Component {
  render() {
    const {
      fontStyle,
      labelNameOtherStyle,
      familyDefault,
      familyValue,
      sizeDefault,
      sizeValue,
      selectFontStyle,
      selectSizeStyle,
      fontFamilyArr,
      familyArr,
      sizeArr,
      fontSizeArr,
      selectChange,
      labeltitle,
      boxStyle,
    } = this.props;
    const familyValueObj = familyDefault
      ? {
          defaultValue: familyValue,
        }
      : {
          value: familyValue,
        };

    const sizeValueObj = sizeDefault
      ? {
          defaultValue: sizeValue,
        }
      : {
          value: sizeValue,
        };
    return (
      <div
        className="netheat-set-component-style"
        style={{ ...boxStyle }}
      >
        <div
          className="ts-component-style-select netheat-fontsize-selct"
          style={{ ...fontStyle }}
        >
          <span
            className="tsc-style-select-label"
            style={{ ...labelNameOtherStyle }}
          >
            {labeltitle}
          </span>
          <div className="tsc-style-select-wrap">
            <Select
              {...familyValueObj}
              style={{ ...selectFontStyle }}
              className="tscs-select-wrap-first"
              onChange={(value) => selectChange(value, "family")}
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
              style={{ ...selectSizeStyle }}
              className="tscs-select-wrap-second"
              onChange={(value) => selectChange(value, "size")}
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
      </div>
    );
  }
}

// 上传文件 单选组件
class CustomRadioComponent extends Component {
  render() {
    const { radioValue, RadioChange, labelName, radioOptions } = this.props;
    return (
      <div className="gesa-subtitle">
        <div style={{ marginBottom: "16px" }}>{labelName}</div>
        <Radio.Group
          className="gesa-radio"
          onChange={RadioChange}
          value={radioValue}
          options={radioOptions}
        ></Radio.Group>
      </div>
    );
  }
}

// 上传文件列表
class UploadFileList extends Component {
  state = {
    upFileList: [],
  };

  render() {
    const { boxStyle, labelName, labelNameStyle, upFileList, deleteClick } =
      this.props;
    return (
      <div className="file-uploadList-content-box">
        <div
          style={{
            color: "rgba(0, 0, 0, 0.8)",
            fontWeight: "bold",
            ...labelNameStyle,
          }}
        >
          {labelName}
        </div>
        <div className="file-notes">
          <IconFont icon="icon-notes" />
          <span className="notes-txt">
            上传文件之前，清空文件列表中的示例文件
          </span>
        </div>
        <div
          className="file-uploadList-box"
          style={{ ...boxStyle }}
        >
          {(upFileList || []).map((item, index) => (
            <li key={index}>
              <span className="li-item-txt">{item}</span>
              <span
                className="upload-icon-delete"
                onClick={() => deleteClick(index)}
              >
                <IconFont icon="icon-delete" />
              </span>
            </li>
          ))}
        </div>
      </div>
    );
  }
}

// 下拉选择框
class SelectBgComponent extends Component {
  render() {
    const {
      selectBox,
      labelNameStyle,
      labelName,
      disabled,
      selectChange,
      selectStyle,
      selectArr,
      value,
      defaultValueBool,
    } = this.props;
    const valueObj = defaultValueBool
      ? {
          defaultValue: value,
        }
      : {
          value: value,
        };
    return (
      <div
        className="newcloud-select-compontent-box"
        style={{ ...selectBox }}
      >
        <span
          className="newcloud-component-style-label"
          style={{ ...labelNameStyle }}
        >
          {labelName}
        </span>
        <Select
          {...valueObj}
          disabled={disabled}
          onChange={selectChange}
          style={{ ...selectStyle }}
          className="newcloud-component-style-wrap"
        >
          {(selectArr || []).map((item, index) => (
            <Select.Option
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

// 带icon滑动条
class SliderIconComponent extends Component {
  render() {
    let {
      labelName,
      sliderboxStyle,
      labelNameStyle,
      iconStyle,
      sliderStyle,
      ...others
    } = this.props;
    return (
      <div style={{ display: "flex", alignItems: "center", ...sliderboxStyle }}>
        <span
          style={{
            color: "rgba(0, 0, 0, 0.6)",
            fontWeight: 500,
            ...labelNameStyle,
          }}
        >
          {labelName}
        </span>
        <img
          src={require("../../../image/opacity.png")}
          style={{
            width: 16,
            height: 16,
            marginLeft: 22,
            marginRight: 20,
            ...iconStyle,
          }}
          alt="透明度"
        />
        <Slider
          {...others}
          style={{ width: 178, margin: 0, ...sliderStyle }}
        />
      </div>
    );
  }
}

// 下拉框和颜色盘
class SelectAndColorComponent extends Component {
  render() {
    const {
      selectCStyle,
      labelNameStyle,
      labelName,
      defaulBool,
      selectValue,
      selectChange,
      disabled,
      selectBoxStyle,
      selectStyle,
      selectArr,
      colorStyle,
      colorBgStyle,
      colorBgValue,
      colorImgStyle,
      colorType,
      colorDisabled,
      colorId,
    } = this.props;
    const value = defaulBool
      ? {
          defaultValue: selectValue,
        }
      : {
          value: selectValue,
        };
    return (
      <div style={{ display: "flex", alignItems: "center", ...selectCStyle }}>
        <span
          style={{
            fontFamily: "PingFang",
            fontWeight: 500,
            color: "rgba(0, 0, 0, 0.6)",
            ...labelNameStyle,
          }}
        >
          {labelName}
        </span>
        <div style={{ display: "flex", marginLeft: 6, ...selectBoxStyle }}>
          <Select
            {...value}
            style={{
              width: 135,
              marginRight: 9,
              fontWeight: "normal",
              ...selectStyle,
            }}
            disabled={disabled}
            onChange={selectChange}
          >
            {(selectArr || []).map((item, index) => (
              <Option
                value={typeof item === "object" ? item.value : item}
                key={typeof item === "object" ? item.value : item}
              >
                {typeof item === "object" ? item.name : item}
              </Option>
            ))}
          </Select>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: 65,
              height: 32,
              border: "1px solid #d9d9d9",
              borderRadius: 4,
              cursor: "pointer",
              pointerEvents: colorDisabled ? "none" : "auto",
              ...colorStyle,
            }}
          >
            {!colorType || colorType === "img" ? (
              <img
                id={colorId}
                src={require("../../../image/color_template.png")}
                style={{ colorImgStyle }}
              />
            ) : colorType === "bg" ? (
              <div
                id={colorId}
                style={{
                  width: 30,
                  height: 20,
                  border: "1px solid #ccc",
                  borderRadius: 4,
                  background: colorBgValue,
                  ...colorBgStyle,
                }}
              ></div>
            ) : (
              ""
            )}
          </div>
        </div>
      </div>
    );
  }
}

const renderOptionMethod = (tableOptions) => {
  return tableOptions.map((item, index) => {
    return (
      <Select.Option
        key={index}
        value={
          item == "无"
            ? null
            : item.value || item.value === ""
            ? item.value
            : item
        }
      >
        {item.name ? item.name : item}
      </Select.Option>
    );
  });
};
class TitleModalComponent extends Component {
  onChangeInput = (e) => {
    this.props.chartElementChange(e.target.value, this.props.key_title);
  };

  onChangeSelect = (value, key) => {
    this.props.chartElementChange(value, key);
  };

  shouldComponentUpdate(nextProps, nextState) {
    let nextPropsValue = JSON.stringify(nextProps);
    let nextStateValue = JSON.stringify(nextState);
    let prePropsValue = JSON.stringify(this.props);
    let preStateValue = JSON.stringify(this.state);
    return nextPropsValue !== prePropsValue || nextStateValue !== preStateValue;
  }

  bindColpickMethods = (type, bg_color, name) => {
    $(`#${type}`).colpick({
      layout: "rgbhex",
      livePreview: true,
      color: bg_color,
      onSubmit: (...args) => {
        this.props.chartElementChange(`#${args[1]}`, name);
        $(args[3]).colpickHide();
      },
    });
  };

  componentDidMount() {
    const { color_button, bg_color, key_title_color } = this.props;
    this.bindColpickMethods(color_button, bg_color, key_title_color);
  }

  render() {
    const {
      inputValue,
      title_font,
      title_size,
      bg_color,
      disabled,
      color_button,
      isImg,
      title,
      key_title_font,
      key_title_size,
    } = this.props;

    return (
      <div className="chart-type-container-box">
        <div className="title">{title ? title : "标题样式"}</div>
        <div className="input-title">
          <div>标题</div>
          <div>
            <Input
              onChange={this.onChangeInput}
              value={inputValue}
            />
          </div>
        </div>
        <div className="select-font">
          <div className="font">字体</div>
          <div className="select1">
            <Select
              onChange={(value) => this.onChangeSelect(value, key_title_font)}
              value={title_font}
            >
              {renderOptionMethod(isImg ? font_list_image : font_list)}
            </Select>
          </div>
          <div className="select2">
            <Select
              onChange={(value) => this.onChangeSelect(value, key_title_size)}
              value={title_size}
            >
              {renderOptionMethod(fontsize_list)}
            </Select>
          </div>
        </div>

        <div className="color-select">
          <div className="color">颜色</div>
          <div className="form-element-color-container">
            <div
              className="color-sample"
              style={{ background: bg_color }}
            ></div>
            <div className="color-rgba">{colorRgb(bg_color)}</div>
            <div
              className="color-button"
              style={disabled ? { cursor: "not-allowed" } : {}}
            >
              <div
                id={color_button}
                style={disabled ? { pointerEvents: "none" } : {}}
              >
                <img src={require("../../../image/color_template.png")} />
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }
}

class TagModalComponent extends Component {
  onChangeSelect = (value, key) => {
    this.props.chartElementChange(value, key);
  };

  bindColpickMethods = (type, bg_color, name) => {
    $(`#${type}`).colpick({
      layout: "rgbhex",
      livePreview: true,
      color: bg_color,
      onSubmit: (...args) => {
        this.props.chartElementChange(`#${args[1]}`, name);
        $(args[3]).colpickHide();
      },
    });
  };

  componentDidMount() {
    const { color_button, bg_color, key_text_color } = this.props;
    this.bindColpickMethods(color_button, bg_color, key_text_color);
  }

  componentDidUpdate(prevProps) {
    const { color_button, bg_color, key_text_color, display_type } = this.props;
    if (display_type && display_type !== prevProps.display_type) {
      this.bindColpickMethods(color_button, bg_color, key_text_color);
    }
  }

  render() {
    const {
      text_font,
      text_size,
      bg_color,
      disabled,
      color_button,
      rotate_list,
      text_rotate,
      isImg,
      title,
      children,
      key_text_font,
      key_text_size,
      key_text_rotate,
      display_type,
    } = this.props;
    return (
      <div className="chart-type-container-box">
        <div className="title">{title ? title : "标签样式"}</div>
        {children}
        {display_type == true || display_type == undefined ? (
          <div className="select-font">
            <div className="font">字体</div>
            <div className="select1">
              <Select
                onChange={(value) => this.onChangeSelect(value, key_text_font)}
                value={text_font}
              >
                {renderOptionMethod(isImg ? font_list_image : font_list)}
              </Select>
            </div>
            <div className="select2">
              <Select
                onChange={(value) => this.onChangeSelect(value, key_text_size)}
                value={text_size}
              >
                {renderOptionMethod(fontsize_list)}
              </Select>
            </div>
          </div>
        ) : null}

        {display_type == true || display_type == undefined ? (
          <div className="color-select">
            <div className="color">颜色</div>
            <div className="form-element-color-container">
              <div
                className="color-sample"
                style={{ background: bg_color }}
              ></div>
              <div className="color-rgba">{colorRgb(bg_color)}</div>
              <div
                className="color-button"
                style={disabled ? { cursor: "not-allowed" } : {}}
              >
                <div
                  id={color_button}
                  style={disabled ? { pointerEvents: "none" } : {}}
                >
                  <img src={require("../../../image/color_template.png")} />
                </div>
              </div>
            </div>
          </div>
        ) : null}
        {text_rotate != undefined ? (
          <div className="rotate-select">
            <div className="rotate-title">角度</div>
            <div className="select-container">
              <Select
                onChange={(value) =>
                  this.onChangeSelect(value, key_text_rotate)
                }
                value={text_rotate}
              >
                {renderOptionMethod(
                  rotate_list !== undefined ? rotate_list : rotate_common_list
                )}
              </Select>
            </div>
          </div>
        ) : null}
      </div>
    );
  }
}

class InputAddComponent extends Component {
  render() {
    const {
      labelName,
      labelNameStyle,
      inputAddonStyle,
      inputStyle,
      inputValue,
      defaulBool,
      toolTipBool,
      toolTip,
      title,
      placement,
      tooltipStatus,
      tooltipHintStatus,
      plusStatus,
      onPlusClick,
      disabled,
      ...other
    } = this.props;
    let value = defaulBool
      ? { defaultValue: inputValue }
      : { value: inputValue };
    return (
      <div
        className="input-add-component-box"
        style={{ ...inputAddonStyle }}
      >
        <span
          style={{
            color: "rgba(0, 0, 0, 0.6)",
            fontWeight: 500,
            ...labelNameStyle,
          }}
        >
          {labelName}
          {tooltipStatus ? (
            <Tooltip
              title={title}
              placement={placement || "top"}
            >
              <Icon
                type="info-circle"
                className="spe-label-icon"
              />
            </Tooltip>
          ) : (
            ""
          )}
          {tooltipHintStatus ? (
            <Tooltip
              title={title}
              placement={placement || "top"}
            >
              <span>
                <IconFontSymbol
                  icon="icon-hint"
                  style={{ paddingLeft: 5, paddingTop: 5, fontSize: 20 }}
                />
              </span>
            </Tooltip>
          ) : (
            ""
          )}
        </span>
        <Input
          {...value}
          {...other}
          style={{ width: 180, marginLeft: 10, ...inputStyle }}
        />
        <div onClick={onPlusClick}>
          {plusStatus ? (
            <IconFont
              icon="icon-add_group"
              style={{
                fontSize: "25px",
                marginLeft: "7px",
                cursor: disabled ? "not-allowed" : "pointer",
              }}
            />
          ) : (
            ""
          )}
        </div>
        {toolTipBool ? (
          <Tooltip
            placement="top"
            title={toolTip}
          >
            <Icon
              type="question-circle"
              style={{ fontSize: 16, color: "#999" }}
            />
          </Tooltip>
        ) : null}
      </div>
    );
  }
}
//空白框
class BlankComponent extends Component {
  render() {
    const {
      labelName,
      labelNameStyle,
      blackBoxStyle,
      blackDivStyle,
      tooltipStatus,
      title,
      placement,
      blackArr,
      deleteClick,
    } = this.props;
    return (
      <div
        className="black-component-box"
        style={{ ...blackBoxStyle }}
      >
        <span
          style={{
            color: "rgba(0, 0, 0, 0.6)",
            fontWeight: 500,
            paddingLeft: 5,
            ...labelNameStyle,
          }}
        >
          {labelName}
          {tooltipStatus ? (
            <Tooltip
              title={title}
              placement={placement || "top"}
            >
              <span>
                <IconFontSymbol
                  icon="icon-hint"
                  style={{ paddingLeft: 5, paddingTop: 5, fontSize: 20 }}
                />
              </span>
            </Tooltip>
          ) : (
            ""
          )}
        </span>
        <div
          className="black-box"
          style={blackDivStyle}
        >
          {(blackArr || []).map((item, index) => {
            return (
              <div
                className="black-list-box"
                key={item}
              >
                <div className="black-list">{item}</div>
                <div onClick={() => deleteClick && deleteClick(index)}>
                  <IconFont icon="icon-delete" />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }
}

//首页搜索下拉
class ChartOverDropdown extends Component {
  render() {
    const { menuArr, routeChange } = this.props;
    return (
      <div className="dropdown-component-box">
        <div className="chartOverview-menu-title">最近使用图表</div>
        <div className="chartOverview-menu-list-box">
          {menuArr.map((item) => (
            <div
              className="chartOverview-menu-list"
              key={item.icon_tag}
              onClick={() => routeChange(item.icon_tag)}
            >
              {item.plot_name}
            </div>
          ))}
        </div>
      </div>
    );
  }
}

// 云图汇banner轮播
let CloudBannerCarousel = React.forwardRef((props, ref) => {
  const {
    bannerList = [],

    routeChange,
    carouselChange,
  } = props;
  return (
    <div className="cloub-banner-carousel">
      <div
        className="banner-carousel-left"
        onClick={() => carouselChange("prev")}
      >
        <Icon
          type="left"
          className="carousel-left-icon"
        />
      </div>
      <div
        className="banner-carousel-right"
        onClick={() => carouselChange("next")}
      >
        <Icon
          type="right"
          className="carousel-right-icon"
        />
      </div>
      <Carousel
        autoplay
        ref={ref}
        pauseOnDotsHover={true}
        className="banner-carousel-box"
      >
        {bannerList.map((item) => (
          <div
            key={item.id}
            onClick={() => routeChange(item.link)}
          >
            <img
              src={item.banner_link}
              className="carousel-box-img"
            />
          </div>
        ))}
      </Carousel>
    </div>
  );
});

CloudBannerCarousel = memo(CloudBannerCarousel, (prevProps, nextProps) => {
  let preValue = JSON.stringify(prevProps.bannerList);
  let nextValue = JSON.stringify(nextProps.bannerList);
  return preValue === nextValue;
});

// 用户信息下拉菜单
const UserMenuComponent = memo(
  (props) => {
    const menuChange = (type, route) => {
      history.push(route);
      // if (type === "login") {
      //   removeLocalStorage("token");
      //   removeLocalStorage("user_info");
      // }
    };

    const { userInfo = {} } = props;
    // 判断是否是技术支持与管理员
    const isMange = useMemo(
      () => userInfo.role === "support" || userInfo.is_admin,
      [userInfo]
    );

    return (
      <Menu className="user-menu-component">
        <Menu.Item className="menu-component-item">
          <div className="component-item-info">
            <span className="item-info-title">{userInfo.username}</span>
            <span className="item-info-level">
              <img
                alt="用户等级"
                src={userLevelImg}
                className="info-level-img"
              />
              {userInfo.user_level}
            </span>
          </div>
          <div className="component-item-property">
            <span className="item-property-title">云贝：</span>
            <span className="item-property-count">{userInfo.user_yunbei}</span>
          </div>
        </Menu.Item>
        {personCenterList.map((item) => (
          <Menu.Item
            key={item.title}
            className="component-item-module"
            onClick={() =>
              menuChange(
                item.type,
                item.type === "video"
                  ? isMange
                    ? item.route
                    : item.routeHistory
                  : item.route
              )
            }
          >
            <span className="item-module-left">
              <IconFont
                icon={item.icon}
                iconClass="item-module-icon"
              />
              {item.title}
            </span>
            {/* TODO 后期重构加上反馈列表的新消息个数 */}
          </Menu.Item>
        ))}
      </Menu>
    );
  },
  (prevProps, nextProps) => {
    let prevV = JSON.stringify(prevProps.userInfo);
    let nextV = JSON.stringify(nextProps.userInfo);
    return prevV === nextV;
  }
);
// home首页轮播

let HomeBannerCarousel = React.forwardRef((props, ref) => {
  const { bannerList = [], carouselChange, routeChange, height } = props;
  return (
    <div className="h-carousel-box">
      <div className={`${bannerList.length > 0 ? "" : " hide"}`}>
        <div
          className="banner-carousel-left"
          onClick={() => carouselChange("prev")}
        >
          <Icon
            type="left"
            className="carousel-left-icon"
          />
        </div>
        <div
          className="banner-carousel-right"
          onClick={() => carouselChange("next")}
        >
          <Icon
            type="right"
            className="carousel-right-icon"
          />
        </div>
      </div>
      <Carousel
        dots={false}
        autoplay
        ref={ref}
        pauseOnDotsHover={true}
        className="h-carousel"
      >
        {bannerList.map((item) => (
          <div
            key={item.img}
            onClick={() => routeChange(item.path, item)}
            className="h-carousel-other"
          >
            <div
              style={{
                width: "100%",
                height: height || "536px",
                background: `url(${item.img}) center no-repeat`,
                backgroundSize: "cover",
              }}
            ></div>
          </div>
        ))}
      </Carousel>
    </div>
  );
});

HomeBannerCarousel = memo(HomeBannerCarousel, (prevProps, nextProps) => {
  let preValue = JSON.stringify(prevProps.bannerList);
  let nextValue = JSON.stringify(nextProps.bannerList);
  return preValue === nextValue;
});

// home页右侧联系我们侧边栏
class HomeConsult extends Component {
  constructor(props) {
    super(props);
    this.state = {
      scrollTop: 0,
    };
  }
  componentDidMount() {
    window.addEventListener("scroll", this.scrollChange);
  }
  componentWillUnmount() {
    window.removeEventListener("scroll", this.scrollChange);
  }
  scrollChange = () => {
    let scrollTop = document.documentElement.scrollTop;
    this.setState({
      scrollTop,
    });
  };
  render() {
    const { scrollTop } = this.state;
    const {
      consultBox,
      telphone,
      qrcode,
      feedback,
      feedbackStyle,
      qrcodeStyle,
      telphoneStyle,
      serviceBox,
    } = this.props;
    return (
      <div
        className="h-modules-consult"
        style={consultBox}
      >
        <div
          className={`${telphone ? "hide" : ""}`}
          style={telphoneStyle}
        >
          <Popover
            placement="left"
            style={{ paddingLeft: 0 }}
            content={
              <ul className="home-modules-consult-phone">
                <li>
                  <div className="icon-phone-box">
                    <IconFont
                      icon="icon-telephone"
                      style={{ fontSize: 22 }}
                    />
                  </div>
                  <div className="consult-phone-box">
                    联系电话
                    <br />
                    021-80118168
                  </div>
                </li>
                {/* <li>
                <div className="icon-phone-box">
                  <IconFont icon="icon-mailbox1" style={{ fontSize: 22 }} />
                </div>
                <div className="consult-phone-box">
                  联系邮箱
                  <br />
                  gc_support@personalbio.cn
                </div>
              </li> */}
              </ul>
            }
          >
            <div
              className="icon-customer_service-box"
              style={serviceBox}
            >
              <IconFont
                icon="icon-telephone"
                style={{ fontSize: 22 }}
              />
            </div>
          </Popover>
        </div>
        <div
          className={`${qrcode ? "hide" : ""}`}
          style={qrcodeStyle}
        >
          <Popover
            placement="left"
            style={{ height: 234 }}
            content={
              <div>
                <div style={{ textAlign: "center" }}>派森诺基因云</div>
                <img
                  src={require("../../../image/派森诺基因云公众号.jpg")}
                  style={{
                    width: 90,
                    height: 90,
                    border: "1px solid #e1e1e1",
                    marginTop: 3,
                    padding: 2,
                  }}
                />
              </div>
            }
          >
            <div
              className="icon-customer_service-box"
              style={serviceBox}
            >
              <IconFont
                icon="icon-genes_code"
                style={{ fontSize: 22 }}
              />
            </div>
          </Popover>
        </div>
        <div className={`${feedback ? " hide" : ""}`}>
          <Popover
            placement="left"
            style={{ height: 234 }}
            content="信息反馈与建议"
          >
            <Link
              target="_blank"
              to="/work/workCenter/SubmitWork"
            >
              <div
                className={`${
                  storageFn("token") ? "icon-customer_service-box" : "hide"
                }`}
                style={feedbackStyle}
              >
                <IconFont
                  icon="icon-feedback"
                  style={{ fontSize: 22 }}
                />
              </div>
            </Link>
          </Popover>
        </div>
        <div className={`${scrollTop > 700 ? "" : " hide"}`}>
          <a href="#top">
            <div className="icon-customer_service-top">
              <IconFont
                icon="icon-back_top"
                style={{ fontSize: 24 }}
              />
            </div>
          </a>
        </div>
      </div>
    );
  }
}

// checkbox列表框形式
class CheckboxGroupList extends Component {
  render() {
    const {
      labelName,
      checkboxGroupTitle,

      checkedList,
      checkedOptions,

      checkedChange,
      checkedAllChange,

      boxStyle,
      labelStyle,
      checkboxWrapStyle,
      checkboxListStyle,
    } = this.props;
    return (
      <div
        className="checkbox-group-list"
        style={boxStyle}
      >
        <div
          className="group-list-label"
          style={labelStyle}
        >
          {labelName}
        </div>
        <div
          className="group-list-main"
          style={checkboxWrapStyle}
        >
          <Checkbox
            disabled={!checkedOptions.length}
            indeterminate={
              checkedList.length && checkedList.length !== checkedOptions.length
            }
            checked={
              checkedList.length && checkedList.length === checkedOptions.length
            }
            onChange={checkedAllChange}
            className="list-main-checkbox"
          >
            {checkboxGroupTitle || "全部分组"}
          </Checkbox>
          <div
            className="list-main-frame"
            style={checkboxListStyle}
          >
            <CheckboxGroup
              className="main-frame-checkbox"
              value={checkedList}
              options={checkedOptions}
              onChange={checkedChange}
            />
          </div>
        </div>
      </div>
    );
  }
}

export {
  MultiCheckedIconOtherComponent,
  MultiCheckedSvgIconComponent,
  gradientColorsCollectionOther,
  disGraColorsCollectionOther,
  MultiCheckedIconComponent,
  ChartColorsOtherComponent,
  DiscreteGradientComponent,
  discreteColorsCollection,
  gradientColorsCollection,
  MoreFileUploadComponent,
  PureFileUploadComponent,
  TitleTooltipFnComponent,
  ThemeSetRotateComponent,
  disGraColorsCollection,
  DecimalDigitsComponent,
  DownloadMenuComponent,
  InviteBorderComponent,
  ChartColorsComponent,
  CloudUpdateComponent,
  CustomColorComponent,
  WidthHeightComponent,
  TableSubmitComponent,
  SelectInputComponent,
  FileUploadComponent,
  VerticalMultiChecked,
  CloudTitleComponent,
  MultiEmailComponent,
  ChartWidthComponent,
  ChartTypeComponent,
  LineStyleComponent,
  EditEmailComponent,
  ThemeSetComponent,
  discreteColorsArr,
  gradientColorsArr,
  TooltipComponent,
  heatMapColorsArr,
  ZoomOutComponent,
  SelectComponent,
  SliderComponent,
  disGraColorsArr,
  SwitchComponnet,
  SingleCheckbox,
  NodeSizeInput,
  RelationModal,
  heatMapColors,
  TableModal,
  SelectNode,
  FontSizeComponent,
  CustomRadioComponent,
  UploadFileList,
  SelectBgComponent,
  SliderIconComponent,
  SelectAndColorComponent,
  TitleModalComponent,
  TagModalComponent,
  InputAddComponent,
  BlankComponent,
  ChartOverDropdown,
  CloudBannerCarousel,
  UserMenuComponent,
  HomeBannerCarousel,
  HomeConsult,
  CheckboxGroupList,
};
