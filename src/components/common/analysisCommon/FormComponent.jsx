import React, { Component } from "react";
import {
  Select,
  Checkbox,
  Radio,
  Input,
  Icon,
  Popover,
  Slider,
  Tooltip
} from "antd";
import { renderOptionMethod, colorRgb } from "../../../utils/tableMethods";
import { IconFontSymbol } from "../IconFontComponent";
import $ from "jquery";

const fontSize = { fontSize: "45px" };
const { Option } = Select;

class SelectComponent extends Component {
  selectChange = value => {
    this.props.selectChartChange(value);
  };

  render() {
    const {
      selectOptionsArr,
      value,
      labelName,
      disabled,
      defaulBool,
      labelClass
    } = this.props;
    let changeValue = defaulBool ? { value: value } : { defaultValue: value };
    return (
      <div className="form-details">
        <span className={labelClass ? "form-label-width" : "form-label"}>
          {labelName}
        </span>
        <div className="form-element">
          <Select
            // defaultValue={value}
            {...changeValue}
            onChange={this.selectChange}
            disabled={disabled}
          >
            {renderOptionMethod(selectOptionsArr)}
          </Select>
        </div>
      </div>
    );
  }
}

const heatMapColor = {
  first_color: ["#D47F1A", "#F5F1E7", "#28A89B"],
  second_color: ["#C51B7D", "#F8F0F4", "#4D9221"],
  third_color: ["#B2182B", "#F8EFE9", "#2166AC"],
  fourth_color: ["#0000FF", "#0CE2F2", "#FF0000"],
  fifth_color: ["#084081", "#6AC1C8", "#F7FCF0"],
  sixth_color: ["#0000FF", "#ffffff", "#FF0000"],
  seventh_color: ["#3399CC", "#ffffff", "#FF6666"]
};
const heatMapcoloArr = [
  {
    name: "BrBG",
    value: "first_color",
    icon: "icon-brbg"
  },
  {
    name: "PiYG",
    value: "second_color",
    icon: "icon-piyg"
  },
  {
    name: "RdBu",
    value: "third_color",
    icon: "icon-rdbu"
  },
  {
    name: "bl2rd",
    value: "fourth_color",
    icon: "icon-blrd"
  },
  {
    name: "gnbu",
    value: "fifth_color",
    icon: "icon-gnbu"
  },
  {
    name: "Gwr-1",
    value: "sixth_color",
    icon: "icon-gwr"
  },
  {
    name: "Bwr-1",
    value: "seventh_color",
    icon: "icon-bwr"
  }
];

class SelectIconComponent extends Component {
  selectChange = value => {
    this.props.selectChartChange(value);
  };

