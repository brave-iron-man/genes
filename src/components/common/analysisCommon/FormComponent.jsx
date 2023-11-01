import React, { Component, Fragment } from "react";
import {
  Select,
  Checkbox,
  Radio,
  Icon,
  Popover,
  Slider,
  Tooltip,
  Switch,
  Dropdown,
  Menu,
  Modal,
  InputNumber,
} from "antd";
import { renderOptionMethod, colorRgb } from "../../../utils/tableMethods";
import { storageFn } from "../../../utils/utils";
import { font_list, fontsize_list } from "../../../utils/tableMethods";
import { IconFontSymbol, IconFont } from "../IconFontComponent";
import { Input } from "../uiComponents";
import $ from "jquery";
import "./../../../style/formComponent.less";

const { Option } = Select;

class SelectComponent extends Component {
  selectChange = (value) => {
    this.props.selectChartChange(value);
  };

  render() {
    const {
      selectOptionsArr,
      value,
      labelName,
      disabled,
      defaulBool,
      labelClass,
    } = this.props;
    let changeValue = defaulBool ? { value: value } : { defaultValue: value };
    return (
      <div className="form-details element-detail">
        <span className={labelClass ? "form-label-width" : "form-label"}>
          {labelName}
        </span>
        <div className="form-element">
          <Select
            {...changeValue}
            onChange={this.selectChange}
            disabled={disabled}
          >
            {renderOptionMethod(selectOptionsArr)}
          </Select>
        </div>
        {this.props.tipContents && (
          <Tooltip
            title={this.props.tipContents}
            placement="topLeft"
          >
            <span
              style={{
                marginLeft: "10px",
                cursor: "pointer",
                position: "relative",
                top: "2px",
                opacity: 0.4,
              }}
            >
              <IconFont icon="icon-doubt" />
            </span>
          </Tooltip>
        )}
      </div>
    );
  }
}

const heatMapColor = {
  first_color: ["#8C510A", "#F5F1E7", "#01665E"],
  second_color: ["#C51B7D", "#F8F0F4", "#4D9221"],
  third_color: ["#B2182B", "#F8EFE9", "#2166AC"],
  fourth_color: ["#0000FF", "#0CE2F2", "#FF0000"],
  fifth_color: ["#084081", "#6AC1C8", "#F7FCF0"],
  sixth_color: ["#0000FF", "#ffffff", "#FF0000"],
  seventh_color: ["#0000AA", "#A1FFDB", "#AA0000"],
  eighth_color: ["#3399CC", "#ffffff", "#FF6666"],
};
const heatMapcoloArr = [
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

class SelectIconComponent extends Component {
  selectChange = (value) => {
    this.props.selectChartChange(value);
  };

  render() {
    const { value, labelName, isValue } = this.props;
    return (
      <div className="form-details">
        <span className="form-label">{labelName}</span>
        <div className="form-element">
          {isValue ? (
            <Select
              value={value}
              onChange={this.selectChange}
            >
              {heatMapcoloArr.map((item, index) => {
                return (
                  <Option
                    key={index}
                    value={item.value}
                  >
                    <div className="select-icon-column">
                      <IconFontSymbol icon={item.icon} />
                      <span>{item.name}</span>
                    </div>
                  </Option>
                );
              })}
            </Select>
          ) : (
            <Select
              defaultValue={value}
              onChange={this.selectChange}
            >
              {heatMapcoloArr.map((item, index) => {
                return (
                  <Option
                    key={index}
                    value={item.value}
                  >
                    <div className="select-icon-column">
                      <IconFontSymbol icon={item.icon} />
                      <span>{item.name}</span>
                    </div>
                  </Option>
                );
              })}
            </Select>
          )}
        </div>
      </div>
    );
  }
}
class SelectIconStyleComponent extends Component {
  selectChange = (value) => {
    this.props.selectChartChange(value);
  };

  render() {
    const {
      value,
      labelName,
      disabled,
      defaultBool,
      selectBoxStyle,
      labelNameStyle,
      selectWrapStyle,
      selectStyle,
    } = this.props;
    const defaultValue = defaultBool
      ? {
          defaultValue: value,
        }
      : {
          value: value,
        };
    return (
      <div
        style={{
          display: "flex",
          alignItems: "center",
          marginTop: 30,
          ...selectBoxStyle,
        }}
      >
        <span
          style={{
            fontSize: 14,
            marginRight: 50,
            color: "rgba(0, 0, 0, 0.6)",
            ...labelNameStyle,
          }}
        >
          {labelName}
        </span>
        <div style={{ position: "relative", ...selectWrapStyle }}>
          <Select
            {...defaultValue}
            disabled={disabled}
            onChange={this.selectChange}
            style={{ width: 200, background: "#fff", ...selectStyle }}
          >
            {heatMapcoloArr.map((item, index) => {
              return (
                <Option
                  key={index}
                  value={item.value}
                >
                  <span style={{ position: "absolute", top: -35 }}>
                    <IconFontSymbol
                      icon={item.icon}
                      style={{ fontSize: 100 }}
                    />
                  </span>
                  <span style={{ marginRight: 110 }}></span>
                  {item.name}
                </Option>
              );
            })}
          </Select>
        </div>
      </div>
    );
  }
}

const valueArr = {
  first_color: [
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
  second_color: [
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
  third_color: [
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
  fourth_color: [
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
  fifth_color: [
    "#BF5A17",
    "#F0017F",
    "#386CB0",
    "#FDBF85",
    "#BEADD3",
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
  ],
  sixth_color: [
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
  seventh_color: [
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

// venn图颜色
const valueRgbArr = {
  first_color: [
    "rgba(59, 73, 146, 1)",
    "rgba(238, 0, 0, 1)",
    "rgba(0, 139, 69, 1)",
    "rgba(99, 24, 121, 1)",
    "rgba(0, 130, 128, 1)",
    "rgba(187, 0, 33, 1)",
  ],
  second_color: [
    "rgba(0, 70, 139, 1)",
    "rgba(237, 0, 0, 1)",
    "rgba(66, 181, 64, 1)",
    "rgba(0, 153, 180, 1)",
    "rgba(146, 94, 159, 1)",
    "rgba(253, 175, 145, 1)",
  ],
  third_color: [
    "rgba(188, 60, 41, 1)",
    "rgba(0, 114, 181, 1)",
    "rgba(225, 135, 39, 1)",
    "rgba(32, 133, 78, 1)",
    "rgba(120, 118, 177, 1)",
    "rgba(111, 153, 173, 1)",
  ],
  fourth_color: [
    "rgba(55, 78, 85, 1)",
    "rgba(223, 143, 68, 1)",
    "rgba(0, 161, 213, 1)",
    "rgba(178, 71, 69, 1)",
    "rgba(121, 175, 151, 1)",
    "rgba(106, 101, 153, 1)",
  ],
  fifth_color: [
    "rgba(191, 91, 23, 1)",
    "rgba(240, 2, 127, 1)",
    "rgba(56, 108, 176, 1)",
    "rgba(253, 192, 134, 1)",
    "rgba(190, 174, 212, 1)",
    "rgba(127, 201, 127, 1)",
  ],
  sixth_color: [
    "rgba(255, 102, 0, 1)",
    "rgba(255, 255, 102, 1)",
    "rgba(0, 153, 102, 1)",
    "rgba(255, 102, 102, 1)",
    "rgba(102, 102, 0, 1)",
    "rgba(204, 255, 204, 1)",
  ],
  seventh_color: [
    "rgba(230, 75, 53, 1)",
    "rgba(77, 187, 213, 1)",
    "rgba(0, 160, 135, 1)",
    "rgba(60, 84, 136, 1)",
    "rgba(243, 155, 127, 1)",
    "rgba(132, 145, 180, 1)",
  ],
};

// 花瓣图颜色
const flowerColors = {
  first_color: ["#FF6424", "#52D2EF", "#FFA624"],
  second_color: ["#FF6424", "#FF4372", "#FFA624", "#52D2EF", "#45CFA1"],
  third_color: [
    "#52EFE5",
    "#52D2EF",
    "#52B8EF",
    "#6393F1",
    "#E974FF",
    "#FFA057",
    "#FE5760",
  ],
  fourth_color: [
    "#FF4B71",
    "#FF6424",
    "#FFA624",
    "#B1EB53",
    "#65EB53",
    "#1AE5A4",
    "#58A6F5",
    "#6180FE",
    "#9A6CFE",
  ],
};
const flowerArr = [
  {
    name: "方案一",
    value: "first_color",
    icon: "icon-option_one",
  },
  {
    name: "方案二",
    value: "second_color",
    icon: "icon-option_two",
  },
  {
    name: "方案三",
    value: "third_color",
    icon: "icon-option_three",
  },
  {
    name: "方案四",
    value: "fourth_color",
    icon: "icon-option_four",
  },
];

const coloArr = [
  {
    name: "Science",
    value: "first_color",
    icon: "icon-aaas",
  },
  {
    name: "NPG",
    value: "seventh_color",
    icon: "icon-npg",
  },
  {
    name: "Lancet",
    value: "second_color",
    icon: "icon-lancet",
  },
  {
    name: "NEJM",
    value: "third_color",
    icon: "icon-nejm",
  },
  {
    name: "JAMA",
    value: "fourth_color",
    icon: "icon-jama",
  },
  {
    name: "Report1",
    value: "fifth_color",
    icon: "icon-report",
  },
  {
    name: "Report2",
    value: "sixth_color",
    icon: "icon-def-",
  },
];

class SelectIconColumnComponent extends Component {
  selectChange = (value) => {
    this.props.selectChartChange(value);
  };

  render() {
    const { value, labelName, disabled, colorsArr, labelClass, isValue } =
      this.props;
    const colors = colorsArr && colorsArr.length ? colorsArr : coloArr;
    return (
      <div className="form-details">
        <span className={labelClass ? "form-label-width" : "form-label"}>
          {labelName}
        </span>
        <div className="form-element">
          {isValue ? (
            <Select
              value={value}
              onChange={this.selectChange}
              disabled={disabled}
            >
              {colors.map((item, index) => {
                return (
                  <Option
                    key={index}
                    value={item.value}
                  >
                    <div className="select-icon-column">
                      <IconFontSymbol icon={item.icon} />
                      <span>{item.name}</span>
                    </div>
                  </Option>
                );
              })}
            </Select>
          ) : (
            <Select
              defaultValue={value}
              onChange={this.selectChange}
              disabled={disabled}
            >
              {colors.map((item, index) => {
                return (
                  <Option
                    key={index}
                    value={item.value}
                  >
                    <div className="select-icon-column">
                      <IconFontSymbol icon={item.icon} />
                      <span>{item.name}</span>
                    </div>
                  </Option>
                );
              })}
            </Select>
          )}
        </div>
      </div>
    );
  }
}

const colorAllObj = {
  ...valueArr,
  eighth_color: ["#8C510A", "#F5F1E7", "#01665E"],
  ninth_color: ["#C51B7D", "#F8F0F4", "#4D9221"],
  tenth_color: ["#B2182B", "#F8EFE9", "#2166AC"],
  eleventh_color: ["#0000FF", "#0CE2F2", "#FF0000"],
  twelfth_color: ["#084081", "#6AC1C8", "#F7FCF0"],
  thirteenth_color: ["#0000FF", "#ffffff", "#FF0000"],
  fourteenth_color: ["#0000AA", "#A1FFDB", "#AA0000"],
  fifteenth_color: ["#3399CC", "#ffffff", "#FF6666"],
};
const colorAllArr = [
  {
    name: "离散色",
    value: "disperse_color",
  },
  ...coloArr,
  {
    name: "渐变色",
    value: "gradient_color",
  },
  {
    name: "BrBG",
    value: "eighth_color",
    icon: "icon-brbg",
  },
  {
    name: "PiYG",
    value: "ninth_color",
    icon: "icon-piyg",
  },
  {
    name: "RdBu",
    value: "tenth_color",
    icon: "icon-rdbu",
  },
  {
    name: "bl2rd",
    value: "eleventh_color",
    icon: "icon-blrd",
  },
  {
    name: "gnbu",
    value: "twelfth_color",
    icon: "icon-gnbu",
  },
  {
    name: "Gwr",
    value: "thirteenth_color",
    icon: "icon-gwr",
  },
  {
    name: "matlablike",
    value: "fourteenth_color",
    icon: "icon-matlablike",
  },
  {
    name: "Bwr",
    value: "fifteenth_color",
    icon: "icon-bwr",
  },
];

const unsupportValue = ["渐变型", "离散型"];
class SelectIconColumnStyle extends Component {
  selectChange = (value) => {
    if (unsupportValue.indexOf(value) !== -1) return;
    this.props.selectChartChange(value);
  };
  render() {
    const {
      value,
      labelName,
      disabled,
      defaultBool,
      colorsArr,
      colorBool,
      selectBoxStyle,
      labelNameStyle,
      selectWrapStyle,
      selectStyle,
      optionValueStyle,
    } = this.props;
    const colors = colorBool
      ? colorAllArr
      : colorsArr && colorsArr.length
      ? colorsArr
      : coloArr;

    let valueObj = defaultBool
      ? {
          defaultValue: value,
        }
      : {
          value: value,
        };
    return (
      <div
        style={{
          display: "flex",
          alignItems: "center",
          marginTop: 30,
          ...selectBoxStyle,
        }}
      >
        <span
          style={{
            color: "rgba(0, 0, 0, 0.6)",
            fontSize: 14,
            marginRight: 50,
            ...labelNameStyle,
          }}
        >
          {labelName}
        </span>
        <div
          style={{
            position: "relative",
            overflow: "hidden",
            ...selectWrapStyle,
          }}
        >
          <Select
            {...valueObj}
            onChange={this.selectChange}
            disabled={disabled}
            style={{ width: 200, ...selectStyle }}
          >
            {colors.map((item, index) => {
              return (
                <Option
                  key={index}
                  value={item.value || item.name}
                >
                  {item.icon ? (
                    <span>
                      <span style={{ position: "absolute", top: "-35px" }}>
                        <IconFontSymbol
                          icon={item.icon}
                          style={{ fontSize: "100px" }}
                        />
                      </span>
                      <span
                        style={{ marginRight: 110, ...optionValueStyle }}
                      ></span>
                      {item.name}
                    </span>
                  ) : (
                    <div>{item.name}</div>
                  )}
                </Option>
              );
            })}
          </Select>
        </div>
      </div>
    );
  }
}

class MultiCheckboxComponent extends Component {
  render() {
    const {
      labelName,
      checkedArr,
      checkedContainer,
      labelNameStyle,
      checkedStyle,
      checkBoxStyle,
      checkedItemStyle,
      checkboxStyle,
      checkedTxtStyle,
      checkboxChartChange,
    } = this.props;

    return (
      <div style={{ display: "flex", ...checkedContainer, ...checkBoxStyle }}>
        <span
          style={{
            whiteSpace: "nowrap",
            color: "rgba(0, 0, 0, 0.6)",
            fontWeight: 500,
            fontFamily: "PingFang",
            ...labelNameStyle,
          }}
        >
          {labelName}
        </span>
        <div style={{ display: "flex", marginLeft: 24, ...checkedStyle }}>
          <span style={{ ...checkedItemStyle }}>
            {checkedArr.map((item, index) => (
              <Checkbox
                onChange={(e) => checkboxChartChange(e.target.checked, index)}
                checked={item.checked}
                key={item.txt || item.label}
                disabled={item.disabled}
                style={{ marginLeft: 0, ...checkboxStyle }}
              >
                <span
                  style={{
                    fontWeight: 500,
                    fontFamily: "PingFang",
                    color: "rgba(0, 0, 0, 0.6)",
                    fontWeight: 500,
                    checkedTxtStyle,
                  }}
                >
                  {item.txt || item.label}
                </span>
              </Checkbox>
            ))}
          </span>
        </div>
      </div>
    );
  }
}

class CheckboxComponent extends Component {
  onChange = (e) => {
    this.props.checkboxChartChange(e.target.checked);
  };

  render() {
    const { labelName, checkboxName, checked, disabled } = this.props;

    return (
      <div className="form-details">
        <span className="form-label">{labelName}</span>
        <div className="form-element">
          <Checkbox
            onChange={this.onChange}
            checked={checked}
            disabled={disabled ? disabled : false}
          >
            {checkboxName}
          </Checkbox>
        </div>
      </div>
    );
  }
}

class RadioComponent extends Component {
  onChange = (e) => {
    this.props.radioChartChange(e.target.value);
  };

  render() {
    const { labelName, radioArr, value } = this.props;
    return (
      <div className="form-details">
        <span className="form-label">{labelName}</span>
        <div className="form-element">
          <Radio.Group
            onChange={this.onChange}
            value={value}
          >
            {radioArr.map((item, index) => {
              return (
                <Radio
                  value={item.value}
                  key={index}
                >
                  {item.name}
                </Radio>
              );
            })}
          </Radio.Group>
        </div>
        {this.props.tipContents && (
          <Tooltip
            title={this.props.tipContents}
            placement="topLeft"
          >
            <span
              style={{
                marginLeft: "10px",
                cursor: "pointer",
                position: "relative",
                top: "2px",
                opacity: 0.4,
              }}
            >
              <IconFont icon="icon-doubt" />
            </span>
          </Tooltip>
        )}
      </div>
    );
  }
}

class RadioWordwrap extends Component {
  onChange = (e) => {
    this.props.radioChange(
      this.props.type
        ? {
            type: this.props.type,
            value: e.target.value,
          }
        : e.target.value
    );
  };
  render() {
    const {
      labelName,
      radioArr,
      defaultStatus,
      value,
      radioStyle,
      labelNameStyle,
      radioGroupStyle,
      radioGroupSubStyle,
      radioGroupSubArrStyle,
      radioGroupSubSpanStyle,
      radioGroupSubSpanArrStyle,
      tooltipIconStyle,
      tooltipIconTitle,
      disabled,
      tooltipStatus,
      title,
      placement,
    } = this.props;
    let defaultObj = defaultStatus ? { defaultValue: value } : { value: value };
    return (
      <div style={{ display: "flex", ...radioStyle }}>
        <span style={{ whiteSpace: "nowrap", ...labelNameStyle }}>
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
        <div style={{ display: "flex", flexWrap: "wrap", ...radioGroupStyle }}>
          {
            <Radio.Group
              onChange={this.onChange}
              disabled={disabled}
              {...defaultObj}
            >
              {radioArr.map((item, index) => (
                <Radio
                  disabled={item && item.disabled}
                  value={typeof item === "object" ? item.value : item}
                  style={
                    radioGroupSubArrStyle && radioGroupSubArrStyle.length
                      ? {
                          ...radioGroupSubArrStyle[index],
                          ...radioGroupSubStyle,
                        }
                      : { ...radioGroupSubStyle }
                  }
                  key={typeof item === "object" ? item.value : item}
                >
                  <span
                    style={
                      radioGroupSubSpanArrStyle &&
                      radioGroupSubSpanArrStyle.length
                        ? {
                            ...radioGroupSubSpanArrStyle[index],
                            ...radioGroupSubSpanStyle,
                          }
                        : { ...radioGroupSubSpanStyle }
                    }
                  >
                    {typeof item === "object" ? item.name : item}
                  </span>
                </Radio>
              ))}
            </Radio.Group>
          }
        </div>
        {tooltipIconTitle ? (
          <Tooltip
            placement="top"
            title={tooltipIconTitle}
          >
            <Icon
              type="question-circle"
              style={{
                display: "none",
                marginBottom: -5,
                fontSize: 16,
                color: "rgba(0,0,0,0.2)",
                ...tooltipIconStyle,
              }}
            />
          </Tooltip>
        ) : (
          ""
        )}
      </div>
    );
  }
}

class InputComponent extends Component {
  onChange = (e) => {
    this.props.inputChartChange(e.target.value, this.props.title);
  };

  render() {
    const { labelName, placeholder, addonBefore } = this.props;
    const tipsElement = (text) => {
      return <span>{text}</span>;
    };
    return (
      <div>
        {addonBefore ? (
          <div className="form-details">
            <span className="form-label form-label-addon">{labelName}</span>
            <div className="form-element">
              <Input
                onChange={this.onChange}
                placeholder={placeholder}
                addonBefore={tipsElement(addonBefore)}
                className="addon-ant-input-other"
              />
            </div>
          </div>
        ) : (
          <div className="form-details">
            <span className="form-label">{labelName}</span>
            <div className="form-element">
              <Input
                onChange={this.onChange}
                placeholder={placeholder}
                className="ant-input-other"
              />
            </div>
          </div>
        )}
      </div>
    );
  }
}

class InputOtherComponent extends Component {
  onChange = (e) => {
    this.props.inputChartChange(e.target.value, this.props.title);
  };

  render() {
    const { labelName, placeholder, value, addonBefore } = this.props;
    const tipsElement = (text) => {
      return <span>{text}</span>;
    };
    return (
      <div>
        {addonBefore ? (
          <div className="form-details">
            <span className="form-label form-label-addon">{labelName}</span>
            <div className="form-element">
              <Input
                onChange={this.onChange}
                placeholder={placeholder}
                addonBefore={tipsElement(addonBefore)}
                className="addon-ant-input-other"
                value={value}
              />
            </div>
            {this.props.tipContents && (
              <Tooltip
                title={this.props.tipContents}
                placement="topLeft"
              >
                <span
                  style={{
                    marginLeft: "10px",
                    cursor: "pointer",
                    position: "relative",
                    top: "2px",
                    opacity: 0.4,
                  }}
                >
                  <IconFont icon="icon-doubt" />
                </span>
              </Tooltip>
            )}
          </div>
        ) : (
          <div className="form-details">
            <span className="form-label">{labelName}</span>
            <div className="form-element">
              <Input
                onChange={this.onChange}
                placeholder={placeholder}
                className="ant-input-other"
                value={value}
              />
            </div>
            {this.props.tipContents && (
              <Tooltip
                title={this.props.tipContents}
                placement="topLeft"
              >
                <span
                  style={{
                    marginLeft: "10px",
                    cursor: "pointer",
                    position: "relative",
                    top: "2px",
                    opacity: 0.4,
                  }}
                >
                  <IconFont icon="icon-doubt" />
                </span>
              </Tooltip>
            )}
          </div>
        )}
      </div>
    );
  }
}

class SelectOtherComponent extends Component {
  selectChange = (value, type, key) => {
    this.props.selecteOtherChange(value, type, key);
  };

  render() {
    const {
      fontsizeSelectOptionsArr,
      fontSelectOptionsArr,
      fontValue,
      fontsizeValue,
      title_font,
      title_size,
      text_font,
      text_size,
      type,
    } = this.props;
    return (
      <div className="form-details">
        <span className="form-label">字体</span>
        <div className="form-element">
          <Select
            defaultValue={fontValue}
            onChange={(value) =>
              this.selectChange(
                value,
                "font",
                type == "tag" ? text_font : title_font
              )
            }
            style={{ width: "140px" }}
          >
            {renderOptionMethod(fontSelectOptionsArr)}
          </Select>
          <Select
            defaultValue={fontsizeValue}
            onChange={(value) =>
              this.selectChange(
                value,
                "fontSize",
                type == "tag" ? text_size : title_size
              )
            }
            style={{ width: "60px", marginLeft: "20px" }}
          >
            {renderOptionMethod(fontsizeSelectOptionsArr)}
          </Select>
        </div>
      </div>
    );
  }
}

class ColpickComponent extends Component {
  render() {
    const { bg_color, color_button, label_name, disabled, labelClass } =
      this.props;
    return (
      <div className="form-details">
        <span
          className={labelClass ? "form-label-width" : "form-label"}
          style={{ position: "relative", top: "-11px" }}
        >
          {label_name ? label_name : "颜色"}
        </span>
        <div className="form-element">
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
                <img
                  src={require("../../../image/color_template.png")}
                  alt=""
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }
}

class SelectColpickComponent extends Component {
  render() {
    const {
      selectColpickStyle,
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
      <div
        style={{ display: "flex", alignItems: "center", ...selectColpickStyle }}
      >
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
        <div style={{ display: "flex", marginLeft: 34, ...selectBoxStyle }}>
          <Select
            {...value}
            style={{
              width: 150,
              marginRight: 9,
              fontWeight: "normal",
              ...selectStyle,
            }}
            disabled={disabled}
            onChange={selectChange}
          >
            {selectArr.map((item, index) => (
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
              width: 60,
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

class SelectAnalysisComponent extends Component {
  selectChange = (value) => {
    this.props.selectChange(value);
  };
  render() {
    const {
      value,
      selectOptionsArr,
      labelName,
      isValue,
      isdropdownMatchSelectWidth,
      isSplitParams,
      isDisabled,
    } = this.props;
    return (
      <div className="element-detail">
        <span className="form-content-label">{labelName}</span>
        {isValue ? (
          <Select
            value={value}
            onChange={this.selectChange}
            dropdownMatchSelectWidth={isdropdownMatchSelectWidth ? false : true}
            disabled={isDisabled ? true : false}
          >
            {isSplitParams
              ? renderOptionMethod(selectOptionsArr, isSplitParams)
              : renderOptionMethod(selectOptionsArr)}
          </Select>
        ) : (
          <Select
            defaultValue={value}
            onChange={this.selectChange}
            dropdownMatchSelectWidth={isdropdownMatchSelectWidth ? false : true}
            disabled={isDisabled ? true : false}
          >
            {isSplitParams
              ? renderOptionMethod(selectOptionsArr, isSplitParams)
              : renderOptionMethod(selectOptionsArr)}
          </Select>
        )}
        {this.props.tipContents && (
          <Tooltip title={this.props.tipContents}>
            <span
              style={{
                marginLeft: "10px",
                cursor: "pointer",
                color: "#cccccc",
                position: "relative",
                top: "2px",
              }}
            >
              <IconFont icon="icon-doubt" />
            </span>
          </Tooltip>
        )}
      </div>
    );
  }
}

class RadioAnalysisComponent extends Component {
  radioChange = (e) => {
    this.props.radioChange(e.target.value);
  };

  render() {
    const { radioList, radioValue, labelName, isValue, isOtherStyle } =
      this.props;
    return (
      <div
        className={
          isOtherStyle ? "element-detail other-radio-style" : "element-detail"
        }
      >
        <span className="form-content-label">{labelName}</span>
        {isValue ? (
          <Radio.Group
            value={radioValue}
            onChange={this.radioChange}
            style={isOtherStyle ? { width: "140px" } : {}}
          >
            {radioList.map((item, index) => {
              return (
                <Radio
                  value={item.value}
                  key={index}
                  disabled={item.disable}
                >
                  {item.name}
                </Radio>
              );
            })}
          </Radio.Group>
        ) : (
          <Radio.Group
            defaultValue={radioValue}
            onChange={this.radioChange}
          >
            {radioList.map((item, index) => {
              return (
                <Radio
                  value={item.value}
                  key={index}
                  disabled={item.disable}
                >
                  {item.name}
                </Radio>
              );
            })}
          </Radio.Group>
        )}

        {this.props.tipContents && (
          <Tooltip title={this.props.tipContents}>
            <span
              style={{
                marginLeft: "10px",
                cursor: "pointer",
                color: "#cccccc",
                position: "relative",
                top: "0px",
              }}
            >
              <IconFont icon="icon-doubt" />
            </span>
          </Tooltip>
        )}
      </div>
    );
  }
}

const tipsElement = (text) => {
  return <span>{text}</span>;
};

class InputAddonAnalysisComponent extends Component {
  onChange = (e) => {
    this.props.inputAnalysisChange(e.target.value);
  };

  render() {
    const { inputValue, labelName, placeholder, leftTip, isDisabled } =
      this.props;

    return (
      <div className="element-detail">
        <span className="form-content-label input-label">{labelName}</span>
        <Input
          type="text"
          addonBefore={tipsElement(leftTip ? leftTip : "Top")}
          onChange={this.onChange}
          value={inputValue}
          placeholder={placeholder ? placeholder : ""}
          disabled={isDisabled ? true : false}
        />
        {this.props.tipContents && (
          <Tooltip title={this.props.tipContents}>
            <span
              style={{
                marginLeft: "10px",
                cursor: "pointer",
                color: "#cccccc",
                position: "relative",
                top: "5px",
              }}
            >
              <IconFont icon="icon-doubt" />
            </span>
          </Tooltip>
        )}
      </div>
    );
  }
}

class InputAnalysisComponent extends Component {
  onChange = (e) => {
    this.props.inputAnalysisChange(e.target.value);
  };

  render() {
    const { inputValue, labelName, placeholder, isDisabled } = this.props;

    return (
      <div className="element-detail">
        <span className="form-content-label">{labelName}</span>
        <Input
          type="text"
          onChange={this.onChange}
          value={inputValue}
          placeholder={placeholder ? placeholder : ""}
          disabled={isDisabled ? true : false}
          className="input-analysis"
        />
      </div>
    );
  }
}

class IconFoldComponent extends Component {
  foldClick = () => {
    if (this.props.isFold) {
      $(".right-process-content").animate(
        {
          width: "455px",
        },
        () => {
          this.props.foldCallBack(false);
        }
      );
      $(".left-process-content").animate({
        width: $(".analysis-process-content").width() - 465 + "px",
      });
    } else {
      $(".right-process-content").animate(
        {
          width: "0px",
        },
        () => {
          this.props.foldCallBack(true);
        }
      );
      $(".left-process-content").animate({
        width: "100%",
      });
    }
  };
  render() {
    return (
      <Popover content={<span>{this.props.isFold ? "展开" : "收起"}</span>}>
        <div
          style={{
            fontSize: "15px",
            position: "absolute",
            left: "0px",
            top: "280px",
            cursor: "pointer",
            width: "14px",
            height: "40px",
            background: "#ddd",
            color: "#fff",
            lineHeight: "40px",
            textAlign: "center",
            borderRadius: "2px",
          }}
          onClick={this.foldClick}
        >
          <Icon
            type={this.props.isFold ? `caret-left` : `caret-right`}
            style={{ color: "#999999" }}
          />
        </div>
      </Popover>
    );
  }
}
class Transparency extends Component {
  render() {
    let {
      labelName,
      transparencyStyle,
      labelNameStyle,
      iconStyle,
      sliderStyle,
      ...others
    } = this.props;
    return (
      <div
        style={{ display: "flex", alignItems: "center", ...transparencyStyle }}
      >
        <span
          style={{
            color: "rgba(0, 0, 0, 0.6)",
            fontWeight: 500,
            ...labelNameStyle,
          }}
        >
          {labelName ? labelName : "透明度"}
        </span>
        <img
          src={require("../../../image/opacity.png")}
          style={{
            width: 16,
            height: 16,
            marginLeft: 37,
            marginRight: 20,
            ...iconStyle,
          }}
          alt="透明度"
        />
        <Slider
          {...others}
          style={{ width: 182, margin: 0, ...sliderStyle }}
        />
      </div>
    );
  }
}

class MultiSelectComponent extends Component {
  render() {
    const {
      labelName,
      selectLeftArr,
      selectRightArr,
      selectLeftValue,
      selectRightValue,
      selectContainer,
      labelNameStyle,
      selectStyle,
      selectLeftStyle,
      selectRightStyle,
      selectLeftChange,
      selectRightChange,
      selectLeftDisabled,
      selectRightDisabled,
    } = this.props;
    return (
      <div
        style={{
          display: "flex",
          alignItems: "center",
          ...selectContainer,
        }}
      >
        <span
          style={{
            whiteSpace: "nowrap",
            color: "rgba(0, 0, 0, 0.6)",
            fontWeight: 500,
            fontFamily: "PingFang",
            ...labelNameStyle,
          }}
        >
          {labelName}
        </span>
        <div
          style={{
            display: "flex",
            marginLeft: 35,
            ...selectStyle,
          }}
        >
          <Select
            value={selectLeftValue}
            onChange={selectLeftChange}
            disabled={selectLeftDisabled}
            style={{ width: 120, fontWeight: "normal", ...selectLeftStyle }}
          >
            {selectLeftArr.map((item, index) => (
              <Option
                value={typeof item !== "object" ? item : item.value}
                key={typeof item !== "object" ? item : item.value}
              >
                {typeof item !== "object" ? item : item.name}
              </Option>
            ))}
          </Select>
          <Select
            value={selectRightValue}
            onChange={selectRightChange}
            disabled={selectRightDisabled}
            style={{
              width: 87,
              marginLeft: 12,
              fontWeight: "normal",
              ...selectRightStyle,
            }}
          >
            {selectRightArr.map((item, index) => (
              <Option
                value={typeof item !== "object" ? item : item.value}
                key={typeof item !== "object" ? item : item.value}
              >
                {typeof item !== "object" ? item : item.name}
              </Option>
            ))}
          </Select>
        </div>
      </div>
    );
  }
}

class InputAddonComponent extends Component {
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
      ...other
    } = this.props;
    let value = defaulBool
      ? { defaultValue: inputValue }
      : { value: inputValue };

    return (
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
          <span>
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
          </span>
        </span>
        <Input
          {...value}
          {...other}
          style={{ width: 218, marginLeft: 10, ...inputStyle }}
        />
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

class SelectOwnComponent extends Component {
  render() {
    const {
      selectArr,
      labelName,
      labelNameStyle,
      selectBoxStyle,
      selectStyle,
      defaultBool,
      selectValue,
      selectChange,
      dropdownMatchSelectWidth,
      ...other
    } = this.props;
    let value = defaultBool
      ? { defaultValue: selectValue }
      : { value: selectValue };
    return (
      <div style={{ display: "flex", alignItems: "center", ...selectBoxStyle }}>
        <span style={{ ...labelNameStyle }}>{labelName}</span>
        <Select
          {...other}
          style={{ width: 210, marginLeft: 14, ...selectStyle }}
          {...value}
          dropdownMatchSelectWidth={!!dropdownMatchSelectWidth}
          onChange={selectChange}
        >
          {selectArr.map((item, index) => (
            <Select.Option
              index={index}
              value={typeof item === "object" ? item.value : item}
              key={typeof item === "object" ? item.value : item}
            >
              {typeof item === "object" ? item.name : item}
            </Select.Option>
          ))}
        </Select>
      </div>
    );
  }
}

class LabelSwitchComponent extends Component {
  render() {
    const {
      labelStyle,
      labelName,
      labelNameStyle,
      checkboxStyle,
      checkboxValueStyle,
      checkboxValue,
      checkboxChange,
      defaulBool,
      checked,
      disabled,
    } = this.props;
    let checkedValue = defaulBool
      ? {
          defaultChecked: checked,
        }
      : {
          checked: checked,
        };
    return (
      <div style={{ display: "flex", labelStyle }}>
        <span style={{ ...labelNameStyle }}>{labelName}</span>
        <Checkbox
          style={{ ...checkboxStyle }}
          {...checkedValue}
          disabled={disabled}
          onChange={checkboxChange}
        >
          <span style={{ ...checkboxValueStyle }}>{checkboxValue}</span>
        </Checkbox>
      </div>
    );
  }
}

class CheckedAlternativeScheme extends Component {
  render() {
    const {
      labelName,
      selectValue,
      defaultBool,
      selectArr,
      displayArr,
      selectDisabled,
      checkedDisabled,
      alternativeChange,
      alternativeLi,
      alternativeUl,
      alternativeWrap,
      alternativeSelect,
      alternativeContainer,
      labelNameStyle,
      checkboxChange,
      checkboxAllChange,
      indeterminate,
      checkedAll,
      alternativeBox,
    } = this.props;
    const value = defaultBool
      ? { defaultValue: selectValue }
      : { value: selectValue };
    return (
      <div style={{ display: "flex", ...alternativeContainer }}>
        <span
          style={{
            fontSize: 14,
            color: "rgba(0, 0, 0, 0.6)",
            fontFamily: "PingFang",
            ...labelNameStyle,
          }}
        >
          {labelName}
        </span>
        <div style={{ marginLeft: 40, ...alternativeWrap }}>
          <Select
            {...value}
            disabled={selectDisabled}
            style={{ width: 220, ...alternativeSelect }}
            onChange={alternativeChange}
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
          <div
            style={{
              position: "relative",
              display: displayArr.length ? "block" : "none",
              width: 220,
              paddingTop: 8,
              marginTop: 10,
              border: "1px solid #E1E1E1",
              color: checkedDisabled ? "rgba(0, 0, 0, 0.25)" : "inherit",
              background: checkedDisabled ? "#f5f5f5" : "#fff",
              ...alternativeBox,
            }}
          >
            <ul
              style={{
                height: 128,
                overflow: "auto",
                whiteSpace: "nowrap",
                marginBottom: 32,
                ...alternativeUl,
              }}
            >
              {displayArr.map((item, index) => (
                <li
                  style={{
                    height: 32,
                    paddingLeft: 16,
                    lineHeight: "32px",
                    ...alternativeLi,
                  }}
                  key={typeof item === "object" ? item.value : item}
                >
                  <Checkbox
                    onChange={(e) => checkboxChange(e.target.checked, index)}
                    checked={item.checked}
                  >
                    {typeof item === "object" ? item.value : item}
                  </Checkbox>
                </li>
              ))}
            </ul>
            <div
              style={{
                position: "absolute",
                bottom: 0,
                height: 32,
                width: "100%",
                paddingLeft: 16,
                lineHeight: "32px",
                background: "#f5f5f5",
                ...alternativeLi,
              }}
            >
              <Checkbox
                checked={checkedAll}
                indeterminate={indeterminate}
                onChange={checkboxAllChange}
                disabled={!displayArr.length}
              >
                全选
              </Checkbox>
            </div>
          </div>
        </div>
      </div>
    );
  }
}

class AlternativeScheme extends Component {
  render() {
    const {
      disabled,
      labelName,
      selectValue,
      defaultBool,
      selectArr,
      displayArr,
      alternativeChange,
      alternativeLi,
      alternativeUl,
      alternativeWrap,
      alternativeSelect,
      alternativeContainer,
      labelNameStyle,
    } = this.props;
    const value = defaultBool
      ? { defaultValue: selectValue }
      : { value: selectValue };
    return (
      <div style={{ display: "flex", ...alternativeContainer }}>
        <span
          style={{
            fontSize: 14,
            color: "rgba(0, 0, 0, 0.6)",
            fontFamily: "PingFang",
            ...labelNameStyle,
          }}
        >
          {labelName}
        </span>
        <div style={{ marginLeft: 40, ...alternativeWrap }}>
          <Select
            {...value}
            disabled={disabled}
            style={{ width: 220, ...alternativeSelect }}
            onChange={alternativeChange}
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
          <ul
            style={{
              display: displayArr.length ? "block" : "none",
              width: 220,
              minHeight: 50,
              maxHeight: 114,
              paddingTop: 8,
              paddingLeft: 16,
              paddingBottom: 8,
              marginTop: 10,
              whiteSpace: "nowrap",
              textOverflow: "ellipsis",
              overflowX: "hidden",
              overflowY: "auto",
              border: "1px solid #E1E1E1",
              color: disabled ? "rgba(0, 0, 0, 0.25)" : "inherit",
              background: disabled ? "#f5f5f5" : "#fff",
              ...alternativeUl,
            }}
          >
            {displayArr.map((item, index) => (
              <li
                style={{ height: 32, lineHeight: "32px", ...alternativeLi }}
                key={typeof item === "object" ? item.value : item}
              >
                {typeof item === "object" ? item.value : item}
              </li>
            ))}
          </ul>
        </div>
      </div>
    );
  }
}
class IntelligenteAlternativeScheme extends Component {
  render() {
    const {
      disabled,
      labelName,
      selectValue,
      showNewGroup,
      defaultBool,
      selectArr,
      displayArr,
      alternativeChange,
      alternativeLi,
      alternativeUl,
      alternativeWrap,
      alternativeSelect,
      alternativeContainer,
      labelNameStyle,
    } = this.props;
    const value = defaultBool
      ? { defaultValue: selectValue }
      : { value: selectValue };
    return (
      <div
        style={{ display: "flex", ...alternativeContainer }}
        className="intelligent-alternative-scheme"
      >
        <span
          style={{
            ...labelNameStyle,
          }}
          className="ia-scheme-label"
        >
          {labelName}
        </span>
        <div
          style={{ marginLeft: 40, ...alternativeWrap }}
          className="ia-scheme-box"
        >
          <div
            style={{}}
            className="ias-box-header"
          >
            <Select
              {...value}
              showSearch
              disabled={disabled}
              style={{ width: 242, marginRight: 10, ...alternativeSelect }}
              onChange={alternativeChange}
              className="iasb-header-select"
            >
              {selectArr.map((item, index) => (
                <Select.Option
                  value={
                    typeof item === "object"
                      ? item.value || item.compare_name
                      : item
                  }
                  key={
                    typeof item === "object"
                      ? item.value || item.compare_name
                      : item
                  }
                >
                  {typeof item === "object"
                    ? item.name || item.compare_name
                    : item}
                </Select.Option>
              ))}
            </Select>
            <Tooltip title="新建分组方案">
              <div
                onClick={showNewGroup}
                className={`iasbh-select-group ${disabled ? " hide" : ""}`}
              >
                <IconFont icon="icon-add_group" />
              </div>
            </Tooltip>
          </div>
          <ul
            className="ias-box-content"
            style={{
              color: disabled ? "rgba(0, 0, 0, 0.25)" : "inherit",
              background: disabled ? "#f5f5f5" : "#fff",
              ...alternativeUl,
            }}
          >
            {displayArr.map((item, index) => (
              <li
                className="iasb-content-li"
                style={{ height: 32, lineHeight: "32px", ...alternativeLi }}
                key={typeof item === "object" ? item.value : item}
              >
                {typeof item === "object" ? item.value : item}
              </li>
            ))}
          </ul>
        </div>
      </div>
    );
  }
}

class SlideSwitch extends Component {
  render() {
    const {
      labelName,
      defaultBool,
      checked,
      switchChange,
      switchContainer,
      labelNameStyle,
      switchStyle,
    } = this.props;
    const value = defaultBool
      ? { defaultChecked: checked }
      : { checked: checked };
    return (
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          ...switchContainer,
        }}
      >
        <span
          style={{ fontSize: 14, fontFamily: "PingFang", ...labelNameStyle }}
        >
          {labelName}
        </span>
        <Switch
          {...value}
          onChange={switchChange}
          size="small"
          style={{ ...switchStyle }}
        />
      </div>
    );
  }
}

// 可扩展
class DownloadBtn extends Component {
  render() {
    const {
      downloadHide,
      downloadArr,
      exportFile,
      downloadContainer,
      downloadWrapStyle,
      downloadIconStyle,
    } = this.props;
    const downloadMenu = (
      <Menu>
        {downloadArr.map((item, index) => (
          <Menu.Item
            key={typeof item === "object" ? item.value : item}
            onClick={() =>
              exportFile(typeof item === "object" ? item.type : item)
            }
          >
            {typeof item === "object" ? item.value : item}
          </Menu.Item>
        ))}
      </Menu>
    );

    return (
      <div
        style={{ display: "flex", alignItems: "center", ...downloadContainer }}
      >
        <Dropdown
          overlay={downloadMenu}
          placement="bottomCenter"
        >
          <div
            className={`${downloadHide ? " hide" : ""}`}
            style={{
              display: "flex",
              width: 32,
              height: 32,
              justifyContent: "center",
              alignItems: "center",
              cursor: "pointer",
              borderRadius: 2,
              background: "rgb(240, 240, 240)",
              ...downloadWrapStyle,
            }}
          >
            <IconFont
              icon="icon-download"
              style={{ ...downloadIconStyle }}
            />
          </div>
        </Dropdown>
      </div>
    );
  }
}

class ShowGroupName extends Component {
  render() {
    const {
      groupNameContainer,
      labelNameStyle,
      labelName,
      selectContainer,
      topArr,
      topValue,
      bottomValue,
      topDefaultBool,
      bottomDefaultBool,
      topChange,
      bottomChange,
      topDisabled,
      bottomDisabled,
      selectTopStyle,
      inputBottomStyle,
      placeholder,
      selectTopWrapStyle,
      inputBottomWrapStyle,
      addonBefore,
    } = this.props;
    let placeholderObj = placeholder
      ? {
          placeholder: placeholder,
        }
      : {};
    let topVal = topDefaultBool
      ? { defaultValue: topValue }
      : { value: topValue };
    let bottomVal = bottomDefaultBool
      ? { defaultValue: bottomValue }
      : { value: bottomValue };
    return (
      <div
        style={{
          display: "flex",
          alignItems: "flex-start",
          ...groupNameContainer,
        }}
      >
        <span
          style={{
            whiteSpace: "nowrap",
            color: "rgba(0, 0, 0, 0.6)",
            fontWeight: 500,
            fontFamily: "PingFang",
            ...labelNameStyle,
          }}
        >
          {labelName}
        </span>
        <div
          style={{
            marginLeft: 32,
            ...selectContainer,
          }}
        >
          <div style={{ ...selectTopWrapStyle }}>
            <Select
              style={{ width: 242, ...selectTopStyle }}
              {...topVal}
              onChange={topChange}
              disabled={!topArr.length || topDisabled}
            >
              {topArr.map((item, index) => (
                <Select.Option
                  value={typeof item === "object" ? item.value : item}
                  key={typeof item === "object" ? item.value : item}
                >
                  {typeof item === "object" ? item.name : item}
                </Select.Option>
              ))}
            </Select>
          </div>
          <div style={{ marginTop: 20, ...inputBottomWrapStyle }}>
            <Input
              style={{ width: 242, ...inputBottomStyle }}
              addonBefore={addonBefore ? addonBefore : "TOP"}
              disabled={!topArr.length || bottomDisabled}
              {...bottomVal}
              {...placeholderObj}
              onChange={bottomChange}
            />
          </div>
        </div>
      </div>
    );
  }
}

class CheckedGroup extends Component {
  render() {
    const {
      checkedGroupStyle,
      labelNameStyle,
      labelName,
      checkedWrapStyle,
      checkedAllStyle,
      checkedArr,
      checkedAllChange,
      checkedAll,
      checkedAllName,
      checkedChange,
      indeterminate,
      checkboxWrapStyle,
      checkboxSpanStyle,
    } = this.props;
    return (
      <div style={{ display: "flex", ...checkedGroupStyle }}>
        <span
          style={{
            whiteSpace: "nowrap",
            color: "rgba(0, 0, 0, 0.6)",
            fontWeight: 500,
            fontFamily: "PingFang",
            ...labelNameStyle,
          }}
        >
          {labelName}
        </span>
        <div style={{ marginLeft: 32, ...checkedWrapStyle }}>
          <div
            style={{
              display: "flex",
              fontWeight: "normal",
              ...checkedAllStyle,
            }}
          >
            <Checkbox
              indeterminate={indeterminate}
              onChange={checkedAllChange}
              disabled={!checkedArr.length}
              checked={checkedAll}
            >
              {checkedAllName ? checkedAllName : "全部分组"}
            </Checkbox>
          </div>
          <ul
            style={{
              position: "relative",
              width: 242,
              height: 124,
              marginTop: 12,
              paddingLeft: 15,
              overflow: "auto",
              borderRadius: 2,
              border: "1px solid rgba(204,204,204,1)",
              ...checkboxWrapStyle,
            }}
          >
            {checkedArr.map((item, index) => (
              <li
                key={item.name || item.label}
                style={{
                  margin: "10px 0",
                }}
              >
                <Checkbox
                  checked={item.checked}
                  disabled={item.disabled}
                  style={{ fontWeight: "normal" }}
                  onChange={(e) =>
                    checkedChange(e, item.name || item.label, index)
                  }
                >
                  <span
                    style={{
                      display: "inline-block",
                      width: 176,
                      lineHeight: 1,
                      whiteSpace: "nowrap",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      verticalAlign: "middle",
                      ...checkboxSpanStyle,
                    }}
                  >
                    {item.name || item.label}
                  </span>
                </Checkbox>
              </li>
            ))}
            <li
              className={`${!checkedArr.length ? " " : " hide"}`}
              style={{
                position: "absolute",
                top: "50%",
                left: "50%",
                color: "#ccc",
                transform: "translate(-50%, -50%)",
              }}
            >
              暂无数据
            </li>
          </ul>
        </div>
      </div>
    );
  }
}
class ChartSwitch extends Component {
  render() {
    const {
      chartContainer,
      chartWrap,
      chartArr,
      chartChange,
      labelName,
      labelNameStyle,
    } = this.props;
    return (
      <div style={{ display: "flex", ...chartContainer }}>
        <span
          style={{
            whiteSpace: "nowrap",
            color: "rgba(0, 0, 0, 0.6)",
            fontWeight: 500,
            fontFamily: "PingFang",
            ...labelNameStyle,
          }}
        >
          {labelName}
        </span>
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            marginLeft: 33,
            ...chartWrap,
          }}
        >
          {chartArr.map((item, index) => (
            <Popover
              key={item.title}
              content={item.title}
              placement="bottom"
              overlayClassName="chart-switch-popover"
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                  width: 40,
                  height: 40,
                  marginRight: 15,
                  marginBottom: 10,
                  cursor: "pointer",
                  ...item.style,
                }}
                onClick={() => chartChange(index, item)}
              >
                {item.type === "simple" ? (
                  <IconFont
                    style={{ fontSize: 35, ...item.simpleStyle }}
                    icon={item.selected ? item.iconActive : item.icon}
                  />
                ) : (
                  <IconFontSymbol
                    style={{ fontSize: 35, ...item.complexStyle }}
                    icon={item.selected ? item.iconActive : item.icon}
                  />
                )}
              </div>
            </Popover>
          ))}
        </div>
      </div>
    );
  }
}

class UpdownLinkage extends Component {
  render() {
    let {
      upArr,
      downArr,
      labelName,
      upChange,
      downChange,
      updownContainer,
      labelNameStyle,
      updownStyle,
      upStyle,
      downStyle,
    } = this.props;
    return (
      <div style={{ display: "flex", ...updownContainer }}>
        <span
          style={{
            whiteSpace: "nowrap",
            color: "rgba(0, 0, 0, 0.6)",
            fontWeight: 500,
            fontFamily: "PingFang",
            ...labelNameStyle,
          }}
        >
          {labelName}
        </span>
        <div style={{ marginLeft: 20, fontWeight: "normal", ...updownStyle }}>
          <div style={{ display: "flex", flexWrap: "wrap", ...upStyle }}>
            {!!upArr.length &&
              upArr.map((item, index) => (
                <Checkbox
                  onChange={(e) => upChange(e, index)}
                  checked={typeof item === "object" ? item.checked : item}
                  key={index}
                  style={{ color: "rgba(0, 0, 0, 0.4)" }}
                >
                  {typeof item === "object" ? item.value : item}
                </Checkbox>
              ))}
          </div>
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              marginTop: 10,
              ...downStyle,
            }}
          >
            {!!downArr.length &&
              downArr.map((item, index) => (
                <Checkbox
                  onChange={(e) => downChange(e, index)}
                  checked={typeof item === "object" ? item.checked : item}
                  key={index}
                  disabled={typeof item === "object" ? item.disabled : false}
                  style={{ color: "rgba(0, 0, 0, 0.4)" }}
                >
                  {typeof item === "object" ? item.value : item}
                </Checkbox>
              ))}
          </div>
        </div>
      </div>
    );
  }
}

/* 删除分组 */
const DelGroupModal = (props) => {
  const { groupVisible, delGroup } = props;
  return (
    <Fragment>
      <Modal
        title="删除分组"
        cancelText="取消"
        okText="确认"
        visible={groupVisible}
        onOk={() => delGroup("ok")}
        onCancel={() => delGroup("cancel")}
      >
        {props.children}
      </Modal>
    </Fragment>
  );
};

class SelectDelIconComponent extends Component {
  render() {
    let {
      selectDel,
      labelName,
      selectArr,
      isDelete,
      value,
      defaultBool,
      selectChange,
      dropdownMatchSelectWidth,
    } = this.props;
    let valueObj = defaultBool ? { defaultValue: value } : { value: value };
    return (
      <div className="select-delicon-component">
        <span className="sd-component-label">{labelName}</span>
        <div className="sd-component-area">
          <Select
            {...valueObj}
            className="sdc-area-select"
            onChange={selectChange}
            dropdownMatchSelectWidth={dropdownMatchSelectWidth}
          >
            {selectArr.map((item) => (
              <Option
                className="sdca-select-option"
                key={typeof item === "object" ? item.value : item}
                value={typeof item === "object" ? item.value : item}
              >
                <span
                  className="sdcas-option-span"
                  style={{ display: "flex", justifyContent: "space-between" }}
                >
                  <span className="sdcaso-span-txt">
                    {typeof item === "object" ? item.value : item}
                  </span>
                  <span
                    className={`sdcaso-span-icon ${isDelete ? "" : " hide"}`}
                  >
                    <Icon
                      type="delete"
                      className="sdcaso-icon-del"
                      style={{ marginLeft: 10 }}
                      onClick={(e) => {
                        e.stopPropagation();
                        selectDel &&
                          selectDel(
                            typeof item === "object" ? item.value : item
                          );
                      }}
                    />
                  </span>
                </span>
              </Option>
            ))}
          </Select>
        </div>
      </div>
    );
  }
}

const WordCloudColorArr = [
  {
    group: "first",
    name: "离散型",
    children: [
      {
        name: "Set1",
        value: "Set1",
        icon: "icon-Set1",
      },
      {
        name: "Set2",
        value: "Set2",
        icon: "icon-set2",
      },
      {
        name: "tab10",
        value: "tab10",
        icon: "icon-tab10",
      },
      {
        name: "tab20",
        value: "tab20",
        icon: "icon-tab20",
      },
      {
        name: "brg",
        value: "brg",
        icon: "icon-brg",
      },
      {
        name: "CMRmap",
        value: "CMRmap",
        icon: "icon-CMRmap",
      },
      {
        name: "gist_ncar",
        value: "gist_ncar",
        icon: "icon-gist_ncar",
      },
      {
        name: "hsv",
        value: "hsv",
        icon: "icon-hsv",
      },
      {
        name: "gnuplot",
        value: "gnuplot",
        icon: "icon-gnuplot",
      },
      {
        name: "jet",
        value: "jet",
        icon: "icon-jet",
      },
      {
        name: "rainbow",
        value: "rainbow",
        icon: "icon-rainbow1",
      },
      {
        name: "terrain",
        value: "terrain",
        icon: "icon-terrain",
      },
    ],
  },
  {
    group: "second",
    name: "渐变型",
    children: [
      {
        name: "autumn",
        value: "autumn",
        icon: "icon-autumn",
      },
      {
        name: "cool",
        value: "cool",
        icon: "icon-cool",
      },
      {
        name: "gray",
        value: "gray",
        icon: "icon-gray",
      },
      {
        name: "hot",
        value: "hot",
        icon: "icon-hot1",
      },
      {
        name: "OrRd",
        value: "OrRd",
        icon: "icon-OrRd",
      },
      {
        name: "plasma",
        value: "plasma",
        icon: "icon-plasma",
      },
      {
        name: "spring",
        value: "spring",
        icon: "icon-spring",
      },
      {
        name: "BrBG",
        value: "BrBG",
        icon: "icon-BrBG",
      },
      {
        name: "bwr",
        value: "bwr",
        icon: "icon-bwr1",
      },
      {
        name: "coolwarm",
        value: "coolwarm",
        icon: "icon-coolwarm",
      },
      {
        name: "PiYG",
        value: "PiYG",
        icon: "icon-PiYG",
      },
      {
        name: "Spectral",
        value: "Spectral",
        icon: "icon-spectral",
      },
      {
        name: "summer",
        value: "summer",
        icon: "icon-summer",
      },
      {
        name: "winter",
        value: "winter",
        icon: "icon-winter",
      },
    ],
  },
];

class SelectPlotType extends Component {
  render() {
    const imageTypeArr = this.props.imageTypeArr;
    imageTypeArr.forEach((item) => {
      if (item.value == this.props.value) {
        item.select = true;
      } else {
        item.select = false;
      }
    });
    return (
      <div className="select-icon-new-container">
        {imageTypeArr.map((item) => {
          return (
            <Popover
              content={
                <div>
                  <p>{item.name}</p>
                </div>
              }
              key={item.name}
              placement="bottom"
              overlayClassName="selectedIcon-popover"
            >
              <div
                className="select-details"
                key={item.name}
                onClick={() => {
                  this.props.selectIconMethod(item.value);
                }}
              >
                <IconFontSymbol
                  icon={item.select ? item.selectIcon : item.icon}
                />
              </div>
            </Popover>
          );
        })}
      </div>
    );
  }
}

class ColorColpickComponent extends Component {
  render() {
    return (
      <div
        className="color-template-box chart-common-plot"
        style={this.props.style}
      >
        <div
          className="color-template"
          style={{ marginBottom: 0 }}
        >
          <div className="color-template-item1 new-chart-title">
            {this.props.title ? this.props.title : "颜色"}
          </div>
          <div className="color-template-item2 new-right-element-color">
            <div
              style={{ background: this.props.colpick_color }}
              className="color-template-bg"
            ></div>
            <div className="color-template-val">
              {colorRgb(this.props.colpick_color)}
            </div>
            <div className={`${this.props.classType} color-template-icon`}>
              <img src={require("../../../image/color_template.png")} />
            </div>
          </div>
        </div>
      </div>
    );
  }
}

class TextStyleComponent extends Component {
  render() {
    const f_list = this.props.font_list ? this.props.font_list : font_list;
    const size_list = this.props.fontsize_list
      ? this.props.fontsize_list
      : fontsize_list;
    return (
      <div>
        <div className="third-title tag-common-plot">
          {this.props.element_title ? this.props.element_title : "文本样式"}
        </div>
        <div className="caption">
          <div className="caption-item1 new-chart-title">标题</div>
          <Input
            value={this.props.param[this.props.title]}
            onChange={(e) =>
              this.props.formValueChange(
                e.target.value,
                this.props.title,
                this.props.param_name
              )
            }
            className="caption-item2 new-right-element"
          />
        </div>
        <div className="family">
          <div className="family-item1 new-chart-title">字体</div>
          <Select
            value={this.props.param[this.props.title_font]}
            onChange={(value) =>
              this.props.formValueChange(
                value,
                this.props.title_font,
                this.props.param_name
              )
            }
            className="family-item2 new-family-item2"
          >
            {f_list.map((item) => (
              <Option
                key={item.value}
                value={item.value}
              >
                {item.name}
              </Option>
            ))}
          </Select>

          <Select
            value={this.props.param[this.props.title_size]}
            onChange={(value) =>
              this.props.formValueChange(
                value,
                this.props.title_size,
                this.props.param_name
              )
            }
            className="size-item2 new-size-item2"
          >
            {size_list.map((val) => (
              <Option
                key={val}
                value={val}
              >
                {val}
              </Option>
            ))}
          </Select>
        </div>
        <ColorColpickComponent
          {...{
            classType: this.props.classType,
            colpick_color: this.props.param[this.props.color_key],
          }}
        />
      </div>
    );
  }
}

class TagStyleComponent extends Component {
  render() {
    const f_list = this.props.font_list ? this.props.font_list : font_list;
    const size_list = this.props.fontsize_list
      ? this.props.fontsize_list
      : fontsize_list;
    return (
      <div>
        <div
          className="third-title tag-common-plot"
          style={this.props.style}
        >
          {this.props.element_title ? this.props.element_title : "标签样式"}
        </div>
        <div
          className="family"
          style={this.props.styleOther}
        >
          <div className="family-item1 new-chart-title">字体</div>
          <Select
            value={this.props.param[this.props.text_font]}
            onChange={(value) =>
              this.props.isTag
                ? this.props.formValueChange(
                    value,
                    this.props.text_font,
                    this.props.param_name,
                    "tag"
                  )
                : this.props.formValueChange(
                    value,
                    this.props.text_font,
                    this.props.param_name
                  )
            }
            className="family-item2 new-family-item2"
          >
            {f_list.map((item) => (
              <Option
                key={item.value}
                value={item.value}
              >
                {item.name}
              </Option>
            ))}
          </Select>

          <Select
            value={this.props.param[this.props.text_size]}
            onChange={(value) =>
              this.props.isTag
                ? this.props.formValueChange(
                    value,
                    this.props.text_size,
                    this.props.param_name,
                    "tag"
                  )
                : this.props.formValueChange(
                    value,
                    this.props.text_size,
                    this.props.param_name
                  )
            }
            className="size-item2 new-size-item2"
          >
            {size_list.map((val) => (
              <Option
                key={val}
                value={val}
              >
                {val}
              </Option>
            ))}
          </Select>
        </div>
        <ColorColpickComponent
          {...{
            classType: this.props.classType,
            colpick_color: this.props.param[this.props.color_key],
          }}
        />
      </div>
    );
  }
}

class ChartColorSelect extends Component {
  render() {
    const {
      boxStyle,
      selectStyle,
      selectClass = "new-right-element",
    } = this.props;

    return (
      <div>
        <div
          className="chart-color chart-common-plot"
          style={boxStyle}
        >
          <div className="chart-color-item1 new-chart-title">
            {this.props.element_name ? this.props.element_name : "图表颜色"}
          </div>
          <Select
            value={this.props.param[this.props.name]}
            className={`chart-color-select ${selectClass}`}
            onChange={(value) =>
              this.props.formValueChange(
                value,
                this.props.name,
                this.props.param_name
              )
            }
            disabled={this.props.disabled}
            style={selectStyle}
          >
            {this.props.selectList.map((item, index) => {
              return (
                <Option
                  key={index}
                  value={item.value}
                >
                  <div className="select-icon-column">
                    <IconFontSymbol icon={item.icon} />
                    <span>{item.name}</span>
                  </div>
                </Option>
              );
            })}
          </Select>
          {this.props.isModal ? (
            <IconFontSymbol
              icon={"icon-add_group"}
              style={{
                marginLeft: "10px",
                fontSize: "20px",
                cursor: "pointer",
              }}
              onClick={() => this.props.modalContent(true)}
            />
          ) : null}
        </div>
      </div>
    );
  }
}

class ChartSelectPlotType extends Component {
  render() {
    return (
      <div
        className="chart-type cancel-border-bottom chart-common-plot"
        style={{ paddingBottom: "0" }}
      >
        <div className="chart-type-item1 new-chart-title">
          {this.props.element_name ? this.props.element_name : "图表类型"}
        </div>
        <SelectPlotType
          imageTypeArr={this.props.imageTypeArr}
          selectIconMethod={(value) =>
            this.props.formValueChange(
              value,
              this.props.name,
              this.props.param_name
            )
          }
          value={this.props.param[this.props.name]}
        />
      </div>
    );
  }
}

class ChartRadioComponent extends Component {
  render() {
    return (
      <div
        className={
          this.props.className
            ? "chart-style cancel-border-bottom chart-common-plot other-class-radio"
            : "chart-style cancel-border-bottom chart-common-plot"
        }
        style={this.props.style}
      >
        <div
          className="chart-style-item1 new-chart-title"
          style={this.props.titleStyle}
        >
          {this.props.element_name}
        </div>
        <div className="chart-style-item2">
          <Radio.Group
            onChange={(e) =>
              this.props.formValueChange(
                e.target.value,
                this.props.name,
                this.props.param_name
              )
            }
            value={this.props.param[this.props.name]}
            disabled={this.props.disabled}
          >
            {this.props.radioArr.map((item, index) => {
              return (
                <Radio
                  value={item.value}
                  key={index}
                >
                  {item.name}
                </Radio>
              );
            })}
          </Radio.Group>
        </div>
      </div>
    );
  }
}

class ChartOpacity extends Component {
  render() {
    return (
      <div
        className="chart-style cancel-border-bottom chart-common-plot"
        style={this.props.style}
      >
        <div className="chart-style-item1 new-chart-title">
          {this.props.element_name ? this.props.element_name : "透明度"}
        </div>
        <div
          className="chart-style-item2 new-right-element"
          style={{ display: "flex", alignItems: "center" }}
        >
          {this.props.isOther ? null : (
            <IconFont
              icon={
                this.props.prevIcon ? this.props.prevIcon : "icon-transparent"
              }
              style={{
                width: "16px",
                height: "16px",
                color: "#cccccc",
              }}
            />
          )}

          <Slider
            min={this.props.min}
            max={this.props.max}
            step={this.props.step}
            value={Number(this.props.param[this.props.name])}
            onChange={(value) =>
              this.props.formValueChange(
                value,
                this.props.name,
                this.props.param_name
              )
            }
            style={
              this.props.isOther
                ? { width: 230, position: "relative", top: 2 }
                : {
                    width: 144,
                    marginLeft: 20,
                    marginRight: 20,
                    position: "relative",
                    top: 2,
                  }
            }
          />
          {this.props.isOther ? null : (
            <IconFont
              icon={this.props.nextIcon ? this.props.nextIcon : "icon-opaque"}
              style={{
                width: "16px",
                height: "16px",
                color: "#cccccc",
              }}
            />
          )}
        </div>
      </div>
    );
  }
}

class ChartCheckComponent extends Component {
  render() {
    return (
      <div
        className="chart-color cancel-border-bottom chart-common-plot"
        style={this.props.style}
      >
        <div className="chart-style-item1 new-chart-title">
          {this.props.element_name}
        </div>
        <div className="chart-style-item2">
          <Checkbox
            checked={this.props.param[this.props.name]}
            onChange={(e) =>
              this.props.formValueChange(
                e.target.checked,
                this.props.name,
                this.props.param_name
              )
            }
          >
            <span className="check-val">{this.props.check_name}</span>
          </Checkbox>
        </div>
      </div>
    );
  }
}

class ChartSelectPlot extends Component {
  render() {
    return (
      <div
        className="chart-style cancel-border-bottom chart-common-plot"
        style={this.props.style}
      >
        <div
          className="chart-color-item1 new-chart-title"
          style={this.props.titleStyle}
        >
          {this.props.element_name}
        </div>
        <Select
          style={this.props.styleSelect}
          value={this.props.param[this.props.name]}
          className={
            this.props.styleSelect
              ? "chart-color-select"
              : "chart-color-select new-right-element"
          }
          onChange={(value) =>
            this.props.formValueChange(
              value,
              this.props.name,
              this.props.param_name
            )
          }
          disabled={this.props.disabled}
        >
          {this.props.selectArr.map((item, index) => {
            return (
              <Option
                value={item.value ? item.value : item}
                key={index}
              >
                {item.name ? item.name : item}
              </Option>
            );
          })}
        </Select>
      </div>
    );
  }
}

class ChartSelectIconPlot extends Component {
  render() {
    return (
      <div
        className="chart-style cancel-border-bottom chart-common-plot"
        style={this.props.style}
      >
        <div className="chart-color-item1 new-chart-title">
          {this.props.element_name}
        </div>
        <Select
          value={this.props.param[this.props.name]}
          className="chart-color-select new-right-element"
          onChange={(value) =>
            this.props.formValueChange(
              value,
              this.props.name,
              this.props.param_name
            )
          }
        >
          {this.props.selectIconList.map((item, index) => {
            return (
              <Option
                key={index}
                value={item.value}
              >
                <span>
                  <IconFontSymbol
                    icon={item.icon}
                    style={{ fontSize: "14px" }}
                  />
                </span>
                <span style={{ marginRight: "10px" }}></span>
                {item.name}
              </Option>
            );
          })}
        </Select>
      </div>
    );
  }
}

class ChartInputPlot extends Component {
  render() {
    return (
      <div className="chart-color cancel-border-bottom chart-common-plot">
        <div className="chart-style-item1 new-chart-title">
          {this.props.element_name}
        </div>
        <Input
          value={this.props.param[this.props.name]}
          onChange={(e) =>
            this.props.formValueChange(
              e.target.value,
              this.props.name,
              this.props.param_name
            )
          }
          placeholder={this.props.placeholder}
          className="chart-color-select new-right-element"
          disabled={this.props.disabled}
        />
      </div>
    );
  }
}

class ChartInputNumberPlot extends Component {
  render() {
    return (
      <div
        className="chart-style cancel-border-bottom chart-common-plot"
        style={this.props.style}
      >
        <div
          className="chart-style-item1 new-chart-title"
          style={this.props.titleStyle}
        >
          {this.props.element_name}
        </div>
        <div
          className="chart-style-item2 new-right-element"
          style={this.props.inputStyle}
        >
          <InputNumber
            value={this.props.param[this.props.name]}
            min={this.props.min}
            max={this.props.max}
            step={this.props.step}
            disabled={this.props.disabled}
            onChange={(e) =>
              this.props.formValueChange(
                e,
                this.props.name,
                this.props.param_name
              )
            }
            placeholder={this.props.placeholder}
            type="number"
            className="caption-item2"
            style={{ width: "230px" }}
          />
        </div>
      </div>
    );
  }
}

class ChartSwitchPlot extends Component {
  render() {
    return (
      <div className="chart-color cancel-border-bottom chart-common-plot">
        <div className="chart-style-item1 new-chart-title">
          {this.props.element_name}
        </div>
        <div className="chart-style-item2">
          <Switch
            checked={this.props.param[this.props.name]}
            onChange={(e) =>
              this.props.formValueChange(
                e,
                this.props.name,
                this.props.param_name
              )
            }
          />
        </div>
      </div>
    );
  }
}

class ChartSliderInputPlot extends Component {
  render() {
    return (
      <div>
        <div
          className="chart-style cancel-border-bottom chart-common-plot"
          style={this.props.style}
        >
          <div className="chart-style-item1 new-chart-title">
            {this.props.element_name}
          </div>
          <div
            className="chart-style-item2 new-right-element"
            style={{ display: "flex", alignItems: "center" }}
          >
            {this.props.prevIcon ? (
              <IconFontSymbol
                icon={this.props.prevIcon}
                style={{
                  width: "16px",
                  height: "16px",
                }}
              />
            ) : null}
            <Slider
              min={this.props.min}
              max={this.props.max}
              step={this.props.step}
              value={Number(this.props.param[this.props.name])}
              onChange={(value) =>
                this.props.formValueChange(
                  value,
                  this.props.name,
                  this.props.param_name
                )
              }
              style={
                this.props.prevIcon
                  ? {
                      width: 180,
                      marginLeft: 10,
                      marginRight: 10,
                      position: "relative",
                      top: "-1px",
                    }
                  : {
                      width: 220,
                      marginLeft: 0,
                      marginRight: 0,
                      position: "relative",
                      top: 0,
                    }
              }
            />
            {this.props.nextIcon ? (
              <IconFontSymbol
                icon={this.props.nextIcon}
                style={{
                  width: "16px",
                  height: "16px",
                }}
              />
            ) : null}
          </div>
        </div>

        <div
          className="chart-style cancel-border-bottom"
          style={{ paddingTop: 0, paddingBottom: 0 }}
        >
          <div className="chart-style-item1 new-chart-title"></div>
          <div
            className="chart-style-item2 new-right-element"
            style={{ display: "flex", alignItems: "center" }}
          >
            {this.props.prevIcon ? (
              <span style={{ marginLeft: "25px" }}>{this.props.min}</span>
            ) : (
              <span>{this.props.min}</span>
            )}
            <Input
              style={
                this.props.prevIcon
                  ? {
                      width: "52px",
                      marginLeft: "55px",
                      marginRight: "55px",
                      textAlign: "center",
                    }
                  : {
                      width: "52px",
                      marginLeft: "80px",
                      marginRight: "70px",
                      textAlign: "center",
                    }
              }
              disabled={true}
              value={this.props.param[this.props.name]}
            />
            <span>{this.props.max}</span>
          </div>
        </div>
      </div>
    );
  }
}

class ChartCheckBoxPlot extends Component {
  render() {
    return (
      <div
        className="chart-style cancel-border-bottom chart-common-plot"
        style={{ alignItems: "baseline" }}
      >
        <div className="chart-style-item1 new-chart-title">
          {this.props.element_name}
        </div>
        <div
          className="chart-style-item2"
          style={{ width: "230px" }}
        >
          {this.props.checkArr.map((item, index) => {
            return (
              <Checkbox
                key={index}
                checked={
                  !this.props.isOther
                    ? this.props.param[item.name]
                    : this.props.param[item.name] === "1"
                    ? true
                    : false
                }
                onChange={(e) =>
                  this.props.formValueChange(
                    e.target.checked,
                    item.name,
                    this.props.param_name
                  )
                }
                style={{
                  width: "105px",
                  marginLeft: 0,
                  marginBottom: "5px",
                }}
              >
                <span className="check-val">{item.check_name}</span>
              </Checkbox>
            );
          })}
        </div>
      </div>
    );
  }
}

const downloadArr = [
  {
    type: "png",
    txt: "下载 PNG 图片",
  },
  {
    type: "jpg",
    txt: "下载 JPG 图片",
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

const downloadImgArr = [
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

const downloadImgNoSvgArr = [
  {
    type: "png",
    txt: "下载 PNG 图片",
  },
  {
    type: "pdf",
    txt: "下载 PDF 文件",
  },
];

const downloadImgTableArr = [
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
  {
    type: "table",
    txt: "结果表格",
  },
];

const downloadImgTableOtherArr = [
  {
    type: "png",
    txt: "下载 PNG 图片",
  },
  {
    type: "pdf",
    txt: "下载 PDF 文件",
  },
  {
    type: "table",
    txt: "结果表格",
  },
];

const getTokenFn = () => {
  return storageFn("token");
};

export {
  SelectIconComponent,
  SelectComponent,
  CheckboxComponent,
  RadioComponent,
  RadioWordwrap,
  InputComponent,
  SelectOtherComponent,
  ColpickComponent,
  SelectAnalysisComponent,
  RadioAnalysisComponent,
  InputAddonAnalysisComponent,
  IconFoldComponent,
  SelectIconColumnComponent,
  valueArr,
  valueRgbArr,
  heatMapColor,
  Transparency,
  MultiCheckboxComponent,
  MultiSelectComponent,
  InputAddonComponent,
  SelectOwnComponent,
  InputAnalysisComponent,
  LabelSwitchComponent,
  InputOtherComponent,
  SelectColpickComponent,
  flowerColors,
  flowerArr,
  SelectIconStyleComponent,
  SelectIconColumnStyle,
  coloArr,
  heatMapcoloArr,
  AlternativeScheme,
  SlideSwitch,
  DownloadBtn,
  ShowGroupName,
  CheckedGroup,
  ChartSwitch,
  UpdownLinkage,
  DelGroupModal,
  CheckedAlternativeScheme,
  IntelligenteAlternativeScheme,
  SelectDelIconComponent,
  WordCloudColorArr,
  SelectPlotType,
  ColorColpickComponent,
  TextStyleComponent,
  TagStyleComponent,
  ChartColorSelect,
  ChartSelectPlotType,
  ChartRadioComponent,
  ChartOpacity,
  ChartCheckComponent,
  ChartSelectPlot,
  ChartInputPlot,
  ChartInputNumberPlot,
  ChartSwitchPlot,
  ChartSelectIconPlot,
  ChartSliderInputPlot,
  ChartCheckBoxPlot,
  downloadArr,
  downloadImgArr,
  downloadImgNoSvgArr,
  downloadImgTableArr,
  downloadImgTableOtherArr,
  getTokenFn,
};