  render() {
    const { value, labelName } = this.props;
    return (
      <div className="form-details">
        <span className="form-label">{labelName}</span>
        <div className="form-element">
          <Select defaultValue={value} onChange={this.selectChange}>
            {heatMapcoloArr.map((item, index) => {
              return (
                <Option key={index} value={item.value}>
                  <span style={{ position: "absolute", top: "-35px" }}>
                    <IconFontSymbol
                      icon={item.icon}
                      style={{ fontSize: "100px" }}
                    />
                  </span>
                  <span style={{ marginRight: "110px" }}></span>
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
    "#3B4992",
    "#EE0000",
    "#008B45",
    "#631879",
    "#008280",
    "#BB0021",
    "#5F559B",
    "#A20056",
    "#808180",
    "#1B1919",
    "#3B499290",
    "#EE000090",
    "#008B4590",
    "#63187990",
    "#00828090",
    "#BB002190",
    "#5F559B90",
    "#A2005690",
    "#80818090",
    "#1B191990",
    "#3B499270",
    "#EE000070",
    "#008B4570",
    "#63187970",
    "#00828070",
    "#BB002170",
    "#5F559B70",
    "#A2005670",
    "#80818070",
    "#1B191970",
    "#3B499250",
    "#EE000050",
    "#008B4550",
    "#63187950",
    "#00828050",
    "#BB002150",
    "#5F559B50",
    "#A2005650",
    "#80818050",
    "#1B191950",
    "#3B499230",
    "#EE000030",
    "#008B4530",
    "#63187930",
    "#00828030",
    "#BB002130",
    "#5F559B30",
    "#A2005630",
    "#80818030",
    "#1B191930",
    "#3B499210",
    "#EE000010",
    "#008B4510",
    "#63187910",
    "#00828010",
    "#BB002110",
    "#5F559B10",
    "#A2005610",
    "#80818010",
    "#1B191910"
  ],
  second_color: [
    "#00468B",
    "#ED0000",
    "#42B540",
    "#0099B4",
    "#925E9F",
    "#FDAF91",
    "#AD002A",
    "#ADB6B6",
    "#1B1919",
    "#00468B90",
    "#ED000090",
    "#42B54090",
    "#0099B490",
    "#925E9F90",
    "#FDAF9190",
    "#AD002A90",
    "#ADB6B690",
    "#1B191990",
    "#00468B70",
    "#ED000070",
    "#42B54070",
    "#0099B470",
    "#925E9F70",
    "#FDAF9170",
    "#AD002A70",
    "#ADB6B670",
    "#1B191970",
    "#00468B50",
    "#ED000050",
    "#42B54050",
    "#0099B450",
    "#925E9F50",
    "#FDAF9150",
    "#AD002A50",
    "#ADB6B650",
    "#1B191950",
    "#00468B30",
    "#ED000030",
    "#42B54030",
    "#0099B430",
    "#925E9F30",
    "#FDAF9130",
    "#AD002A30",
    "#ADB6B630",
    "#1B191930",
    "#00468B10",
    "#ED000010",
    "#42B54010",
    "#0099B410",
    "#925E9F10",
    "#FDAF9110",
    "#AD002A10",
    "#ADB6B610",
    "#1B191910"
  ],
  third_color: [
    "#BC3C29",
    "#0072B5",
    "#E18727",
    "#20854E",
    "#7876B1",
    "#6F99AD",
    "#DC91FF",
    "#EE4C97",
    "#BC3C2990",
    "#0072B590",
    "#E1872790",
    "#20854E90",
    "#7876B190",
    "#6F99AD90",
    "#DC91FF90",
    "#EE4C9790",
    "#BC3C2970",
    "#0072B570",
    "#E1872770",
    "#20854E70",
    "#7876B170",
    "#6F99AD70",
    "#DC91FF70",
    "#EE4C9770",
    "#BC3C2950",
    "#0072B550",
    "#E1872750",
    "#20854E50",
    "#7876B150",
    "#6F99AD50",
    "#DC91FF50",
    "#EE4C9750",
    "#BC3C2930",
    "#0072B530",
    "#E1872730",
    "#20854E30",
    "#7876B130",
    "#6F99AD30",
    "#DC91FF30",
    "#EE4C9730",
    "#BC3C2910",
    "#0072B510",
    "#E1872710",
    "#20854E10",
    "#7876B110",
    "#6F99AD10",
    "#DC91FF10",
    "#EE4C9710"
  ],
  fourth_color: [
    "#374E55",
    "#DF8F44",
    "#00A1D5",
    "#B24745",
    "#79AF97",
    "#6A6599",
    "#80796B",
    "#374E5590",
    "#DF8F4490",
    "#00A1D590",
    "#B2474590",
    "#79AF9790",
    "#6A659990",
    "#80796B90",
    "#374E5570",
    "#DF8F4470",
    "#00A1D570",
    "#B2474570",
    "#79AF9770",
    "#6A659970",
    "#80796B70",
    "#374E5550",
    "#DF8F4450",
    "#00A1D550",
    "#B2474550",
    "#79AF9750",
    "#6A659950",
    "#80796B50",
    "#374E5530",
    "#DF8F4430",
    "#00A1D530",
    "#B2474530",
    "#79AF9730",
    "#6A659930",
    "#80796B30",
    "#374E5510",
    "#DF8F4410",
    "#00A1D510",
    "#B2474510",
    "#79AF9710",
    "#6A659910",
    "#80796B10"
  ],
  fifth_color: [
    "#BF5B17",
    "#F0027F",
    "#386CB0",
    "#FDC086",
    "#BEAED4",
    "#7FC97F",
    "#FB8072",
    "#666666",
    "#B5B1B1",
    "#BF5B1790",
    "#F0027F90",
    "#386CB090",
    "#FDC08690",
    "#BEAED490",
    "#7FC97F90",
    "#FB807290",
    "#66666690",
    "#B5B1B190",
    "#BF5B1770",
    "#F0027F70",
    "#386CB070",
    "#FDC08670",
    "#BEAED470",
    "#7FC97F70",
    "#FB807270",
    "#66666670",
    "#B5B1B170",
    "#BF5B1750",
    "#F0027F50",
    "#386CB050",
    "#FDC08650",
    "#BEAED450",
    "#7FC97F50",
    "#FB807250",
    "#66666650",
    "#B5B1B150",
    "#BF5B1730",
    "#F0027F30",
    "#386CB030",
    "#FDC08630",
    "#BEAED430",
    "#7FC97F30",
    "#FB807230",
    "#66666630",
    "#B5B1B130",
    "#BF5B1710",
    "#F0027F10",
    "#386CB010",
    "#FDC08610",
    "#BEAED410",
    "#7FC97F10",
    "#FB807210",
    "#66666610",
    "#B5B1B110"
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
    "#B5B1B1",
    "#FF660090",
    "#FFFF6690",
    "#00996690",
    "#FF666690",
    "#66660090",
    "#CCFFCC90",
    "#66993390",
    "#33996690",
    "#B5B1B190",
    "#FF660070",
    "#FFFF6670",
    "#00996670",
    "#FF666670",
    "#66660070",
    "#CCFFCC70",
    "#66993370",
    "#33996670",
    "#B5B1B170",
    "#FF660050",
    "#FFFF6650",
    "#00996650",
    "#FF666650",
    "#66660050",
    "#CCFFCC50",
    "#66993350",
    "#33996650",
    "#B5B1B150",
    "#FF660030",
    "#FFFF6630",
    "#00996630",
    "#FF666630",
    "#66660030",
    "#CCFFCC30",
    "#66993330",
    "#33996630",
    "#B5B1B130",
    "#FF660010",
    "#FFFF6610",
    "#00996610",
    "#FF666610",
    "#66660010",
    "#CCFFCC10",
    "#66993310",
    "#33996610",
    "#B5B1B110"
  ],
  seventh_color: [
    "#E64B35",
    "#4DBBD5",
    "#00A087",
    "#3C5488",
    "#F39B7F",
    "#8491B4",
    "#91D1C2",
    "#DC0000",
    "#7E6148",
    "#CCCCCC",
    "#E64B3590",
    "#4DBBD590",
    "#00A08790",
    "#3C548890",
    "#F39B7F90",
    "#8491B490",
    "#91D1C290",
    "#DC000090",
    "#7E614890",
    "#CCCCCC90",
    "#E64B3570",
    "#4DBBD570",
    "#00A08770",
    "#3C548870",
    "#F39B7F70",
    "#8491B470",
    "#91D1C270",
    "#DC000070",
    "#7E614870",
    "#CCCCCC70",
    "#E64B3550",
    "#4DBBD550",
    "#00A08750",
    "#3C548850",
    "#F39B7F50",
    "#8491B450",
    "#91D1C250",
    "#DC000050",
    "#7E614850",
    "#CCCCCC50",
    "#E64B3530",
    "#4DBBD530",
    "#00A08730",
    "#3C548830",
    "#F39B7F30",
    "#8491B430",
    "#91D1C230",
    "#DC000030",
    "#7E614830",
    "#CCCCCC30",
    "#E64B3510",
    "#4DBBD510",
    "#00A08710",
    "#3C548810",
    "#F39B7F10",
    "#8491B410",
    "#91D1C210",
    "#DC000010",
    "#7E614810",
    "#CCCCCC10"
  ]
};
const valueRgbArr = {
  first_color: [
    "rgba(59, 73, 146, 1)",
    "rgba(238, 0, 0, 1)",
    "rgba(0, 139, 69, 1)",
    "rgba(99, 24, 121, 1)",
    "rgba(0, 130, 128, 1)",
    "rgba(187, 0, 33, 1)"
  ],
  second_color: [
    "rgba(0, 70, 139, 1)",
    "rgba(237, 0, 0, 1)",
    "rgba(66, 181, 64, 1)",
    "rgba(0, 153, 180, 1)",
    "rgba(146, 94, 159, 1)",
    "rgba(253, 175, 145, 1)"
  ],
  third_color: [
    "rgba(188, 60, 41, 1)",
    "rgba(0, 114, 181, 1)",
    "rgba(225, 135, 39, 1)",
    "rgba(32, 133, 78, 1)",
    "rgba(120, 118, 177, 1)",
    "rgba(111, 153, 173, 1)"
  ],
  fourth_color: [
    "rgba(55, 78, 85, 1)",
    "rgba(223, 143, 68, 1)",
    "rgba(0, 161, 213, 1)",
    "rgba(178, 71, 69, 1)",
    "rgba(121, 175, 151, 1)",
    "rgba(106, 101, 153, 1)"
  ],
  fifth_color: [
    "rgba(191, 91, 23, 1)",
    "rgba(240, 2, 127, 1)",
    "rgba(56, 108, 176, 1)",
    "rgba(253, 192, 134, 1)",
    "rgba(190, 174, 212, 1)",
    "rgba(127, 201, 127, 1)"
  ],
  sixth_color: [
    "rgba(255, 102, 0, 1)",
    "rgba(255, 255, 102, 1)",
    "rgba(0, 153, 102, 1)",
    "rgba(255, 102, 102, 1)",
    "rgba(102, 102, 0, 1)",
    "rgba(204, 255, 204, 1)"
  ],
  seventh_color: [
    "rgba(230, 75, 53, 1)",
    "rgba(77, 187, 213, 1)",
    "rgba(0, 160, 135, 1)",
    "rgba(60, 84, 136, 1)",
    "rgba(243, 155, 127, 1)",
    "rgba(132, 145, 180, 1)"
  ]
};
const coloArr = [
  {
    name: "AAAS",
    value: "first_color",
    icon: "icon-aaas"
  },
  {
    name: "Lancet",
    value: "second_color",
    icon: "icon-lancet"
  },
  {
    name: "NEJM",
    value: "third_color",
    icon: "icon-nejm"
  },
  {
    name: "JAMA",
    value: "fourth_color",
    icon: "icon-jama"
  },
  {
    name: "Report",
    value: "fifth_color",
    icon: "icon-report"
  },
  {
    name: "DEF",
    value: "sixth_color",
    icon: "icon-def-"
  },
  {
    name: "NPG",
    value: "seventh_color",
    icon: "icon-npg"
  }
];

class SelectIconColumnComponent extends Component {
  selectChange = value => {
    this.props.selectChartChange(value);
  };

  render() {
    const { value, labelName, disabled } = this.props;
    return (
      <div className="form-details">
        <span className="form-label">{labelName}</span>
        <div className="form-element">
          <Select
            defaultValue={value}
            onChange={this.selectChange}
            disabled={disabled}
          >
            {coloArr.map((item, index) => {
              return (
                <Option key={index} value={item.value}>
                  <span style={{ position: "absolute", top: "-35px" }}>
                    <IconFontSymbol
                      icon={item.icon}
                      style={{ fontSize: "100px" }}
                    />
                  </span>
                  <span style={{ marginRight: "110px" }}></span>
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

class MultiCheckboxComponent extends Component {
  render() {
    const {
      labelName,
      checkedArr,
      checkedContainer,
      labelNameStyle,
      checkedStyle,
      checkedItemStyle,
      checkboxStyle,
      checkedTxtStyle,
      checkboxChartChange
    } = this.props;

    return (
      <div style={{ display: "flex", ...checkedContainer }}>
        <span
          style={{
            whiteSpace: "nowrap",
            color: "rgba(0, 0, 0, 0.6)",
            fontWeight: 500,
            fontFamily: "PingFang-SC-Medium, PingFang-SC",
            ...labelNameStyle
          }}
        >
          {labelName}
        </span>
        <div style={{ display: "flex", marginLeft: 24, ...checkedStyle }}>
          <span style={{ ...checkedItemStyle }}>
            {checkedArr.map((item, index) => (
              <Checkbox
                onChange={e => checkboxChartChange(e.target.checked, index)}
                checked={item.checked}
                key={item.txt + index}
                disabled={item.disabled}
                style={{ marginLeft: 0, ...checkboxStyle }}
              >
                <span
                  style={{
                    fontWeight: 500,
                    fontFamily: "PingFang-SC-Medium, PingFang-SC",
                    color: "rgba(0, 0, 0, 0.4)",
                    fontWeight: 500,
                    checkedTxtStyle
                  }}
                >
                  {item.txt}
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
  onChange = e => {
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
  onChange = e => {
    this.props.radioChartChange(e.target.value);
  };

  render() {
    const { labelName, radioArr, value } = this.props;
    return (
      <div className="form-details">
        <span className="form-label">{labelName}</span>
        <div className="form-element">
          <Radio.Group onChange={this.onChange} value={value}>
            {radioArr.map((item, index) => {
              return (
                <Radio value={item.value} key={index}>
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

class RadioWordwrap extends Component {
  onChange = e => {
    this.props.radioChange(
      this.props.type
        ? {
            type: this.props.type,
            value: e.target.value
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
      tooltipIconTitle
    } = this.props;
    let defaultObj = defaultStatus ? { defaultValue: value } : { value: value };
    return (
      <div style={{ display: "flex", ...radioStyle }}>
        <span style={{ whiteSpace: "nowrap", ...labelNameStyle }}>
          {labelName}
        </span>
        <div style={{ display: "flex", flexWrap: "wrap", ...radioGroupStyle }}>
          {
            <Radio.Group onChange={this.onChange} {...defaultObj}>
              {radioArr.map((item, index) => (
                <Radio
                  disabled={item && item.disabled}
                  value={typeof item === "object" ? item.value : item}
                  style={
                    radioGroupSubArrStyle && radioGroupSubArrStyle.length
                      ? {
                          ...radioGroupSubArrStyle[index],
                          ...radioGroupSubStyle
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
                            ...radioGroupSubSpanStyle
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
        <Tooltip placement="top" title={tooltipIconTitle}>
          <Icon
            type="question-circle"
            style={{
              display: "none",
              marginBottom: -5,
              fontSize: 16,
              color: "rgba(0,0,0,0.2)",
              ...tooltipIconStyle
            }}
          />
        </Tooltip>
      </div>
    );
  }
}

class InputComponent extends Component {
  onChange = e => {
    this.props.inputChartChange(e.target.value);
  };

  render() {
    const { labelName, placeholder, addonBefore } = this.props;
    const tipsElement = text => {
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
  onChange = e => {
    this.props.inputChartChange(e.target.value);
  };

  render() {
    const { labelName, placeholder, value, addonBefore } = this.props;
    const tipsElement = text => {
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
          </div>
        )}
      </div>
    );
  }
}

class SelectOtherComponent extends Component {
  selectChange = (value, type) => {
    this.props.selecteOtherChange(value, type);
  };

  render() {
    const {
      fontsizeSelectOptionsArr,
      fontSelectOptionsArr,
      fontValue,
      fontsizeValue
    } = this.props;
    return (
      <div className="form-details">
        <span className="form-label">字体</span>
        <div className="form-element">
          <Select
            defaultValue={fontValue}
            onChange={value => this.selectChange(value, "font")}
            style={{ width: "140px" }}
          >
            {renderOptionMethod(fontSelectOptionsArr)}
          </Select>
          <Select
            defaultValue={fontsizeValue}
            onChange={value => this.selectChange(value, "fontSize")}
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
    const {
      bg_color,
      color_button,
      label_name,
      disabled,
      labelClass
    } = this.props;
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
              id={color_button}
              style={disabled ? { pointerEvents: "none" } : {}}
            >
              <img src={require("../../../image/color_template.png")} alt="" />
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
      colorId
    } = this.props;
    const value = defaulBool
      ? {
          defaultValue: selectValue
        }
      : {
          value: selectValue
        };
    return (
      <div
        style={{ display: "flex", alignItems: "center", ...selectColpickStyle }}
      >
        <span
          style={{
            fontFamily: "PingFang-SC-Medium, PingFang-SC",
            fontWeight: 500,
            color: "rgba(0, 0, 0, 0.6)",
            ...labelNameStyle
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
              ...selectStyle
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
              ...colorStyle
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
                  ...colorBgStyle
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
  selectChange = value => {
    this.props.selectChange(value);
  };
  render() {
    const {
      value,
      selectOptionsArr,
      labelName,
      isValue,
      isdropdownMatchSelectWidth,
      isSplitParams
    } = this.props;
    return (
      <div className="element-detail">
        <span className="form-content-label">{labelName}</span>
        {isValue ? (
          <Select
            value={value}
            onChange={this.selectChange}
            dropdownMatchSelectWidth={isdropdownMatchSelectWidth ? false : true}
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
          >
            {isSplitParams
              ? renderOptionMethod(selectOptionsArr, isSplitParams)
              : renderOptionMethod(selectOptionsArr)}
          </Select>
        )}
      </div>
    );
  }
}

class RadioAnalysisComponent extends Component {
  radioChange = e => {
    this.props.radioChange(e.target.value);
  };

  render() {
    const {
      radioList,
      radioValue,
      labelName,
      isValue,
      isOtherStyle
    } = this.props;
    return (
      <div
        className={
          isOtherStyle ? "element-detail other-radio-style" : "element-detail"
        }
      >
        <span className="form-content-label">{labelName}</span>
        {isValue ? (
          <Radio.Group value={radioValue} onChange={this.radioChange}>
            {radioList.map((item, index) => {
              return (
                <Radio value={item.value} key={index}>
                  {item.name}
                </Radio>
              );
            })}
          </Radio.Group>
        ) : (
          <Radio.Group defaultValue={radioValue} onChange={this.radioChange}>
            {radioList.map((item, index) => {
              return (
                <Radio value={item.value} key={index}>
                  {item.name}
                </Radio>
              );
            })}
          </Radio.Group>
        )}
      </div>
    );
  }
}

const tipsElement = text => {
  return <span>{text}</span>;
};

class InputAddonAnalysisComponent extends Component {
  onChange = e => {
    this.props.inputAnalysisChange(e.target.value);
  };

  render() {
    const {
      inputValue,
      labelName,
      placeholder,
      leftTip,
      isDisabled
    } = this.props;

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
      </div>
    );
  }
}

class InputAnalysisComponent extends Component {
  onChange = e => {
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
    if (this.props.iconType === "menu-fold") {
      $(".right-process-content").animate(
        {
          width: "445px"
        },
        () => {
          this.props.foldCallBack("menu-unfold");
        }
      );
      $(".left-process-content").animate({
        width: $(".analysis-process-content").width() - 465 + "px"
      });
    } else {
      $(".right-process-content").animate(
        {
          width: "0px"
        },
        () => {
          this.props.foldCallBack("menu-fold");
        }
      );
      $(".left-process-content").animate({
        width: "100%"
      });
    }
  };
  render() {
    return (
      <Popover
        content={
          <span>{this.props.iconType === "menu-unfold" ? "收起" : "展开"}</span>
        }
      >
        <Icon
          type={this.props.iconType}
          onClick={this.foldClick}
          style={{
            fontSize: "20px",
            position: "relative",
            left: "-15px",
            top: "5px",
            cursor: "pointer"
          }}
        />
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
            ...labelNameStyle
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
            ...iconStyle
          }}
          alt="透明度"
        />
        <Slider
          {...others}
          // min={0}
          // max={1}
          // step={0.01}
          // onChange={value => {
          //   console.log(typeof value);
          // }}
          // step={0.01}
          // value={}
          // value={typeof inputValue === 'number' ? inputValue : 0}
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
      selectRightDisabled
    } = this.props;
    return (
      <div
        style={{
          display: "flex",
          alignItems: "center",
          ...selectContainer
        }}
      >
        <span
          style={{
            whiteSpace: "nowrap",
            color: "rgba(0, 0, 0, 0.6)",
            fontWeight: 500,
            fontFamily: "PingFang-SC-Medium, PingFang-SC",
            ...labelNameStyle
          }}
        >
          {labelName}
        </span>
        <div
          style={{
            display: "flex",
            marginLeft: 35,
            ...selectStyle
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
              ...selectRightStyle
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
            ...labelNameStyle
          }}
        >
          {labelName}
        </span>
        <Input
          {...value}
          {...other}
          style={{ width: 218, marginLeft: 10, ...inputStyle }}
        />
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
      selectChange
    } = this.props;
    let value = defaultBool
      ? { defaultValue: selectValue }
      : { value: selectValue };
    return (
      <div style={{ display: "flex", alignItems: "center", ...selectBoxStyle }}>
        <span style={{ ...labelNameStyle }}>{labelName}：</span>
        <Select
          style={{ width: 210, marginLeft: 14, ...selectStyle }}
          {...value}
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
      disabled
    } = this.props;
    let checkedValue = defaulBool
      ? {
          defaultChecked: checked
        }
      : {
          checked: checked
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
  SelectColpickComponent
};
